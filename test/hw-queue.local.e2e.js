/* «Я сделал» на задании, которого ещё нет в базе (hw_items заполняет setup.html) — круг 32, BM3. Раньше: 403, отметка
   пропадала и показывались сразу «Сделано» и «Не получилось». Теперь: одно «Сделано», отметка остаётся и уходит позже.
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/hw-queue.local.e2e.js */
'use strict';
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const assert = require('assert');
const SITE = process.env.SITE || 'http://127.0.0.1:8800/index.html', URL = process.env.SB_URL || 'http://127.0.0.1:54321';
const SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(SITE) || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('local stack only'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', process.env.PGUSER || 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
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
const HW = 'sql-2026-10-29-ptiha';

(async () => {
  const N = Date.now() % 1e8, email = 'hwq' + N + '@test.local';
  const had = sql("select count(*) from public.hw_items where id = '" + HW + "'") !== '0';
  if (had) { console.log('hw_items already has ' + HW + ': test needs it missing'); process.exit(2); }
  const u = await call('POST', '/auth/v1/admin/users', { email, password: 'Hwq-pass-12', email_confirm: true, user_metadata: { name: ('Hwq ' + N).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
  assert.strictEqual(u.s, 200, JSON.stringify(u.j));
  const b = await chromium.launch();
  const errs = [], posts = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
    await ctx.route('**/js/config.js*', async (r) => { const res = await r.fetch(); return r.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('response', (r) => { if (/rest\/v1\/hw_done/.test(r.url()) && r.request().method() === 'POST') posts.push(r.status()); });
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.waitForSelector('#f-email'); await p.fill('#f-email', email); await p.fill('#f-pass', 'Hwq-pass-12');
    await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    const open = async () => { await p.goto(SITE + '#/homework/' + HW); await p.waitForSelector('.hw-done__btn'); await p.waitForTimeout(1200); };
    await step('homework not in the database yet: one «done» message, no error, the mark stays', async () => {
      await open();
      await p.click('.hw-done__btn:not(.is-done)');
      await p.waitForTimeout(2000);
      const t = await p.$$eval('.toast', (x) => x.map((e) => e.textContent));
      assert.ok(t.length === 1 && /Сделано/.test(t[0]), JSON.stringify(t));
      assert.deepStrictEqual(posts, [403], 'the database refused it: ' + JSON.stringify(posts));
      assert.ok(await p.$('.hw-done__btn.is-done'), 'mark kept');
      const q = await p.evaluate((id) => Object.keys(localStorage).filter((k) => /^hw_q:/.test(k)).map((k) => (JSON.parse(localStorage.getItem(k))[id] || {}).on), HW);
      assert.deepStrictEqual(q, [true], 'queued for later');
    });
    await step('after a reload the mark is still there', async () => {
      await p.reload(); await open();
      assert.ok(await p.$('.hw-done__btn.is-done'), 'mark lost on reload');
      await p.evaluate(() => window.dispatchEvent(new Event('online'))); await p.waitForTimeout(2500);
      assert.deepStrictEqual(posts, [403, 403], 'one retry per visit, not again on «online»: ' + JSON.stringify(posts));
    });
    await step('once setup adds the homework, the next visit sends it and the queue empties', async () => {
      sql("insert into public.hw_items(id, title) values ('" + HW + "', '{\"ru\":\"t\"}')");
      await p.reload(); await open(); await p.waitForTimeout(1500);
      assert.strictEqual(sql("select count(*) from public.hw_done where user_id = '" + u.j.id + "' and hw_id = '" + HW + "'"), '1', 'saved on the server');
      const q = await p.evaluate(() => Object.keys(localStorage).filter((k) => /^hw_q:/.test(k)).map((k) => Object.keys(JSON.parse(localStorage.getItem(k))).length));
      assert.deepStrictEqual(q, [0], 'queue empty');
      assert.ok(await p.$('.hw-done__btn.is-done'));
    });
    const qv = () => p.evaluate((id) => Object.keys(localStorage).filter((k) => /^hw_q:/.test(k)).map((k) => JSON.parse(localStorage.getItem(k))[id] || null), HW);
    await step('a slow save does not erase a newer undo made offline (round 33)', async () => {
      await p.click('.hw-done__undo'); await p.waitForTimeout(1500);   // сначала обычная отмена
      assert.strictEqual(sql("select count(*) from public.hw_done where user_id = '" + u.j.id + "'"), '0');
      await p.route('**/rest/v1/hw_done?on_conflict*', async (r) => { await new Promise((z) => setTimeout(z, 2500)); return r.continue(); });
      await p.route('**/rest/v1/hw_done?hw_id=*', (r) => r.request().method() === 'DELETE' ? r.abort() : r.continue());
      await p.click('.hw-done__btn:not(.is-done)'); await p.waitForTimeout(300);
      await p.click('.hw-done__undo'); await p.waitForTimeout(3500);
      assert.strictEqual(sql("select count(*) from public.hw_done where user_id = '" + u.j.id + "'"), '1', 'the slow save landed');
      const q = await qv(); assert.ok(q.length === 1 && q[0] && q[0].on === false, 'newer undo still queued: ' + JSON.stringify(q));
      await p.unroute('**/rest/v1/hw_done?on_conflict*'); await p.unroute('**/rest/v1/hw_done?hw_id=*');
      await p.reload(); await open(); await p.waitForTimeout(1500);
      assert.strictEqual(sql("select count(*) from public.hw_done where user_id = '" + u.j.id + "'"), '0', 'undo sent on the next visit');
      assert.ok(!(await p.$('.hw-done__btn.is-done')), 'shown not done');
      assert.deepStrictEqual(await qv(), [null]);
    });
    await step('refused although the homework exists (403): back to not done, one error message, not queued (round 33)', async () => {
      await p.route('**/rest/v1/hw_done?on_conflict*', (r) => r.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ code: '42501', message: 'new row violates row-level security policy' }) }));
      await p.waitForTimeout(3500);   // старые уведомления ушли
      await p.click('.hw-done__btn:not(.is-done)'); await p.waitForTimeout(2000);
      const t = await p.$$eval('.toast', (x) => x.map((e) => e.textContent));
      assert.ok(t.length === 1 && /Не получилось/.test(t[0]), JSON.stringify(t));
      assert.ok(!(await p.$('.hw-done__btn.is-done')), 'mark reverted');
      assert.deepStrictEqual(await qv(), [null], 'not queued');
      await p.unroute('**/rest/v1/hw_done?on_conflict*');
    });
    await step('an old-format queue entry (true/false) is converted once and keeps its time (round 34, BQ2)', async () => {
      await p.evaluate(() => { const k = Object.keys(localStorage).find((x) => /^hw_q:/.test(x));   // есть с прошлых шагов
        localStorage.setItem(k, JSON.stringify({ 'nope-hw-x': true })); });
      const at = async () => { await p.reload(); await open(); await p.waitForTimeout(800);
        return p.evaluate(() => { const k = Object.keys(localStorage).find((x) => /^hw_q:/.test(x)); const v = JSON.parse(localStorage.getItem(k))['nope-hw-x']; return v && v.on === true ? v.at : null; }); };
      const a1 = await at(), a2 = await at();
      assert.ok(typeof a1 === 'number' && a1 === a2, 'saved once, same time: ' + a1 + ' ' + a2);
    });
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
    await ctx.close();
  } finally {
    sql("delete from public.hw_items where id = '" + HW + "'");
    await call('DELETE', '/auth/v1/admin/users/' + u.j.id, null, SK);
    await b.close();
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
