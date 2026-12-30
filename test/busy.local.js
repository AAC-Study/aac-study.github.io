/* Один человек не занимает базу (круг 44, CP1/K19): не больше 4 запросов вошедшего сразу, 2 у гостя с одного адреса;
   лишний — сразу «занято» (429, hint busy), другие люди работают; поток гостя (BD1) не тормозит остальных; таймауты ролей.
   Только ЛОКАЛЬНЫЙ стек: SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=postgres PGPASSWORD=... node test/busy.local.js */
'use strict';
const { execFileSync, spawn } = require('child_process');
const assert = require('assert');
const URL = process.env.SB_URL || 'http://127.0.0.1:54321', SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL) || !/^(127\.0\.0\.1|localhost)$/.test(process.env.PGHOST || '')) { console.log('local stack only'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
const H = { apikey: SK, Authorization: 'Bearer ' + SK, 'Content-Type': 'application/json' };
const L = (x) => String(x).replace(/\d/g, (d) => 'abcdefghij'[d]);
const N = Date.now() % 1e6, PASS = 'Bsy-pass-12';
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}
async function mk(tag) {
  const email = 'bsy' + tag + N + '@test.local';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: H, body: JSON.stringify({ email, password: PASS, email_confirm: true, user_metadata: { name: L('Bsy ' + tag + N), invite: 'TEST-INVITE-2026' } }) });
  const id = (await r.json()).id;
  const t = await (await fetch(URL + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: PK, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: PASS }) })).json();
  return { id, tok: t.access_token };
}
// держит «запрос к базе» открытым: как запрос сайта, который ещё идёт
function hold(claims, headers, sec) {
  const pr = spawn('psql', ['-U', 'postgres', '-d', 'postgres', '-q', '-X', '-v', 'ON_ERROR_STOP=1']);
  let err = ''; pr.stderr.on('data', (d) => { err += d; });
  const done = new Promise((res) => pr.on('close', (code) => res({ code, err })));
  pr.stdin.end("begin; select set_config('request.jwt.claims', '" + JSON.stringify(claims) + "', true), set_config('request.headers', '" + JSON.stringify(headers || {}) + "', true);\n" +
    "select public.api_pre_request(); select pg_sleep(" + sec + "); commit;\n");
  return done;
}
const rest = async (tok, ip) => {
  const h = { apikey: PK }; if (tok) h.Authorization = 'Bearer ' + tok; if (ip) h['cf-connecting-ip'] = ip;
  const r = tok ? await fetch(URL + '/rest/v1/profiles?select=id&limit=1', { headers: h })
    : await fetch(URL + '/rest/v1/rpc/report_issue_guest', { method: 'POST', headers: Object.assign(h, { 'Content-Type': 'application/json' }), body: '{"p":{}}' });
  const j = await r.json().catch(() => ({}));
  return r.status + (j && j.hint === 'busy' ? ' busy' : '');
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const U = await mk('u'), V = await mk('v');
  await step('roles: site requests stop after 5 s (guest 3 s), setup and service are not limited this way', async () => {
    const rc = sql("select string_agg(rolname || '=' || coalesce(array_to_string(rolconfig, ','), ''), ' ' order by rolname) from pg_roles where rolname in ('anon', 'authenticated', 'service_role')");
    assert.ok(/anon=statement_timeout=3s/.test(rc) && /authenticated=statement_timeout=5s/.test(rc) && !/service_role=statement_timeout/.test(rc), rc);
  });
  await step('a signed-in person: 4 requests at once go, the 5th is «busy» at once; another person is not affected', async () => {
    const hs = [1, 2, 3, 4].map(() => hold({ sub: U.id, role: 'authenticated' }, {}, 3)); await wait(1200);
    const t0 = Date.now(), mine = await rest(U.tok), took = Date.now() - t0, other = await rest(V.tok);
    const r = await Promise.all(hs);
    assert.ok(r.every((x) => x.code === 0), JSON.stringify(r));
    assert.strictEqual(mine, '429 busy'); assert.ok(took < 1000, 'quick refusal: ' + took + ' ms'); assert.strictEqual(other, '200');
    assert.strictEqual(await rest(U.tok), '200', 'free again after the requests end');
  });
  await step('a guest: 2 at once per address; another address is not affected', async () => {
    const hs = [1, 2].map(() => hold({ role: 'anon' }, { 'cf-connecting-ip': '10.44.0.1' }, 3)); await wait(1200);
    const same = await rest(null, '10.44.0.1'), other = await rest(null, '10.44.0.2');
    await Promise.all(hs);
    assert.strictEqual(same, '429 busy'); assert.notStrictEqual(other.split(' ')[1], 'busy', other);
  });
  await step('a guest cannot get more slots by writing his own first X-Forwarded-For entry: the last one counts (CM1)', async () => {
    const pre = (xff) => { try { sql("begin; select set_config('request.jwt.claims', '{\"role\":\"anon\"}', true), set_config('request.headers', '{\"x-forwarded-for\":\"" + xff + "\"}', true); select public.api_pre_request(); rollback;"); return 'free'; } catch (e) { return /busy/.test(String(e.stderr || e.message)) ? 'busy' : String(e.stderr || e.message); } };
    const hs = ['1.1.1.1', '2.2.2.2'].map((f) => hold({ role: 'anon' }, { 'x-forwarded-for': f + ', 10.44.0.7' }, 3)); await wait(1200);
    const same = pre('9.9.9.9, 10.44.0.7'), other = pre('1.1.1.1, 10.44.0.8');
    await Promise.all(hs);
    assert.strictEqual(same, 'busy', 'another first entry, same last address');
    assert.strictEqual(other, 'free', 'same first entry, another last address');
  });
  await step('service role is never counted', async () => {
    const hs = [1, 2, 3, 4, 5].map(() => hold({ sub: U.id, role: 'service_role' }, {}, 1));
    const r = await Promise.all(hs); assert.ok(r.every((x) => x.code === 0), JSON.stringify(r.map((x) => x.err)));
  });
  await step('BD1: a guest flooding with 40 parallel requests does not slow down a signed-in person', async () => {
    let stop = false, n = 0, busy = 0;
    const worker = async () => { while (!stop) { const s = await rest(null, '10.44.9.9'); n++; if (/busy/.test(s)) busy++; } };
    const ws = Array.from({ length: 40 }, worker); await wait(1000);
    const lat = []; for (let i = 0; i < 8; i++) { const a = Date.now(); assert.strictEqual(await rest(V.tok), '200'); lat.push(Date.now() - a); }
    stop = true; await Promise.all(ws);
    const avg = lat.reduce((a, b) => a + b, 0) / lat.length;
    console.log('       flood: ' + n + ' requests, ' + busy + ' refused as busy; other person: avg ' + avg.toFixed(0) + ' ms, max ' + Math.max.apply(null, lat) + ' ms');
    assert.ok(busy > n / 2, 'most of the flood is refused');
    assert.ok(avg < 400, 'avg ' + avg);
  });
  console.log((failed ? 'FAILED' : 'ok') + ' — ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
