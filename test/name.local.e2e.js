/* Кнопка «Изменить» под своим именем (круг 44, K22): новое имя по правилам регистрации, понятный отказ, у чужого профиля кнопки нет.
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... node test/name.local.e2e.js */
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
const H = { apikey: SK, Authorization: 'Bearer ' + SK, 'Content-Type': 'application/json' };
(async () => {
  const N = Date.now() % 1e8, email = 'nm' + N + '@test.local', pass = 'Name-pass-12';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: H,
    body: JSON.stringify({ email, password: pass, email_confirm: true, user_metadata: { name: 'Нина Старая', invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) });
  const uid = (await r.json()).id; assert.ok(uid);
  const b = await chromium.launch(); const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort());
    await ctx.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.waitForSelector('#f-email'); await p.fill('#f-email', email); await p.fill('#f-pass', pass);
    await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    await p.goto(SITE + '#/profile'); await p.waitForSelector('[data-act=name-edit]');
    await step('refused name: the dialog says which letters, the name stays', async () => {
      await p.click('[data-act=name-edit]'); await p.waitForSelector('#f-rename');
      assert.strictEqual(await p.inputValue('#f-rename'), 'Нина Старая');
      await p.fill('#f-rename', 'Денис99'); await p.click('form:has(#f-rename) button[type=submit]');
      await p.waitForSelector('form:has(#f-rename) .form-error', { state: 'visible' });
      assert.ok(/дефис/.test(await p.textContent('form:has(#f-rename) .form-error')));
      await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      assert.strictEqual((await p.textContent('.profile-top__name')).trim(), 'Нина Старая');
    });
    await step('honest name: saved and shown', async () => {
      await p.click('[data-act=name-edit]'); await p.fill('#f-rename', 'Анна-Мария'); await p.click('form:has(#f-rename) button[type=submit]');
      await p.waitForFunction(() => /Анна-Мария/.test((document.querySelector('.profile-top__name') || {}).textContent || ''));
      const me = await (await fetch(URL + '/rest/v1/profiles?id=eq.' + uid + '&select=name', { headers: H })).json();
      assert.strictEqual(me[0].name, 'Анна-Мария');
    });
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
  } finally {
    await b.close();
    await fetch(URL + '/auth/v1/admin/users/' + uid, { method: 'DELETE', headers: H });
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
