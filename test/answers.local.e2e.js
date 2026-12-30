/* Открыть задачу — не правка: окно не сохраняет и не шлёт старый черновик раньше, чем придёт серверный (круг 44, CA1).
   Медленная сеть (0 / 500 / 1000 мс на чтение черновика): рисунок и ответ с другого устройства не затираются;
   правка здесь, пока шёл запрос, новее — остаётся своя; после выхода и входа ответ на месте.
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/answers.local.e2e.js */
'use strict';
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const assert = require('assert');
const SITE = process.env.SITE || 'http://127.0.0.1:8800/index.html', URL = process.env.SB_URL || 'http://127.0.0.1:54321';
const SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(SITE) || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('local stack only'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', process.env.PGUSER || 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}
const LESSON = 'math-2026-11-01', K = 'solve:' + LESSON + ':t2-1';

(async () => {
  const N = Date.now() % 1e8, email = 'ans' + N + '@test.local', pass = 'Ans-pass-12';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: { apikey: SK, Authorization: 'Bearer ' + SK, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: pass, email_confirm: true, user_metadata: { name: ('Ans ' + N).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) });
  const uid = (await r.json()).id; assert.ok(uid);
  const srv = () => JSON.parse(sql("select coalesce(data::text, 'null') from public.drafts where user_id = '" + uid + "' and key = '" + K + "'") || 'null');
  const b = await chromium.launch(); const errs = [];
  const mk = async (delay, off) => {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    if (off) await ctx.addInitScript((o) => { const RD = Date, N = RD.now.bind(RD); class D extends RD { constructor(...a) { if (a.length) super(...a); else super(N() + o); } static now() { return N() + o; } } window.Date = D; }, off);
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort());
    await ctx.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    if (delay) await ctx.route(/\/rest\/v1\/drafts\?select=/, async (x) => { if (x.request().method() === 'GET') await new Promise((s) => setTimeout(s, delay)); return x.continue(); });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.waitForSelector('#f-email'); await p.fill('#f-email', email); await p.fill('#f-pass', pass);
    await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    return p;
  };
  const open = async (p) => { await p.goto(SITE + '#/lesson/' + LESSON); await p.waitForSelector('.ls-tile'); await p.locator('.ls-tile').first().click(); await p.waitForSelector('.tk-answer__input'); };
  const close = async (p) => { await p.keyboard.press('Escape'); await p.waitForTimeout(400); };
  try {
    for (const D of [0, 500, 1000]) {
      sql("delete from public.drafts where user_id = '" + uid + "'");
      const p1 = await mk(D), p2 = await mk(0);
      await step(D + ' ms: drawing and answer from the other device survive opening here, and fill the open task', async () => {
        await open(p1); await p1.waitForTimeout(D + 1500); await close(p1);   // здесь задачу уже открывали (пустой черновик)
        assert.strictEqual(srv(), null, 'opening alone saved nothing');
        await open(p2); await p2.waitForTimeout(500);
        const c = await p2.locator('canvas').first().boundingBox();
        await p2.mouse.move(c.x + 50, c.y + 50); await p2.mouse.down(); await p2.mouse.move(c.x + 150, c.y + 120, { steps: 8 }); await p2.mouse.up();
        await p2.fill('.tk-answer__input', '-1, -5'); await p2.waitForTimeout(2500); await close(p2);
        let s = srv(); assert.ok(s && s.answer === '-1, -5' && s.strokes.length === 1, JSON.stringify(s));
        await open(p1); await p1.waitForTimeout(D + 1500);
        assert.strictEqual(await p1.inputValue('.tk-answer__input'), '-1, -5');
        await close(p1); await p1.waitForTimeout(1500);
        s = srv(); assert.ok(s && s.answer === '-1, -5' && s.strokes.length === 1, 'server untouched: ' + JSON.stringify(s));
      });
      if (D) await step(D + ' ms: typing here while the server draft is on its way — own newer edit stays and goes to the server', async () => {
        await open(p2); await p2.fill('.tk-answer__input', '7'); await p2.waitForTimeout(2500); await close(p2);
        await open(p1); await p1.fill('.tk-answer__input', '8'); await p1.waitForTimeout(D + 2000);
        assert.strictEqual(await p1.inputValue('.tk-answer__input'), '8');
        await close(p1); await p1.waitForTimeout(1000);
        assert.strictEqual(srv().answer, '8');
      });
      await p1.context().close(); await p2.context().close();
    }
    await step('sign-out and sign-in on a slow network: the answer is back, server untouched', async () => {
      sql("delete from public.drafts where user_id = '" + uid + "'");
      const p = await mk(1000);
      await open(p); await p.fill('.tk-answer__input', '-2, -3'); await p.waitForTimeout(2500); await close(p);
      await p.evaluate(() => Store.auth.signOut()); await p.waitForTimeout(500);
      assert.deepStrictEqual(await p.evaluate((id) => Object.keys(localStorage).filter((k) => k.indexOf('tk_ans:' + id + ':') === 0), uid), [], 'tk_ans cleared on sign-out');
      await p.goto(SITE); await p.waitForSelector('#f-email'); await p.fill('#f-email', email); await p.fill('#f-pass', pass);
      await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
      await open(p); await p.waitForTimeout(2500);
      assert.strictEqual(await p.inputValue('.tk-answer__input'), '-2, -3');
      await close(p); await p.waitForTimeout(1000);
      assert.strictEqual(srv().answer, '-2, -3');
      await p.context().close();
    });
    // часы одного устройства на 10 минут вперёд или назад: новее — то, что правили позже на самом деле (по часам сервера, CN6)
    for (const off of [600000, -600000]) await step('device clock ' + (off > 0 ? '10 min ahead' : '10 min behind') + ': the later edit on the other device wins', async () => {
      sql("delete from public.drafts where user_id = '" + uid + "'");
      const pa = await mk(0, off), pb = await mk(0);
      await open(pa); await pa.fill('.tk-answer__input', '1'); await pa.waitForTimeout(2500); await close(pa);
      assert.strictEqual(srv().answer, '1');
      await open(pb); await pb.waitForTimeout(1500); assert.strictEqual(await pb.inputValue('.tk-answer__input'), '1');
      await pb.fill('.tk-answer__input', '-1, -5'); await pb.waitForTimeout(2500); await close(pb);
      assert.strictEqual(srv().answer, '-1, -5');
      await open(pa); await pa.waitForTimeout(1500);
      assert.strictEqual(await pa.inputValue('.tk-answer__input'), '-1, -5', 'the newer answer from the other device');
      await pa.fill('.tk-answer__input', '-1, -5, 0'); await pa.waitForTimeout(2500); await close(pa);
      await open(pb); await pb.waitForTimeout(1500);
      assert.strictEqual(await pb.inputValue('.tk-answer__input'), '-1, -5, 0', 'and back');
      await close(pb);
      await pa.context().close(); await pb.context().close();
    });
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
  } finally {
    await b.close(); sql("delete from public.drafts where user_id = '" + uid + "'");
    await fetch(URL + '/auth/v1/admin/users/' + uid, { method: 'DELETE', headers: { apikey: SK, Authorization: 'Bearer ' + SK } });
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
