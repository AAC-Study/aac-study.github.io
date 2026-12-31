/* Sign-ins do not pile up (DJ2, DI2): a person keeps at most 20 sign-ins (by last use), old revoked refresh tokens of a
   sign-in go away like Supabase Auth's own cleanup does, a long User-Agent is cut to 512 bytes. Signing in, refreshing,
   logging out and an admin reset still work; a dropped sign-in is refused by the API and the push function.
   Needs a LOCAL Supabase stack with supabase/schema.sql + social.sql applied (never a real project):
   SB_SECRET=<local secret key> SB_ANON=<local publishable key> [SB_URL=http://127.0.0.1:54321] node test/sessions.api.test.js */
'use strict';
const assert = require('assert');
const http = require('http');
const { execFileSync } = require('child_process');
const URL = process.env.SB_URL || 'http://127.0.0.1:54321', SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('set SB_SECRET and SB_ANON (local stack only)'); process.exit(2); }
const sql = (q) => execFileSync('psql', ['-h', process.env.PGHOST || '127.0.0.1', '-p', process.env.PGPORT || '54322', '-U', process.env.PGUSER || 'postgres',
  '-d', 'postgres', '-tAX', '-v', 'ON_ERROR_STOP=1', '-c', q], { env: process.env }).toString().trim();
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";

async function call(method, path, body, tok, extra) {
  const h = Object.assign({ apikey: tok === SK ? SK : PK, 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}, extra || {});
  const r = await fetch(URL + path, { method, headers: h, body: body == null ? undefined : JSON.stringify(body) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = t; }
  return { s: r.status, j };
}
// User-Agent байтами UTF-8 (fetch пускает в заголовок только latin-1)
function rawLogin(email, password, ua) {
  return new Promise((ok, no) => {
    const u = new globalThis.URL(URL + '/auth/v1/token?grant_type=password'), b = JSON.stringify({ email, password });
    const r = http.request({ host: u.hostname, port: u.port, path: u.pathname + u.search, method: 'POST',
      headers: { apikey: PK, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b), 'User-Agent': Buffer.from(ua).toString('latin1') } }, (res) => {
      let t = ''; res.on('data', (c) => { t += c; }); res.on('end', () => ok({ s: res.statusCode, j: JSON.parse(t) }));
    });
    r.on('error', no); r.end(b);
  });
}
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + (e && e.message)); }
}
const sid = (tok) => JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')).session_id;

