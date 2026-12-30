/* Ответ к задаче не остаётся в браузере после выхода — ни кнопкой, ни по сроку входа при открытии (круг 38, BY1);
   рисунок и текст остаются, ответ возвращается с сервера при следующем входе.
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
    body: JSON.stringify({ email, password: pass, email_confirm: true, user_metadata: { name: 'Ans ' + N, invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) });
  const uid = (await r.json()).id; assert.ok(uid);
  const b = await chromium.launch(); const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort());
    await ctx.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    const login = async () => {
      await p.waitForSelector('#f-email'); await p.fill('#f-email', email); await p.fill('#f-pass', pass);
      await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    };
    const local = () => p.evaluate((id) => ({ ans: Object.keys(localStorage).filter((k) => k.indexOf('tk_ans:' + id + ':') === 0),
      draft: JSON.parse(localStorage.getItem('tk_draft:' + id + ':' + 'solve:math-2026-11-01:t2-1') || 'null') }), uid);
    const T = 1798000000000, D = { strokes: [], text: 'secret', mode: 'type', answer: '-1, -5', at: T };
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload(); await login();
    sql("insert into public.drafts(user_id, key, data, updated_at) values ('" + uid + "', '" + K + "', '" + JSON.stringify(D) + "', to_timestamp(" + T / 1000 + "))");
    await step('sign-in time ran out while away: at page start the answer is removed, text stays', async () => {
      await p.evaluate(([id, k, d]) => {
        localStorage.setItem('tk_ans:' + id + ':' + k, JSON.stringify(d.answer)); localStorage.setItem('tk_draft:' + id + ':' + k, JSON.stringify(d));
        const x = JSON.parse(localStorage.getItem('auth_pol')); x.r = false; x.at = x.seen = Date.now() - 40 * 864e5; localStorage.setItem('auth_pol', JSON.stringify(x));
      }, [uid, K, D]);
      await p.reload(); await p.waitForSelector('#f-email');
      const l = await local();
      assert.deepStrictEqual(l.ans, []); assert.ok(l.draft && l.draft.text === 'secret' && !('answer' in l.draft), JSON.stringify(l.draft));
    });
    await step('next sign-in: the answer comes back from the server draft', async () => {
      await login(); await p.goto(SITE + '#/lesson/' + LESSON); await p.waitForSelector('.ls-tile');
      await p.locator('.ls-tile').first().click(); await p.waitForSelector('.tk-answer__input'); await p.waitForTimeout(2000);
      assert.strictEqual(await p.inputValue('.tk-answer__input'), '-1, -5');
      await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    });
    await step('sign-out button: answer removed again, text stays', async () => {
      await p.evaluate(() => Store.auth.signOut()); await p.waitForTimeout(500);
      const l = await local();
      assert.deepStrictEqual(l.ans, []); assert.ok(l.draft && l.draft.text === 'secret' && !('answer' in l.draft), JSON.stringify(l.draft));
    });
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
  } finally { await b.close(); sql("delete from public.drafts where user_id = '" + uid + "'"); }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
