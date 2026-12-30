/* Ссылка «сменить пароль» другого аккаунта открыта во вкладке, где уже вошли: при «Да, это мой аккаунт» со старым —
   то же, что при выходе: его вход отозван на сервере, его ответы из браузера убраны (круг 39, CA2). Тот же аккаунт — ничего.
   Круг 40: старый вход старше часа тоже отзывается, пуши нового аккаунта — без перезагрузки (нужен SB_JWT_SECRET локального стека).
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... SB_JWT_SECRET=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/link-switch.local.e2e.js */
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
// тот же токен, но истёкший час назад (подпись локальным секретом из env)
const crypto = require('crypto');
function expired(tok, secret) {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const c = JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')); c.exp = Math.floor(Date.now() / 1000) - 120; c.iat = c.exp - 3600;
  const h = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64(c);
  return h + '.' + crypto.createHmac('sha256', secret).update(h).digest('base64url');
}
// подписка браузера без настоящего сервиса пушей (функция push принимает адрес fcm.googleapis.com)
const PUSH_MOCK = () => {
  const K = '__mocksub', KEYS = { p256dh: 'BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM', auth: 'tBHItJI5svbpez7KI4CCXg' };
  const wrap = (ep) => ({ endpoint: ep, toJSON() { return { endpoint: ep, keys: KEYS }; }, unsubscribe() { if (localStorage.getItem(K) === ep) localStorage.removeItem(K); return Promise.resolve(true); } });
  const pm = { getSubscription() { const ep = localStorage.getItem(K); return Promise.resolve(ep ? wrap(ep) : null); },
    subscribe() { const ep = 'https://fcm.googleapis.com/fcm/send/lswmock-' + Math.random().toString(36).slice(2, 12); localStorage.setItem(K, ep); return Promise.resolve(wrap(ep)); } };
  const reg = { pushManager: pm, showNotification() { return Promise.resolve(); }, update() { return Promise.resolve(); }, getNotifications() { return Promise.resolve([]); } };
  try { Object.defineProperty(Notification, 'permission', { configurable: true, get: () => 'granted' }); Notification.requestPermission = (cb) => { if (cb) cb('granted'); return Promise.resolve('granted'); }; } catch (e) { /* */ }
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { register() { return Promise.resolve(reg); }, ready: Promise.resolve(reg), getRegistration() { return Promise.resolve(reg); }, addEventListener() {}, controller: null } });
};
const sessions = (id) => Number(sql("select count(*) from auth.sessions where user_id = '" + id + "'"));

(async () => {
  const A = await mk('a'), B = await mk('b');
  const b = await chromium.launch(); const errs = []; let users = [];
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
    // круг 40: старый вход старше часа (CC1) и пуши нового аккаунта без перезагрузки (CD2). Подписка браузера — подделка, функция push настоящая
    const JWT = process.env.SB_JWT_SECRET;
    for (const how of ['elsewhere', 'mine', 'signout']) {
      const mine = how === 'mine';
      const name = how === 'signout' ? 'sign-out button with a token older than an hour: sign-in revoked, push row gone (CC1)'
        : (mine ? '«Forgot password» pressed here' : 'link opened elsewhere') + ': old token expired → old sign-in and its push row gone; new account push saved without reload (CC1, CD2)';
      if (!JWT) { console.log('  skip ' + name + ' (needs SB_JWT_SECRET)'); continue; }
      await step(name, async () => {
        const C = await mk('c'), D = await mk('d'); users.push(C, D);
        const c2 = await b.newContext({ viewport: { width: 1280, height: 800 } });
        await c2.grantPermissions(['notifications'], { origin: new globalThis.URL(SITE).origin });
        await c2.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort()); await c2.addInitScript(PUSH_MOCK);
        await c2.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
        const q = await c2.newPage(); q.on('pageerror', (e) => errs.push(e.message));
        await q.goto(SITE); await q.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await q.reload();
        await q.fill('#f-email', C.email); await q.fill('#f-pass', 'Lsw-pass-12'); await q.click('form button[type=submit]'); await q.waitForSelector('.side', { timeout: 15000 });
        const rows = (id) => Number(sql("select count(*) from public.push_subs where user_id = '" + id + "'"));
        const until = async (f) => { for (let i = 0; i < 40 && !f(); i++) await q.waitForTimeout(250); return f(); };
        assert.ok(await until(() => rows(C.id) === 1), 'C push row saved on sign-in');
        await q.evaluate(([em, fake, mine]) => {
          const s = JSON.parse(localStorage.getItem('sb_session')); s.access_token = fake; s.expires_at = Math.floor(Date.now() / 1000) - 60; localStorage.setItem('sb_session', JSON.stringify(s));
          if (mine) localStorage.setItem('rec_req', JSON.stringify({ email: em, at: Date.now() - 60e3 }));
        }, [D.email, expired(await q.evaluate(() => JSON.parse(localStorage.getItem('sb_session')).access_token), JWT), mine]);
        const before = sessions(C.id);
        if (how === 'signout') {
          // вкладка проспала час без сети: в памяти тот же истёкший токен (обновить и проверить его сейчас не дали)
          const off = (x) => x.abort();
          await q.route('**/auth/v1/token*', off); await q.route('**/rest/v1/**', off);
          await q.reload(); await q.waitForSelector('.side', { timeout: 15000 }); await q.waitForTimeout(500);
          await q.unroute('**/auth/v1/token*', off); await q.unroute('**/rest/v1/**', off);
          assert.strictEqual(await q.evaluate(() => Store.sb.uid()), C.id, 'still signed in, offline');
          await q.evaluate(() => Store.auth.signOut());
          assert.ok(await until(() => rows(C.id) === 0), 'C push row removed');
          assert.ok(await until(() => sessions(C.id) === before - 1), 'C sign-in revoked: ' + before + ' → ' + sessions(C.id));
          await c2.close(); return;
        }
        const gl = await (await fetch(URL + '/auth/v1/admin/generate_link', { method: 'POST', headers: H, body: JSON.stringify({ type: 'recovery', email: D.email, redirect_to: SITE }) })).json();
        await q.goto(gl.action_link);
        if (!mine) await q.getByText('Да, это мой аккаунт').click();
        assert.ok(await until(() => rows(D.id) === 1), 'D push row saved without reload');
        assert.strictEqual(await q.evaluate(() => JSON.parse(localStorage.getItem('sb_session')).user.id), D.id);
        assert.strictEqual(rows(C.id), 0, 'C push row removed');
        assert.strictEqual(sessions(C.id), before - 1, 'C sign-in revoked on the server');
        await c2.close();
      });
    }
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
  } finally { await b.close(); for (const u of [A, B].concat(users || [])) await fetch(URL + '/auth/v1/admin/users/' + u.id, { method: 'DELETE', headers: H }); }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
