/* Текст при ошибке смены пароля (круг 54, DE1): «раз в сутки» — только когда база правда помнит смену за 24 ч,
   любой другой сбой — «не сохранилось». Только ЛОКАЛЬНЫЙ стек:
   SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... node test/pass-text.local.e2e.js */
'use strict';
const { chromium } = require('playwright');
const assert = require('assert');
const SITE = process.env.SITE || 'http://127.0.0.1:8800/index.html', URL = process.env.SB_URL || 'http://127.0.0.1:54321';
const SK = process.env.SB_SECRET;
if (!SK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(SITE) || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('local stack only'); process.exit(2); }
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}
(async () => {
  const N = Date.now() % 1e8, email = 'ptx' + N + '@test.local';
  const u = await (await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: { apikey: SK, Authorization: 'Bearer ' + SK, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'Ptx-pass-123', email_confirm: true, user_metadata: { name: 'Ptx ' + 'abcdefgh'.slice(0, 1 + N % 7), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) })).json();
  assert.ok(u.id, JSON.stringify(u));
  const b = await chromium.launch();
  try {
    const ctx = await b.newContext({ serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
    await ctx.route('**/js/config.js*', async (r) => { const res = await r.fetch(); return r.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    const p = await ctx.newPage();
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.fill('#f-email', email); await p.fill('#f-pass', 'Ptx-pass-123'); await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    const set = (pw) => p.evaluate((x) => Store.auth.setPassword(x).then(() => 'ok', (e) => e.code), pw);
    await step('a server failure with no change in 24 h → «not saved», not the 24 h text', async () => {
      await p.route('**/auth/v1/user', (r) => r.request().method() === 'PUT' ? r.fulfill({ status: 500, contentType: 'application/json', body: '{"code":500,"msg":"Unexpected failure"}' }) : r.continue());
      assert.strictEqual(await set('Ptx-new-1111'), 'err_pass_save');
      await p.unroute('**/auth/v1/user');
    });
    await step('a real change, then a second one at once → the 24 h text', async () => {
      assert.strictEqual(await set('Ptx-new-2222'), 'ok');
      assert.strictEqual(await set('Ptx-new-3333'), 'err_pass_cooldown');
    });
    // часы устройства на 30 ч вперёд: смена «давно» по ним, но по серверу — только что (DG2)
    await step('device clock 30 h ahead: the change counts as just now (server time), the 24 h text stays', async () => {
      const c2 = await b.newContext({ serviceWorkers: 'block' });
      await c2.addInitScript(() => {
        const D = Date, off = 30 * 3600 * 1000;
        class FD extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }
        window.Date = FD;
      });
      await c2.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
      await c2.route('**/js/config.js*', async (r) => { const res = await r.fetch(); return r.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
      const q = await c2.newPage();
      await q.goto(SITE); await q.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await q.reload();
      await q.fill('#f-email', email); await q.fill('#f-pass', 'Ptx-new-2222'); await q.click('form button[type=submit]'); await q.waitForSelector('.side', { timeout: 15000 });
      const age = await q.evaluate(() => Store.auth.passChangedAt().then((d) => Date.now() - d.getTime()));
      assert.ok(age >= -5000 && age < 120000, 'age by device clock after the server offset: ' + age);
      assert.strictEqual(await q.evaluate(() => Store.auth.setPassword('Ptx-new-4444').then(() => 'ok', (e) => e.code)), 'err_pass_cooldown');
      await c2.close();
    });
  } finally {
    await b.close();
    await fetch(URL + '/auth/v1/admin/users/' + u.id, { method: 'DELETE', headers: { apikey: SK, Authorization: 'Bearer ' + SK } });
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
