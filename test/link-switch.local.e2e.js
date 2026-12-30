/* Ссылка «сменить пароль» другого аккаунта открыта во вкладке, где уже вошли: при «Да, это мой аккаунт» со старым —
   то же, что при выходе: его вход отозван на сервере, его ответы из браузера убраны (круг 39, CA2). Тот же аккаунт — ничего.
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/link-switch.local.e2e.js */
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
  const N = Date.now() % 1e8, email = 'lsw' + tag + N + '@test.local';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: H, body: JSON.stringify({ email, password: 'Lsw-pass-12', email_confirm: true, user_metadata: { name: 'Lsw ' + tag, invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) });
  return { email, id: (await r.json()).id };
}
const sessions = (id) => Number(sql("select count(*) from auth.sessions where user_id = '" + id + "'"));

(async () => {
  const A = await mk('a'), B = await mk('b');
  const b = await chromium.launch(); const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort());
    await ctx.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.fill('#f-email', A.email); await p.fill('#f-pass', 'Lsw-pass-12'); await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    const openLink = async (u) => {
      const gl = await (await fetch(URL + '/auth/v1/admin/generate_link', { method: 'POST', headers: H, body: JSON.stringify({ type: 'recovery', email: u.email, redirect_to: SITE }) })).json();
      await p.goto(gl.action_link); await p.getByText('Да, это мой аккаунт').click(); await p.waitForTimeout(2500);
    };
    const who = () => p.evaluate(() => ((JSON.parse(localStorage.getItem('sb_session')) || {}).user || {}).id);
    await step('link of the same account: the old sign-in stays', async () => {
      const before = sessions(A.id);
      await openLink(A);
      assert.strictEqual(await who(), A.id);
      assert.ok(sessions(A.id) >= before, 'not revoked: ' + before + ' → ' + sessions(A.id));
    });
    await step('link of another account: the old one is signed out on the server, its answers leave the browser', async () => {
      await p.evaluate((id) => localStorage.setItem('tk_ans:' + id + ':solve:x:1', '"A-secret"'), A.id);
      const before = sessions(A.id); assert.ok(before > 0);
      await openLink(B);
      assert.strictEqual(await who(), B.id);
      assert.strictEqual(await p.evaluate((id) => localStorage.getItem('tk_ans:' + id + ':solve:x:1'), A.id), null);
      for (let i = 0; i < 20 && sessions(A.id) >= before; i++) await p.waitForTimeout(250);
      assert.strictEqual(sessions(A.id), before - 1, 'the sign-in this browser held is revoked');   // вход паролем из шага 1 браузер уже не держит
    });
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
  } finally { await b.close(); for (const u of [A, B]) await fetch(URL + '/auth/v1/admin/users/' + u.id, { method: 'DELETE', headers: H }); }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
