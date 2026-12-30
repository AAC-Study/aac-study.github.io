/* Медленный режим: перезагрузили страницу во время ожидания — поле ввода на месте и на кнопке обратный отсчёт,
   а не «Нет прав на это действие» (круг 39, CB4).
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/slow.local.e2e.js */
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
  const N = Date.now() % 1e8, email = 'slw' + tag + N + '@test.local';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: H, body: JSON.stringify({ email, password: 'Slw-pass-12', email_confirm: true, user_metadata: { name: 'Slw ' + tag, invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) });
  return { email, id: (await r.json()).id };
}

(async () => {
  const O = await mk('o'), M = await mk('m');
  // группа прямо в базе (дружба и лимиты групп тут не проверяются)
  const g = sql("set session_replication_role = replica; insert into public.chats(kind, title, owner_id, slow_sec) values ('group', 'slow', '" + O.id + "', 600) returning id").split('\n').pop();
  sql("set session_replication_role = replica; insert into public.chat_members(chat_id, user_id, role) values ('" + g + "', '" + O.id + "', 'owner'), ('" + g + "', '" + M.id + "', 'member');" +
      " insert into public.chat_sent(chat_id, user_id, at) values ('" + g + "', '" + M.id + "', now() - interval '1 minute')");
  const b = await chromium.launch(); const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort());
    await ctx.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.fill('#f-email', M.email); await p.fill('#f-pass', 'Slw-pass-12'); await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    const state = () => p.evaluate(() => {
      const ta = document.querySelector('textarea.sc-input'), s = document.querySelector('.sc-send'), nt = document.querySelector('.sc-comp__notice');
      return { ta: !!ta && ta.offsetParent !== null, cool: !!s && s.classList.contains('is-cool'), n: s ? Number(s.textContent) || 0 : 0, notice: !!nt && !nt.hidden ? nt.textContent : '' };
    });
    await step('opened during the wait: the box is there and the send button counts down', async () => {
      await p.goto(SITE + '#/chat/' + g); await p.waitForSelector('textarea.sc-input', { timeout: 10000 }); await p.waitForTimeout(1500);
      const st = await state();
      assert.ok(st.ta && st.cool && st.n > 500 && st.n <= 540 && !st.notice, JSON.stringify(st));
    });
    await step('after a reload: the same', async () => {
      await p.reload(); await p.waitForSelector('textarea.sc-input', { timeout: 10000 }); await p.waitForTimeout(1500);
      const st = await state();
      assert.ok(st.ta && st.cool && st.n > 500 && !st.notice, JSON.stringify(st));
    });
    await step('wait over: no countdown, can send', async () => {
      sql("update public.chat_sent set at = now() - interval '11 minutes' where chat_id = '" + g + "'");
      await p.reload(); await p.waitForSelector('textarea.sc-input', { timeout: 10000 }); await p.waitForTimeout(1500);
      const st = await state(); assert.ok(st.ta && !st.cool && !st.notice, JSON.stringify(st));
      await p.fill('textarea.sc-input', 'hello'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
      assert.strictEqual(sql("select count(*) from public.messages where chat_id = '" + g + "' and sender_id = '" + M.id + "'"), '1');
      assert.ok((await state()).cool, 'countdown starts after sending');
    });
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
  } finally {
    await b.close();
    for (const u of [O, M]) await fetch(URL + '/auth/v1/admin/users/' + u.id, { method: 'DELETE', headers: H });
    try { sql("delete from public.chats where id = '" + g + "'"); } catch (e) { console.log('cleanup: ' + String(e.message).slice(0, 120)); }
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
