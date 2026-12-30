/* Переключатель «Пуш-уведомления» = сервер принял это устройство (круг 32, BK2). Браузер, чей адрес пуша сервер
   не принимает (400), раньше показывал «включено» при 0 строк на сервере. Здесь PushManager подменён: адрес чужой службы.
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... node test/push-switch.local.e2e.js */
'use strict';
const { chromium } = require('playwright');
const assert = require('assert');
const SITE = process.env.SITE || 'http://127.0.0.1:8800/index.html', URL = process.env.SB_URL || 'http://127.0.0.1:54321';
const SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(SITE) || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('local stack only'); process.exit(2); }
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
// подписка «браузера», чью службу пушей сервер не принимает
// ключ — настоящий: функция проверяет точку P-256 (круг 45, CM4)
const STUB = ([ep, key]) => {
  const sub = { endpoint: ep, toJSON() { return { endpoint: this.endpoint, keys: { p256dh: key, auth: 'tBHItJI5svbpez7KI4CCXg' } }; }, unsubscribe: async () => true };
  let has = false;
  Object.defineProperty(Notification, 'permission', { get: () => 'granted' });   // безголовый Chromium сам отказывает
  Notification.requestPermission = async () => 'granted';
  PushManager.prototype.getSubscription = async function () { return has ? sub : null; };
  PushManager.prototype.subscribe = async function () { has = true; return sub; };
};

const KEY = async () => Buffer.from(await crypto.subtle.exportKey('raw', (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])).publicKey)).toString('base64url');

(async () => {
  const N = Date.now() % 1e8, email = 'psw' + N + '@test.local';
  const u = await call('POST', '/auth/v1/admin/users', { email, password: 'Psw-pass-12', email_confirm: true, user_metadata: { name: ('Psw ' + N).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
  assert.strictEqual(u.s, 200, JSON.stringify(u.j));
  const b = await chromium.launch();
  const errs = [], saves = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
    await ctx.route('**/js/config.js*', async (r) => { const res = await r.fetch(); return r.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    await ctx.addInitScript(STUB, ['https://push.example.org/send/unaccepted-1', await KEY()]);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('response', async (r) => { if (/functions\/v1\/push/.test(r.url()) && r.request().method() === 'POST' && /"save"/.test(r.request().postData() || '')) saves.push(r.status()); });
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.waitForSelector('#f-email'); await p.fill('#f-email', email); await p.fill('#f-pass', 'Psw-pass-12');
    await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    const sw = async () => { await p.goto(SITE + '#/settings'); await p.waitForSelector('.push-sw input', { state: 'attached' }); await p.waitForTimeout(800); return p.$eval('.push-sw input', (i) => i.checked); };
    const toasts = () => p.$$eval('.toast', (x) => x.map((e) => e.textContent));
    await step('after sign-in: the quiet save is refused (400) and the switch shows OFF', async () => {
      await p.waitForTimeout(3000);
      assert.deepStrictEqual(saves, [400], 'saves: ' + JSON.stringify(saves));
      assert.strictEqual(await sw(), false, 'switch ON with no device on the server');
    });
    await step('turning it on by hand: one clear message, the switch stays OFF', async () => {
      await p.click('.push-sw');
      await p.waitForFunction(() => document.querySelectorAll('.toast').length > 0, null, { timeout: 8000 });
      const t = await toasts();
      assert.ok(t.length === 1 && /не умеет уведомления/.test(t[0]), JSON.stringify(t));
      await p.waitForTimeout(800);
      assert.strictEqual(await p.$eval('.push-sw input', (i) => i.checked), false, 're-rendered ON');
    });
    await step('«Проверить уведомление»: the same clear message, not «sent»', async () => {
      await p.waitForTimeout(4500);   // старые уведомления ушли
      await p.click('.push-test .btn');
      await p.waitForFunction(() => document.querySelectorAll('.toast').length > 0, null, { timeout: 8000 });
      const t = await toasts();
      assert.ok(t.some((x) => /не умеет уведомления/.test(x)) && !t.some((x) => /Отправлено/.test(x)), JSON.stringify(t));
    });
    await step('no repeated saves (no loop), nothing saved on the server', async () => {
      await p.waitForTimeout(4000);
      assert.deepStrictEqual(saves, [400, 400, 400], 'saves: ' + JSON.stringify(saves));
      const rows = await call('GET', '/rest/v1/push_subs?select=endpoint&user_id=eq.' + u.j.id, null, SK);
      assert.deepStrictEqual(rows.j, []);
    });
    await ctx.close();
    await step('an accepted device still shows ON after sign-in (one save, a row on the server)', async () => {
      const c2 = await b.newContext({ viewport: { width: 1280, height: 800 } });
      await c2.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
      await c2.route('**/js/config.js*', async (r) => { const res = await r.fetch(); return r.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
      await c2.addInitScript(STUB, ['https://fcm.googleapis.com/fcm/send/psw-ok-' + N, await KEY()]);
      const q = await c2.newPage(), ok = [];
      q.on('pageerror', (e) => errs.push(e.message));
      q.on('response', (r) => { if (/functions\/v1\/push/.test(r.url()) && /"save"/.test(r.request().postData() || '')) ok.push(r.status()); });
      await q.goto(SITE); await q.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await q.reload();
      await q.waitForSelector('#f-email'); await q.fill('#f-email', email); await q.fill('#f-pass', 'Psw-pass-12');
      await q.click('form button[type=submit]'); await q.waitForSelector('.side', { timeout: 15000 });
      await q.waitForTimeout(3000);
      await q.goto(SITE + '#/settings'); await q.waitForSelector('.push-sw input', { state: 'attached' }); await q.waitForTimeout(800);
      assert.deepStrictEqual(ok, [200], 'saves: ' + JSON.stringify(ok));
      assert.strictEqual(await q.$eval('.push-sw input', (i) => i.checked), true, 'accepted device shown OFF');
      const rows = await call('GET', '/rest/v1/push_subs?select=endpoint&user_id=eq.' + u.j.id, null, SK);
      assert.strictEqual(rows.j.length, 1, JSON.stringify(rows.j));
      await c2.close();
    });
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
  } finally {
    await call('DELETE', '/auth/v1/admin/users/' + u.j.id, null, SK);
    await b.close();
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
