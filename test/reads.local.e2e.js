/* «Прочитано» в браузере (круг 29, BE3; вступление — не прочтение и «без звука» — круг 30, BH1/BH2): время прочтения в строке участника больше не движется ни у кого, сайт берёт его
   из sc_read_state. Разделитель «Новые сообщения» не возвращается после прочтения, галочки ✓✓ не мигают при обновлении
   чата (раз в 10 с), и так же при блоке в группе. Только ЛОКАЛЬНЫЙ стек:
   SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/reads.local.e2e.js */
'use strict';
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const assert = require('assert');
const SITE = process.env.SITE || 'http://127.0.0.1:8800/index.html', URL = process.env.SB_URL || 'http://127.0.0.1:54321';
const SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(SITE) || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('local stack only'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', process.env.PGUSER || 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
async function call(method, path, body, tok) {
  const h = Object.assign({ apikey: tok === SK ? SK : PK, 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {});
  const r = await fetch(URL + path, { method, headers: h, body: body == null ? undefined : JSON.stringify(body) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = t; }
  return { s: r.status, j };
}
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}

(async () => {
  const N = Date.now() % 1e8, made = [];
  const mk = async (n) => {
    const email = 'rd' + n + N + '@test.local';
    const u = await call('POST', '/auth/v1/admin/users', { email, password: 'Reads-pass-1', email_confirm: true, user_metadata: { name: ('Rd ' + n).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
    assert.strictEqual(u.s, 200, JSON.stringify(u.j)); made.push(u.j.id);
    const tok = (await call('POST', '/auth/v1/token?grant_type=password', { email, password: 'Reads-pass-1' })).j.access_token;
    return { id: u.j.id, tok, email };
  };
  const b = await chromium.launch();
  const errs = [];
  try {
    const A = await mk('a'), B = await mk('b'), C = await mk('c');
    for (const x of [B, C]) sql("insert into public.friendships(user_a, user_b) values (least('" + A.id + "'::uuid, '" + x.id + "'::uuid), greatest('" + A.id + "'::uuid, '" + x.id + "'::uuid)) on conflict do nothing");
    const g = (await call('POST', '/rest/v1/rpc/sc_create_group', { p_title: 'Rd ' + N, p_members: [B.id, C.id] }, A.tok)).j;
    assert.ok(typeof g === 'string', JSON.stringify(g));
    await call('POST', '/rest/v1/rpc/sc_block', { p_other: A.id, p_on: true }, B.tok);   // блок в группе: B ↔ A
    await new Promise((r) => setTimeout(r, 1100));
    for (let i = 0; i < 3; i++) await call('POST', '/rest/v1/messages', { chat_id: g, body: 'from C ' + i }, C.tok);
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
    await ctx.route('**/js/config.js*', async (r) => { const res = await r.fetch(); return r.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.waitForSelector('#f-email'); await p.fill('#f-email', A.email); await p.fill('#f-pass', 'Reads-pass-1');
    await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    const openChat = async () => { await p.goto(SITE + '#/chats'); await p.waitForTimeout(500); await p.goto(SITE + '#/chat/' + g); await p.waitForSelector('.sc-msg', { timeout: 10000 }); await p.waitForTimeout(1500); };
    await step('«new messages» divider: shown once, gone after reading (every next open)', async () => {
      await openChat();
      assert.ok(await p.$('#sc-unread'), 'divider before reading');
      await p.waitForTimeout(1500);   // прочитано (через 600 мс внизу)
      for (let i = 0; i < 2; i++) { await openChat(); assert.strictEqual(!!(await p.$('#sc-unread')), false, 'divider came back, open ' + (i + 1)); }
    });
    await step('ticks ✓✓ stay after the chat refresh (every 10 s), also with a block in the group', async () => {
      await p.fill('.sc-input', 'from A'); await p.keyboard.press('Enter');
      await p.waitForSelector('.sc-msg--out .sc-bub__tick', { timeout: 10000 });
      await new Promise((r) => setTimeout(r, 1100));
      await call('POST', '/rest/v1/rpc/sc_mark_read', { p_chat: g }, C.tok);
      await p.waitForSelector('.sc-msg--out .sc-bub__tick.is-read', { timeout: 10000 });
      let lost = 0;
      for (let i = 0; i < 28; i++) { await p.waitForTimeout(500); if (!(await p.$('.sc-msg--out .sc-bub__tick.is-read'))) lost++; }
      assert.strictEqual(lost, 0, 'tick blinked ' + lost + ' times in 14 s');
    });
    await step('REST rows: nobody\'s read time moves (with a block or without), sc_read_state has the real ones', async () => {
      const rows = (await call('GET', '/rest/v1/chat_members?select=user_id,last_read_at,here_at,joined_at&chat_id=eq.' + g, null, C.tok)).j;
      assert.strictEqual(rows.length, 3);
      rows.forEach((r) => assert.ok(Math.abs(Date.parse(r.last_read_at) - Date.parse(r.joined_at)) < 1000 && r.here_at === null, JSON.stringify(r)));
      const rs = (await call('POST', '/rest/v1/rpc/sc_read_state', { p_chat: g }, C.tok)).j;
      assert.ok(Date.parse(rs.find((x) => x.user_id === A.id).last_read_at) > Date.parse(rows[0].joined_at) + 1000, JSON.stringify(rs));
    });
    // добавили человека — у старых сообщений не «Прочитано»: вступление — не прочтение (круг 30, BH2)
    await step('adding a member does not turn ✓ into ✓✓', async () => {
      const D = await mk('d');
      sql("insert into public.friendships(user_a, user_b) values (least('" + A.id + "'::uuid, '" + D.id + "'::uuid), greatest('" + A.id + "'::uuid, '" + D.id + "'::uuid)) on conflict do nothing");
      await p.fill('.sc-input', 'from A 2'); await p.keyboard.press('Enter');
      await p.waitForFunction(() => { const t = document.querySelectorAll('.sc-msg--out .sc-bub__tick'); return t.length >= 2; }, null, { timeout: 10000 });
      await new Promise((r) => setTimeout(r, 1100));
      const add = await call('POST', '/rest/v1/rpc/sc_group_add', { p_chat: g, p_users: [D.id] }, A.tok);
      assert.ok(add.s < 300, JSON.stringify(add.j));
      await openChat(); await p.waitForTimeout(11000);   // и после обновления чата
      const last = await p.$$eval('.sc-msg--out .sc-bub__tick', (t) => t[t.length - 1].classList.contains('is-read'));
      assert.strictEqual(last, false, 'last own message shows ✓✓ after adding a member');
    });
    // «без звука» — своё, из sc_muted (в строке участника его больше нет, BH1)
    await step('own mute state survives a reload', async () => {
      await call('POST', '/rest/v1/rpc/sc_mute', { p_chat: g, p_on: true }, A.tok);
      await openChat();
      assert.ok(await p.$('[data-act=mute].is-on'), 'mute button shows muted');
      const rows = (await call('GET', '/rest/v1/chat_members?select=muted&chat_id=eq.' + g, null, C.tok)).j;
      assert.ok(rows.every((r) => r.muted === false), 'others see nothing: ' + JSON.stringify(rows));
      await call('POST', '/rest/v1/rpc/sc_mute', { p_chat: g, p_on: false }, A.tok);
      await openChat();
      assert.strictEqual(!!(await p.$('[data-act=mute].is-on')), false, 'unmuted');
    });
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
    await ctx.close();
  } finally {
    for (const id of made) await call('DELETE', '/auth/v1/admin/users/' + id, null, SK);
    await b.close();
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
