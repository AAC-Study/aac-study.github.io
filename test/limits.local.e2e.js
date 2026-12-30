/* Больше 1000 строк (предел PostgREST за один ответ): новые люди видны в «Люди» и в выборе друзей, отметки уроков — все (круг 47).
   Если людей меньше 1100, тест добавляет выдуманных (и убирает их в конце).
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/limits.local.e2e.js */
'use strict';
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const assert = require('assert');
const SITE = process.env.SITE || 'http://127.0.0.1:8800/index.html', URL = process.env.SB_URL || 'http://127.0.0.1:54321';
const SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(SITE) || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('local stack only'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', process.env.PGUSER || 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
const H = { apikey: SK, Authorization: 'Bearer ' + SK, 'Content-Type': 'application/json' };
const L = (x) => String(x).replace(/\d/g, (d) => 'abcdefghij'[d]);
const PASS = 'Lim-pass-12', N = Date.now() % 1e6;
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}
async function mk(tag) {
  const email = 'lim' + tag + N + '@test.local';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: H, body: JSON.stringify({ email, password: PASS, email_confirm: true, user_metadata: { name: L('Lim ' + tag + N), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) });
  const j = await r.json(); assert.ok(j.id, JSON.stringify(j)); return { email, id: j.id };
}

(async () => {
  const R = 'set session_replication_role = replica; ';
  const fill = Math.max(0, 1100 - Number(sql('select count(*) from public.profiles')));
  if (fill) sql(R + "with u as (insert into auth.users(id, email, aud, role) select gen_random_uuid(), 'limfill' || i || 'x" + N + "@test.local', 'authenticated', 'authenticated' from generate_series(1, " + fill + ") i returning id) " +
    "insert into public.profiles(id, name) select id, 'Lim fill' from u");
  const O = await mk('o'), F = await mk('f');   // F — самый новый: при «первых 1000» его не было бы
  sql(R + "insert into public.friendships(user_a, user_b) values (least('" + O.id + "'::uuid, '" + F.id + "'::uuid), greatest('" + O.id + "'::uuid, '" + F.id + "'::uuid))");
  sql(R + "insert into public.progress(user_id, key, points) select '" + O.id + "', 'lim:' || lpad(i::text, 4, '0'), 0 from generate_series(1, 1100) i");
  const b = await chromium.launch(); const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort());
    await ctx.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await p.fill('#f-email', O.email); await p.fill('#f-pass', PASS); await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    await step('more than 1000 people: the newest is in the list, as a friend', async () => {
      const r = await p.evaluate((id) => Promise.all([Social.users(), Social.people()]).then((x) => ({ n: Object.keys(x[0]).length, has: !!x[0][id], friend: JSON.stringify(x[1]).indexOf(id) >= 0 })), F.id);
      assert.ok(r.n > 1000 && r.has && r.friend, JSON.stringify(r));
    });
    await step('the new-group picker shows that friend', async () => {
      await p.goto(SITE + '#/chats'); await p.click('[data-act=new-group]'); await p.waitForSelector('[data-act=group-title]');
      await p.waitForSelector('.sc-pick__item[data-uid="' + F.id + '"]', { timeout: 10000 });
    });
    await step('more than 1000 lesson marks: all of them are loaded', async () => {
      const n = await p.evaluate(() => Object.keys(Store.auth.current().done).filter((k) => /^lim:/.test(k)).length);
      assert.strictEqual(n, 1100);
    });
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
  } catch (e) { failed++; console.log('  FAIL ' + (e && e.message || e)); }
  finally {
    await b.close();
    if (fill) sql("delete from auth.users where email like 'limfill%x" + N + "@test.local'");
  }
  console.log((failed ? 'FAILED' : 'ok') + ' — ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
