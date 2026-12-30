/* Один экран «этот чат не открыть»: кривая ссылка, чужой личный чат, удалённая группа, выгнали, забанили —
   без поля ввода и без опросов; «попробовать снова» — только при обрыве связи (круг 44, CK3).
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/gone.local.e2e.js */
'use strict';
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const assert = require('assert');
const SITE = process.env.SITE || 'http://127.0.0.1:8800/index.html', URL = process.env.SB_URL || 'http://127.0.0.1:54321';
const SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(SITE) || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('local stack only'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', process.env.PGUSER || 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
const H = { apikey: SK, Authorization: 'Bearer ' + SK, 'Content-Type': 'application/json' };
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}
async function mk(tag) {
  const N = Date.now() % 1e8, email = 'gon' + tag + N + '@test.local';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: H, body: JSON.stringify({ email, password: 'Gon-pass-12', email_confirm: true, user_metadata: { name: ('Gon ' + tag + (Date.now() % 1e6)).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) });
  return { email, id: (await r.json()).id };
}
const R = 'set session_replication_role = replica; ';
function group(owner, members) {
  const g = sql(R + "insert into public.chats(kind, title, owner_id) values ('group', 'gone', '" + owner + "') returning id").split('\n').pop();
  sql(R + "insert into public.chat_members(chat_id, user_id, role) values ('" + g + "', '" + owner + "', 'owner')" + members.map((m) => ", ('" + g + "', '" + m + "', 'member')").join('') +
      "; insert into public.messages(chat_id, sender_id, body) values ('" + g + "', '" + owner + "', 'hi')");
  return g;
}

(async () => {
  const O = await mk('o'), M = await mk('m'), X = await mk('x'), Y = await mk('y');
  const dm = sql(R + "insert into public.chats(kind) values ('direct') returning id").split('\n').pop();
  sql(R + "insert into public.chat_members(chat_id, user_id, role) values ('" + dm + "', '" + X.id + "', 'member'), ('" + dm + "', '" + Y.id + "', 'member')");
  const gDel = group(O.id, [M.id]); sql("delete from public.chats where id = '" + gDel + "'");
  const b = await chromium.launch(); const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort());
    await ctx.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    const seen = []; p.on('request', (r) => seen.push(r.url()));
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.fill('#f-email', M.email); await p.fill('#f-pass', 'Gon-pass-12'); await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    const screen = () => p.evaluate(() => {
      const e = document.querySelector('.sc-chat__err'), c = document.querySelector('.sc-composer'), ta = document.querySelector('textarea.sc-input');
      return { kind: e && e.getAttribute('data-gone'), text: e ? e.textContent : '', back: !!(e && e.querySelector('[data-act=back]')), retry: !!(e && e.querySelector('[data-act=retry]')),
        composer: !!c && !c.hidden && c.offsetParent !== null, ta: !!ta && ta.offsetParent !== null };
    });
    const quiet = async (id) => {   // на экране ошибки — ни одного запроса про этот чат
      await p.waitForTimeout(1500); const n = seen.length; await p.waitForTimeout(12000);
      const late = seen.slice(n).filter((u) => u.indexOf(id) >= 0);
      assert.deepStrictEqual(late, [], 'polling after the screen');
    };
    const closed = async (id, how) => {
      const s = await screen();
      assert.ok(s.kind === 'closed' && /не открыть/.test(s.text) && s.back && !s.retry && !s.composer && !s.ta && !/ещё раз|снова/.test(s.text), how + ' ' + JSON.stringify(s));
    };
    const open = async (id) => { await p.goto(SITE + '#/chats'); await p.waitForTimeout(300); await p.goto(SITE + '#/chat/' + encodeURIComponent(id)); await p.waitForSelector('.sc-chat__err, .sc-msg', { timeout: 10000 }); };

    for (const [how, id] of [['garbage id', 'zz-not-a-chat'], ['garbage uuid', '00000000-0000-4000-8000-000000000000'], ['other people’s direct chat', dm], ['deleted group', gDel]]) {
      await step('opening: ' + how + ' → one closed screen', async () => { await open(id); await closed(id, how); });
    }
    await step('closed screen: no polling, «back» goes to the chat list', async () => {
      await quiet(dm);
      await p.click('.sc-chat__err [data-act=back]'); await p.waitForTimeout(500);
      assert.ok(/#\/chats$/.test(p.url()), p.url());
    });
    for (const [how, act] of [['kicked', (g) => "delete from public.chat_members where chat_id = '" + g + "' and user_id = '" + M.id + "'"],
      ['banned', (g) => "delete from public.chat_members where chat_id = '" + g + "' and user_id = '" + M.id + "'; insert into public.chat_bans(chat_id, user_id, until) values ('" + g + "', '" + M.id + "', 'infinity')"],
      ['group deleted', (g) => "delete from public.chats where id = '" + g + "'"]]) {
      await step('open chat, then ' + how + ' → the same screen on the next refresh', async () => {
        const g = group(O.id, [M.id]);
        await open(g); await p.waitForSelector('textarea.sc-input', { timeout: 10000 });
        sql(R + act(g));
        await p.waitForSelector('.sc-chat__err', { timeout: 20000 });
        await closed(g, how); await quiet(g);
      });
    }
    await step('network error: «try again» is there and works', async () => {
      const g = group(O.id, [M.id]);
      const cut = (x) => x.abort('internetdisconnected');
      await p.route('**/rest/v1/chats?*', cut);
      await open(g);
      const s = await screen();
      assert.ok(s.kind === 'net' && s.retry && s.back && !s.composer && /связ/.test(s.text) && !/занят/.test(s.text), JSON.stringify(s));
      await p.unroute('**/rest/v1/chats?*', cut);
      await p.click('.sc-chat__err [data-act=retry]');
      await p.waitForSelector('textarea.sc-input', { timeout: 10000 });
      assert.ok(!(await screen()).kind, 'retry opened the chat');
    });
    // «занято» после всех повторов и сбой сервера — тоже временное: «Попробовать снова», а не «чат не открыть» (CN5)
    for (const [st, body] of [[429, { code: 'PT429', message: 'busy', hint: 'busy' }], [503, { message: 'upstream' }], [500, { code: '57014', message: 'canceling statement due to statement timeout' }], [520, { message: 'origin error' }]]) {
      await step(st + ' while opening: the «try again» screen', async () => {
        const g = group(O.id, [M.id]);
        const bad = (x) => x.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(body) });
        await p.route('**/rest/v1/chats?*', bad);
        await open(g);
        await p.waitForSelector('.sc-chat__err', { timeout: 20000 });
        const s = await screen();
        assert.ok(s.kind === 'net' && s.retry && s.back, JSON.stringify(s));
        assert.ok(/Сервер сейчас занят/.test(s.text) && !/связ/.test(s.text), 'server trouble is not «no internet»: ' + s.text);
        await p.unroute('**/rest/v1/chats?*', bad);
        await p.click('.sc-chat__err [data-act=retry]');
        await p.waitForSelector('textarea.sc-input', { timeout: 10000 });
      });
    }
    assert.deepStrictEqual(errs, []);
  } catch (e) { failed++; console.log('  FAIL ' + (e && e.message || e)); }
  finally { await b.close(); }
  console.log((failed ? 'FAILED' : 'ok') + ' — ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
