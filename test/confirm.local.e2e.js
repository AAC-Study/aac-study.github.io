/* Ссылка из письма «подтверди почту», которую не довели до конца (круг 26, K8/K9). Каждый путь — в браузере, на ЛОКАЛЬНОМ
   стеке (сайт с локальным config.js, Supabase на 127.0.0.1, почта в Mailpit), никогда не настоящий проект:
   SITE=http://127.0.0.1:8800/index.html PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/confirm.local.e2e.js
   K8: подтвердил в другом браузере — нейтральное «User xxxx» (не из почты); в своём — имя, введённое при регистрации.
   K9: «Нет», брошенная ссылка, старая ссылка, второй вариант Gmail — сразу «Забыли пароль» со своей причиной, без «отправить ещё раз».
   BD7: ссылку открыл сканер почты — имя с регистрации возвращается после «Забыли пароль» в том же браузере. */
'use strict';
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const assert = require('assert');
const SITE = process.env.SITE || 'http://127.0.0.1:8800/index.html', MAIL = process.env.MAILPIT || 'http://127.0.0.1:54324';
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(SITE)) { console.log('local site only'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', process.env.PGUSER || 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
const N = String(Date.now() % 1e7);
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}
async function linkOf(to, skip) {
  for (let i = 0; i < 40; i++) {
    const j = await (await fetch(MAIL + '/api/v1/search?query=' + encodeURIComponent('to:' + to))).json();
    const ms = (j.messages || []).slice(0, (j.messages || []).length - (skip || 0));
    if (ms.length) {
      const m = await (await fetch(MAIL + '/api/v1/message/' + ms[0].ID)).json();
      const u = ((m.HTML || m.Text).match(/http:\/\/127\.0\.0\.1:54321\/auth\/v1\/verify[^"'\s<>]+/) || [])[0];
      if (u) return u.replace(/&amp;/g, '&');
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('no letter for ' + to);
}
const follow = async (url) => (await fetch(url, { redirect: 'manual' })).headers.get('location');

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const browser = async () => {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());   // ничего, кроме локального
    // тестовые адреса @test.local: сайт сам проверяет домен по списку из config.js
    await ctx.route('**/js/config.js*', async (r) => { const res = await r.fetch(); return r.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['gmail.com', 'test.local'];\n" }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => { window.__toasts = []; new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains('toast')) window.__toasts.push(n.textContent.trim()); }))).observe(document, { childList: true, subtree: true }); });
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.waitForSelector('#f-email');
    return { ctx, p };
  };
  const T = (p, k) => p.evaluate((x) => t(x), k);
  const signup = async (p, name, email) => {
    await p.click('.auth__switch button'); await p.waitForSelector('#f-invite');
    await p.fill('#f-name', name); await p.fill('#f-email', email); await p.fill('#f-pass', 'Signup-pass-1'); await p.fill('#f-invite', process.env.SB_INVITE || 'TEST-INVITE-2026');
    await p.click('form button[type=submit]'); await p.waitForSelector('.auth-mail', { timeout: 15000 });
  };
  const open = async (p, loc) => { await p.goto(loc); await p.waitForTimeout(2000); };
  const setPass = async (p) => {
    await p.waitForSelector('#f-np1'); await p.fill('#f-np1', 'Own-pass-123'); await p.fill('#f-np2', 'Own-pass-123');
    await p.click('.pw-form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
  };
  // экран «Забыли пароль» с нужной причиной и почтой
  const onForgot = async (p, note, email) => {
    await p.waitForSelector('#f-email', { timeout: 10000 });
    const txt = await p.$eval('#app', (e) => e.innerText);
    assert.ok(txt.indexOf(await T(p, 'pw_forgot_title')) >= 0, 'forgot screen: ' + txt.slice(0, 200));
    assert.ok(txt.indexOf(await T(p, note)) >= 0, 'reason ' + note + ': ' + txt.slice(0, 300));
    if (email) assert.strictEqual(await p.$eval('#f-email', (e) => e.value), email);
    assert.strictEqual(await p.$('[data-act=resend]'), null, 'no resend');
  };
  const nameOf = (email) => sql("select p.name from public.profiles p join auth.users u on u.id = p.id where u.email = '" + email + "'");
  try {
    console.log('confirm links that are not finished (local stack)');
    await step('K8 same browser: the name typed at sign-up stays', async () => {
      const A = await browser(), em = 'k8same' + N + '@test.local';
      await signup(A.p, 'Свой Ник', em); await open(A.p, await follow(await linkOf(em))); await setPass(A.p);
      await A.p.waitForTimeout(800); assert.strictEqual(nameOf(em), 'Свой Ник'); await A.ctx.close();
    });
    await step('K8 other browser: neutral «User xxxx», not from the address (sign-up name is not used; round 27)', async () => {
      const A = await browser(), B = await browser(), em = 'k8other' + N + '@test.local';
      await signup(A.p, 'Чужое Имя', em); await open(B.p, await follow(await linkOf(em)));
      await B.p.click('.auth-link-btns .btn--primary'); await setPass(B.p);
      assert.ok(/^User [0-9a-f]{4}$/.test(nameOf(em)), nameOf(em)); await A.ctx.close(); await B.ctx.close();
    });
    let usedLink, emNo;
    await step('K9 «No» on the confirm question → «Forgot password» with why, email filled', async () => {
      const A = await browser(), B = await browser(); emNo = 'k9no' + N + '@test.local';
      await signup(A.p, 'Kn No', emNo); usedLink = await linkOf(emNo); await open(B.p, await follow(usedLink));
      await B.p.click('.auth-link-btns .btn:not(.btn--primary)');
      await onForgot(B.p, 'pw_link_no_note', emNo); await A.ctx.close(); await B.ctx.close();
    });
    await step('K9 link left unanswered; sign-up browser logs in with the sign-up password → «Forgot password»', async () => {
      const A = await browser(), B = await browser(), em = 'k9left' + N + '@test.local';
      await signup(A.p, 'Kn Left', em); await open(B.p, await follow(await linkOf(em))); await B.ctx.close();   // закрыл, не ответив
      await A.p.reload(); await A.p.waitForSelector('#f-email');
      await A.p.fill('#f-email', em); await A.p.fill('#f-pass', 'Signup-pass-1'); await A.p.click('form button[type=submit]');
      await onForgot(A.p, 'pw_none_note', em); await A.ctx.close();
    });
    await step('BD7 a mail scanner opened the confirm link first: after «Forgot password» in the sign-up browser the typed name comes back', async () => {
      const A = await browser(), em = 'k9scan' + N + '@test.local';
      await signup(A.p, 'Имя Сканера', em); await follow(await linkOf(em));   // ссылку «открыл» сканер, не человек
      assert.ok(/^User [0-9a-f]{4}$/.test(nameOf(em)), 'neutral after the scanner: ' + nameOf(em));
      await A.p.reload(); await A.p.waitForSelector('#f-email');
      await A.p.fill('#f-email', em); await A.p.fill('#f-pass', 'Signup-pass-1'); await A.p.click('form button[type=submit]');
      await onForgot(A.p, 'pw_none_note', em); await A.p.click('form button[type=submit]');
      await open(A.p, await follow(await linkOf(em, 1))); await setPass(A.p);
      await A.p.waitForTimeout(800); assert.strictEqual(nameOf(em), 'Имя Сканера'); await A.ctx.close();
    });
    await step('K9 an old (used) link → «Forgot password», not «sign in with your password»', async () => {
      const C = await browser(); await open(C.p, await follow(usedLink)); await onForgot(C.p, 'pw_link_dead'); await C.ctx.close();
    });
    await step('K9 an old link while signed in → short note, stays inside, no «sign in» advice', async () => {
      const A = await browser(), em = 'k9in' + N + '@test.local';
      await signup(A.p, 'Kn In', em); await open(A.p, await follow(await linkOf(em))); await setPass(A.p);
      await A.p.evaluate(() => { window.__toasts = []; }); await open(A.p, await follow(usedLink));
      assert.ok(await A.p.$('.side'), 'still inside');
      const ts = await A.p.evaluate(() => window.__toasts);
      assert.ok(ts.indexOf(await T(A.p, 'auth_link_old')) >= 0, JSON.stringify(ts)); await A.ctx.close();
    });
    await step('K9/AH3 second variant of a taken Gmail: its link and «send again» → «Forgot password», «inbox already has an account»', async () => {
      const A = await browser(), v1 = 'k9g' + N + '.x@gmail.com', v2 = 'k9g' + N + 'x+two@gmail.com';
      await signup(A.p, 'Kn Gone', v1); await A.p.reload(); await A.p.waitForSelector('#f-email'); await signup(A.p, 'Kn Gtwo', v2);
      const l2 = await linkOf(v2);
      await open(A.p, await follow(await linkOf(v1)));
      if (await A.p.$('.auth-link-btns')) await A.p.click('.auth-link-btns .btn--primary');   // в этом браузере последней была регистрация v2
      await setPass(A.p);
      const B = await browser(); await open(B.p, await follow(l2)); await onForgot(B.p, 'pw_gmail_taken');
      // вход во второй вариант → «проверь почту» → «отправить ещё раз» → отказ сервера → «Забыли пароль»
      sql("set session_replication_role = replica; update auth.users set confirmation_sent_at = now() - interval '5 minutes' where email = '" + v2 + "'");   // без минуты ожидания
      await B.p.click('.auth__switch button'); await B.p.waitForSelector('#f-pass');   // «Назад» — ко входу
      await B.p.fill('#f-email', v2); await B.p.fill('#f-pass', 'Signup-pass-1'); await B.p.click('form button[type=submit]');
      await B.p.waitForSelector('[data-act=resend]'); await B.p.click('[data-act=resend]');
      await onForgot(B.p, 'pw_gmail_taken', v2); await A.ctx.close(); await B.ctx.close();
    });
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
  } finally {
    sql("delete from auth.users where email like 'k8%" + N + "%' or email like 'k9%" + N + "%'");
  }
  await b.close();
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
