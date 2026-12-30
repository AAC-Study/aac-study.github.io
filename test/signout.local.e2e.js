/* Причина выхода словами — своя на каждый случай: сменили пароль, вышли в другом окне, заблокирован, вход истёк (круг 44, CL3).
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/signout.local.e2e.js */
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
const PASS = 'Out-pass-12';
async function mk(tag) {
  const email = 'out' + tag + (Date.now() % 1e8) + '@test.local';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: H, body: JSON.stringify({ email, password: PASS, email_confirm: true, user_metadata: { name: ('Out ' + tag + (Date.now() % 1e6)).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) });
  return { email, id: (await r.json()).id };
}
async function apiLogin(u, pass) {
  const r = await fetch(URL + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: PK, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: u.email, password: pass || PASS }) });
  const j = await r.json(); assert.ok(j.access_token, JSON.stringify(j)); return j.access_token;
}
const TXT = { pass: 'Вход завершён: пароль сменили. Войди с новым паролем.', other: 'Вход завершён: из аккаунта вышли в другом окне или на другом устройстве. Войди снова.',
  banned: 'Аккаунт заблокирован администратором сайта.', expired: 'Вход истёк. Войди снова.' };

(async () => {
  const b = await chromium.launch(); const errs = [];
  try {
    const run = async (name, cause, kick, prep) => step(name, async () => {
      const u = await mk(cause);
      const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
      await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort());
      await ctx.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
      const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
      await p.fill('#f-email', u.email); await p.fill('#f-pass', PASS); await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
      await kick(u, p, ctx);
      await p.goto(SITE + '#/people'); await p.reload();
      await p.waitForSelector('#f-email', { timeout: 15000 });
      await p.waitForTimeout(4000);   // не тост на 3 с: строка над входом остаётся
      const toasts = await p.locator('.form-note').allInnerTexts();
      assert.ok(toasts.indexOf(TXT[cause]) >= 0, JSON.stringify(toasts));
      assert.strictEqual(await p.locator('.form-ok').count(), 0, 'reason shown as a green «done» note');
      assert.strictEqual(await p.inputValue('#f-email'), u.email, 'email not kept after the forced sign-out');
      // неверный пароль: красная ошибка — без заметки рядом
      await p.fill('#f-pass', 'wrong-pass-1'); await p.click('form button[type=submit]'); await p.waitForSelector('.form-error:visible', { timeout: 15000 });
      assert.strictEqual(await p.locator('.form-note:visible').count(), 0, 'note shown together with the red error');
      Object.keys(TXT).filter((k) => k !== cause).forEach((k) => assert.ok(toasts.indexOf(TXT[k]) < 0, 'other reason shown: ' + k));
      await ctx.close();
    });
    await run('password changed on another device → «пароль сменили»', 'pass', async (u) => {
      const tok = await apiLogin(u);
      const r = await fetch(URL + '/auth/v1/user', { method: 'PUT', headers: { apikey: PK, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ password: 'Out-pass-new-12' }) });
      assert.strictEqual(r.status, 200, await r.text());
      // GoTrue при смене пароля закрывает остальные входы этого человека
    });
    await run('signed out «everywhere else» from another window → «вышли в другом окне»', 'other', async (u) => {
      const tok = await apiLogin(u);
      const r = await fetch(URL + '/auth/v1/logout?scope=others', { method: 'POST', headers: { apikey: PK, Authorization: 'Bearer ' + tok } });
      assert.ok(r.status < 300, String(r.status));
    });
    await run('blocked by the admin → «аккаунт заблокирован»', 'banned', async (u) => {
      sql("update public.profiles set banned = true where id = '" + u.id + "'; update auth.users set banned_until = '2999-12-31' where id = '" + u.id + "'; delete from auth.sessions where user_id = '" + u.id + "'");
    });
    await run('session ended by time on the server → «вход истёк»', 'expired', async (u, p) => {
      await p.route('**/auth/v1/token?grant_type=refresh_token', (x) => x.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ code: 400, error_code: 'session_expired', msg: 'Session Expired' }) }));
      await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('sb_session')); s.expires_at = 1; localStorage.setItem('sb_session', JSON.stringify(s)); });
    });
    assert.deepStrictEqual(errs, []);
  } catch (e) { failed++; console.log('  FAIL ' + (e && e.message || e)); }
  finally { await b.close(); }
  console.log((failed ? 'FAILED' : 'ok') + ' — ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