(async () => {
  const N = Date.now() % 1e8, email = 'sess' + N + '@test.local', pw = 'Sess-pass-1234';
  const u = await call('POST', '/auth/v1/admin/users', { email, password: pw, email_confirm: true, user_metadata: { name: 'Sess ' + 'abcdefgh'.slice(0, 1 + N % 7), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
  assert.strictEqual(u.s, 200, JSON.stringify(u.j)); const uid = u.j.id;
  const login = async () => { const r = await call('POST', '/auth/v1/token?grant_type=password', { email, password: pw }); assert.strictEqual(r.s, 200, JSON.stringify(r.j)); return r.j; };
  const nSess = () => Number(sql('select count(*) from auth.sessions where user_id = ' + q(uid)));
  try {
    let first, dropped;
    const refresh = async () => { const r = await call('POST', '/auth/v1/token?grant_type=refresh_token', { refresh_token: first.refresh_token }); assert.strictEqual(r.s, 200, 'kept sign-in refreshes: ' + JSON.stringify(r.j)); first = r.j; };
    await step('the 21st sign-in drops the least used one (not the oldest still in use); it is refused everywhere', async () => {
      first = await login(); dropped = await login();
      for (let i = 0; i < 17; i++) await login();
      await new Promise((r) => setTimeout(r, 1100));
      await refresh();   // первый вход ещё пользуются — он среди последних по использованию
      await login();
      assert.strictEqual(nSess(), 20);
      await login();
      assert.strictEqual(nSess(), 20);
      assert.strictEqual(sql('select count(*) from auth.sessions where id = ' + q(sid(dropped.access_token))), '0', 'least used one dropped');
      await refresh();
      const a = await call('POST', '/auth/v1/token?grant_type=refresh_token', { refresh_token: dropped.refresh_token });
      assert.ok(a.s >= 400, 'dropped refresh refused: ' + a.s);
      const b = await call('GET', '/auth/v1/user', null, dropped.access_token);
      assert.ok(b.s === 401 || b.s === 403, '/user refused: ' + b.s);
      const c = await call('POST', '/rest/v1/rpc/sc_support_open', {}, dropped.access_token);
      assert.ok(c.s === 401 && /session_revoked/.test(JSON.stringify(c.j)), 'API refused: ' + JSON.stringify(c));
      const d = await call('POST', '/functions/v1/push', { action: 'social' }, dropped.access_token);
      assert.strictEqual(d.s, 401, 'push refused: ' + JSON.stringify(d));
      assert.strictEqual((await call('POST', '/rest/v1/rpc/sc_support_open', {}, first.access_token)).s, 200, 'kept sign-in works');
    });
    await step('200 more sign-ins: still 20, tokens and sign-in records go with the rest, a sign-in in use survives', async () => {
      for (let i = 0; i < 200; i++) { await login(); if (i % 10 === 9) await refresh(); }
      assert.strictEqual(nSess(), 20);
      assert.strictEqual(sql('select count(*) from auth.sessions where id = ' + q(sid(first.access_token))), '1');
      assert.strictEqual(sql('select count(*) from auth.mfa_amr_claims c join auth.sessions s on s.id = c.session_id where s.user_id = ' + q(uid)), '20');
      assert.strictEqual(sql('select count(*) from auth.mfa_amr_claims c where not exists(select 1 from auth.sessions s where s.id = c.session_id)'), '0', 'no orphan sign-in records');
      assert.strictEqual(sql('select count(*) from auth.refresh_tokens t where not exists(select 1 from auth.sessions s where s.id = t.session_id)'), '0', 'no orphan tokens');
    });
    await step('revoked tokens older than a day go on the next refresh; the current one still refreshes', async () => {
      const s = sid(first.access_token);
      sql('update auth.refresh_tokens set updated_at = now() - interval \'2 days\' where session_id = ' + q(s) + ' and revoked');
      const before = Number(sql('select count(*) from auth.refresh_tokens where session_id = ' + q(s)));
      assert.ok(before >= 3, 'has old tokens: ' + before);
      const r = await call('POST', '/auth/v1/token?grant_type=refresh_token', { refresh_token: first.refresh_token });
      assert.strictEqual(r.s, 200, JSON.stringify(r.j)); first = r.j;
      assert.strictEqual(sql('select count(*) from auth.refresh_tokens where session_id = ' + q(s)), '2', 'only the just-revoked and the new one');
      const r2 = await call('POST', '/auth/v1/token?grant_type=refresh_token', { refresh_token: first.refresh_token });
      assert.strictEqual(r2.s, 200, JSON.stringify(r2.j)); first = r2.j;
    });
    await step('long User-Agent is cut to 512 bytes on a character boundary; the sign-in works', async () => {
      const r = await rawLogin(email, pw, 'Я'.repeat(300) + 'x'.repeat(100));
      assert.strictEqual(r.s, 200, JSON.stringify(r.j));
      const ua = sql('select user_agent from auth.sessions where id = ' + q(sid(r.j.access_token)));
      assert.ok(Buffer.byteLength(ua) <= 512 && Buffer.byteLength(ua) >= 509 && !/\uFFFD|x/.test(ua), Buffer.byteLength(ua) + ' ' + ua.slice(0, 20));
    });
    await step('log out ends this sign-in only; admin password reset ends all', async () => {
      const n = nSess();
      assert.strictEqual((await call('POST', '/auth/v1/logout?scope=local', null, first.access_token)).s, 204);
      assert.strictEqual(nSess(), n - 1);
      assert.strictEqual((await call('PUT', '/auth/v1/admin/users/' + uid, { password: 'Sess-pass-5678' }, SK)).s, 200);
      assert.strictEqual(nSess(), 0);
    });
  } finally {
    await call('DELETE', '/auth/v1/admin/users/' + uid, null, SK);
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
