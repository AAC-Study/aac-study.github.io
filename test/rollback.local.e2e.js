/* Проверка после отката базы (круг 44, CL2): войти, «Люди», чат с сообщениями, отправить, страница админа.
   Подходит и старому сайту, и новому: SITE — копия того сайта, что проверяем.
   Порядок целиком: новая база + данные → supabase/rollback-<версия>.sql → старый сайт → этот тест (см. etapy.md «Откат»).
   После отката запускать с ROLLED_BACK=1: тогда проверка «8 запросов разом без 429» обязательна (CN2).
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/rollback.local.e2e.js */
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
const PASS = 'Rbk-pass-12';
async function mk(tag) {
  const email = 'rbk' + tag + (Date.now() % 1e8) + '@test.local';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: H, body: JSON.stringify({ email, password: PASS, email_confirm: true, user_metadata: { name: ('Rbk ' + tag + (Date.now() % 1e6)).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) });
  const j = await r.json(); assert.ok(j.id, JSON.stringify(j)); return { email, id: j.id };
}
const R = 'set session_replication_role = replica; ';

(async () => {
  const A = await mk('a'), B = await mk('b');
  sql("update public.profiles set role = 'admin' where id = '" + A.id + "'");
  const lo = A.id < B.id ? A.id : B.id, hi = A.id < B.id ? B.id : A.id;
  sql(R + "insert into public.friendships(user_a, user_b) values ('" + lo + "', '" + hi + "')");
  const dm = sql(R + "insert into public.chats(kind) values ('direct') returning id").split('\n').pop();
  sql(R + "insert into public.chat_members(chat_id, user_id, role) values ('" + dm + "', '" + A.id + "', 'member'), ('" + dm + "', '" + B.id + "', 'member');" +
      " insert into public.messages(chat_id, sender_id, body) values ('" + dm + "', '" + B.id + "', 'old hello')");
  const b = await chromium.launch(); const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort());
    await ctx.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"ru"'); }); await p.reload();
    await step('sign in', async () => {
      await p.fill('#f-email', A.email); await p.fill('#f-pass', PASS); await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    });
    await step('«People» opens', async () => { await p.goto(SITE + '#/people'); await p.waitForSelector('.sc-row', { timeout: 10000 }); });
    await step('chat with messages opens', async () => {
      await p.goto(SITE + '#/chats'); await p.waitForSelector('.sc-crow', { timeout: 10000 });
      await p.goto(SITE + '#/chat/' + dm); await p.waitForSelector('.sc-msg', { timeout: 10000 });
      assert.ok(/old hello/.test(await p.locator('.sc-msgs').innerText()));
    });
    await step('a message is sent', async () => {
      await p.fill('textarea.sc-input', 'rollback hi'); await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
      assert.strictEqual(sql("select count(*) from public.messages where chat_id = '" + dm + "' and sender_id = '" + A.id + "' and body = 'rollback hi'"), '1');
    });
    await step('admin page opens', async () => { await p.goto(SITE + '#/admin'); await p.waitForSelector('.adm-row, .adm-card', { timeout: 10000 }); });
    // после отката: нет проверки «не больше 4 сразу» и пределы времени как у Supabase — 8 запросов разом без 429 (круг 45, CN2)
    const hook = sql("select count(*) from pg_db_role_setting s join pg_roles r on r.oid = s.setrole where r.rolname = 'authenticator' and array_to_string(s.setconfig, ',') like '%db_pre_request%'");
    if (hook === '0' || process.env.ROLLED_BACK) await step('rolled back: 8 parallel requests, no 429; role time limits are Supabase defaults', async () => {
      const codes = await p.evaluate(async ([u, k]) => {
        const s = JSON.parse(localStorage.getItem('sb_session')), h = { apikey: k, Authorization: 'Bearer ' + s.access_token };
        return Promise.all(Array.from({ length: 8 }, () => fetch(u + '/rest/v1/rpc/sc_my_chats', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, h), body: '{}' }).then((r) => r.status)));
      }, [URL, PK]);
      assert.ok(codes.every((c) => c === 200), JSON.stringify(codes));
      const to = sql("select string_agg(r.rolname || '=' || array_to_string(s.setconfig, ';'), ',' order by r.rolname) from pg_db_role_setting s join pg_roles r on r.oid = s.setrole where r.rolname in ('anon', 'authenticated')");
      assert.ok(/anon=[^,]*statement_timeout=3s/.test(to) && /authenticated=[^,]*statement_timeout=8s/.test(to), to);
      // проверка не удалена, а пустая: PostgREST до перечитывания настроек ещё зовёт её (круг 46, CO5)
      assert.strictEqual(sql("select count(*) from pg_proc where oid = 'public.api_pre_request()'::regprocedure and prosrc ~ '^ *begin return; end *$'"), '1');
    });
    else console.log('  (new database: the request guard is on — 429 check skipped)');
    await step('no page errors', async () => assert.deepStrictEqual(errs, []));
  } catch (e) { failed++; console.log('  FAIL ' + (e && e.message || e)); }
  finally { await b.close(); }
  console.log((failed ? 'FAILED' : 'ok') + ' — ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
