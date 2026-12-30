/* Скрытые знаки направления письма (LRM, RLM, ALM, LRE…PDI) сайт молча убирает до отправки: название группы, имя, имя файла, регистрация.
   Отказ по пустому названию оставляет окно с выбором людей (круг 44, CN1).
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/bidi.local.e2e.js */
'use strict';
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const assert = require('assert');
const SITE = process.env.SITE || 'http://127.0.0.1:8800/index.html', URL = process.env.SB_URL || 'http://127.0.0.1:54321';
const SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(SITE) || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('local stack only'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', process.env.PGUSER || 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
const H = { apikey: SK, Authorization: 'Bearer ' + SK, 'Content-Type': 'application/json' };
const L = (x) => String(x).replace(/\d/g, (d) => 'abcdefghij'[d]);
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}
const PASS = 'Bid-pass-12', N = Date.now() % 1e6;
async function mk(tag) {
  const email = 'bid' + tag + N + '@test.local';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: H, body: JSON.stringify({ email, password: PASS, email_confirm: true, user_metadata: { name: L('Bid ' + tag + N), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) });
  const j = await r.json(); assert.ok(j.id, JSON.stringify(j)); return { email, id: j.id };
}
const BIDI = '\u200e\u200f\u061c\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069';

(async () => {
  const O = await mk('o'), F = await mk('f');
  const lo = O.id < F.id ? O.id : F.id, hi = O.id < F.id ? F.id : O.id;
  sql("set session_replication_role = replica; insert into public.friendships(user_a, user_b) values ('" + lo + "', '" + hi + "')");
  const b = await chromium.launch(); const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort());
    await ctx.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.fill('#f-email', O.email); await p.fill('#f-pass', PASS); await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    const openNew = async () => {
      await p.goto(SITE + '#/chats'); await p.click('[data-act=new-group]'); await p.waitForSelector('[data-act=group-title]');
      await p.click('.sc-pick__item[data-uid="' + F.id + '"]');
    };
    await step('group title made only of marks: refused as empty, the window keeps the title and the chosen friend', async () => {
      await openNew(); await p.fill('[data-act=group-title]', '\u200f\u202e\u2066');
      await p.click('[data-act=pick-ok]'); await p.waitForTimeout(1500);
      assert.ok(await p.isVisible('[data-act=group-title]'), 'window closed');
      assert.strictEqual(await p.getAttribute('.sc-pick__item[data-uid="' + F.id + '"]', 'aria-pressed'), 'true', 'selection lost');
      assert.strictEqual(sql("select count(*) from public.chats where owner_id = '" + O.id + "'"), '0');
    });
    await step('group title with marks: created, the marks are gone', async () => {
      await p.fill('[data-act=group-title]', 'Ma\u200fth' + BIDI + ' A');
      await p.click('[data-act=pick-ok]'); await p.waitForURL(/#\/chat\//, { timeout: 10000 });
      assert.strictEqual(sql("select title from public.chats where owner_id = '" + O.id + "'"), 'Math A');
    });
    const g = sql("select id from public.chats where owner_id = '" + O.id + "'");
    await step('group settings: title and description with marks are saved without them', async () => {
      await p.evaluate((id) => Social.groupUpdate(id, { title: '\u202bНовое\u202c имя', about: 'про\u200eект' }), g);
      assert.strictEqual(sql("select title || '|' || about from public.chats where id = '" + g + "'"), 'Новое имя|проект');
    });
    await step('file name with marks: sent without them', async () => {
      const r = await p.evaluate((id) => Social.send(id, { kind: 'file', file: { name: 're\u202eport\u200f.pdf', size: 4, data: 'data:application/pdf;base64,JVBERg==' } }).then((m) => m.file_name, (e) => 'ERR ' + e.code), g);
      assert.strictEqual(r, 'report.pdf');
      assert.strictEqual(sql("select file_name from public.messages where chat_id = '" + g + "' and kind = 'file'"), 'report.pdf');
    });
    await step('own name with marks: saved without them', async () => {
      await p.goto(SITE + '#/profile'); await p.click('[data-act=name-edit]'); await p.waitForSelector('#f-rename');
      await p.fill('#f-rename', 'Да\u200fна' + BIDI); await p.click('form:has(#f-rename) button[type=submit]'); await p.waitForTimeout(1500);
      assert.strictEqual(sql("select name from public.profiles where id = '" + O.id + "'"), 'Дана');
    });
    await step('sign-up name with marks: saved without them', async () => {
      const email = 'bids' + N + '@test.local';
      const r = await p.evaluate((a) => Store.auth.signUp({ email: a.email, password: 'Bid-pass-12', name: '\u2067Ри\u200fта\u2069', invite: 'TEST-INVITE-2026' }).then(() => 'ok', (e) => 'ERR ' + e.code), { email });
      assert.strictEqual(r, 'ok');
      assert.strictEqual(sql("select raw_user_meta_data->>'name' from auth.users where email = '" + email + "'"), 'Рита');
    });
    assert.deepStrictEqual(errs, []);
  } catch (e) { failed++; console.log('  FAIL ' + (e && e.message || e)); }
  finally { await b.close(); }
  console.log((failed ? 'FAILED' : 'ok') + ' — ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
