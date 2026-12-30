/* Пароль раз в 24 часа — только своя смена (круг 44, K10): первый пароль после подтверждения, сброс админом, повторная
   регистрация чужим на неподтверждённую почту не считаются; хозяин по ссылке из письма меняет и после взлома.
   Только ЛОКАЛЬНЫЙ стек (Auth + Mailpit): SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=postgres PGPASSWORD=... node test/password.api.test.js */
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const URL = process.env.SB_URL || 'http://127.0.0.1:54321', SK = process.env.SB_SECRET, PK = process.env.SB_ANON, MAIL = process.env.MAILPIT || 'http://127.0.0.1:54324';
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('set SB_SECRET and SB_ANON (local stack only)'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', process.env.PGUSER || 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
async function call(method, path, body, tok) {
  const r = await fetch(URL + path, { method, headers: Object.assign({ apikey: tok === SK ? SK : PK, 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}),
    body: body == null ? undefined : JSON.stringify(body) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = t; }
  return { s: r.status, j };
}
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}
const N = String(Date.now() % 1e8).replace(/\d/g, (d) => 'abcdefghij'[d]), made = [];
const rows = (id) => sql("select count(*) from public.pass_changes where user_id = '" + id + "'");
const signIn = async (email, password) => (await call('POST', '/auth/v1/token?grant_type=password', { email, password })).j.access_token;
const change = async (tok, password) => (await call('PUT', '/auth/v1/user', { password }, tok)).s;
const fromLink = async (u) => {   // ссылка из письма → токен из адреса возврата
  const r = await fetch(u, { redirect: 'manual' }); const loc = r.headers.get('location') || '';
  return (loc.match(/access_token=([^&]+)/) || [])[1];
};
const mkUser = async (tag, pass) => {
  const u = await call('POST', '/auth/v1/admin/users', { email: 'pw' + tag + N + '@test.local', password: pass, email_confirm: true,
    user_metadata: { name: 'Pw ' + tag, invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
  assert.strictEqual(u.s, 200, JSON.stringify(u.j)); made.push(u.j.id); return { id: u.j.id, email: u.j.email };
};
async function mailLink(to) {
  for (let i = 0; i < 40; i++) {
    const j = await (await fetch(MAIL + '/api/v1/search?query=' + encodeURIComponent('to:' + to))).json();
    if ((j.messages || []).length) {
      const m = await (await fetch(MAIL + '/api/v1/message/' + j.messages[0].ID)).json();
      const u = ((m.HTML || m.Text).match(/http:\/\/127\.0\.0\.1:54321\/auth\/v1\/verify[^"'\s<>]+/) || [])[0];
      if (u) return u.replace(/&amp;/g, '&');
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('no letter for ' + to);
}

(async () => {
  try {
    await step('sign-up: a stranger re-registers the unconfirmed address, the owner confirms, sets the first password and changes it once at once', async () => {
      const email = 'pwsu' + N + '@test.local', meta = { name: 'Pw Signup', invite: process.env.SB_INVITE || 'TEST-INVITE-2026' };
      assert.strictEqual((await call('POST', '/auth/v1/signup', { email, password: 'Pre-pass-1', data: meta })).s, 200);
      const id = sql("select id from auth.users where email = '" + email + "'"); made.push(id);
      await call('POST', '/auth/v1/signup', { email, password: 'Evil-pass-1', data: meta });   // кнопка «Регистрация» чужим, без входа
      assert.strictEqual(rows(id), '0', 'nothing counted for the stranger');
      const tok = await fromLink(await mailLink(email)); assert.ok(tok, 'confirm link signs in');
      assert.strictEqual(await change(tok, 'First-pass-1'), 200, 'first password');
      assert.strictEqual(rows(id), '0', 'the first password does not count');
      const t2 = await signIn(email, 'First-pass-1');
      assert.strictEqual(await change(t2, 'Second-pass-1'), 200, 'a real change right after the first password');
      assert.strictEqual(rows(id), '1');
      assert.notStrictEqual(await change(t2, 'Third-pass-1'), 200, 'and the next one waits 24 h');
    });
    await step('admin resets do not count and never wait; the owner may change right after one', async () => {
      const v = await mkUser('ad', 'Adm-pass-1');
      assert.strictEqual((await call('PUT', '/auth/v1/admin/users/' + v.id, { password: 'Adm-pass-2' }, SK)).s, 200);
      assert.strictEqual((await call('PUT', '/auth/v1/admin/users/' + v.id, { password: 'Adm-pass-3' }, SK)).s, 200, 'second admin reset');
      assert.strictEqual(rows(v.id), '0');
      const t = await signIn(v.email, 'Adm-pass-3');
      assert.strictEqual(await change(t, 'Own-pass-1'), 200, 'own change after admin resets');
      const at = sql("select changed_at from public.pass_changes where user_id = '" + v.id + "'");
      assert.strictEqual((await call('PUT', '/auth/v1/admin/users/' + v.id, { password: 'Adm-pass-4' }, SK)).s, 200, 'admin after an own change');
      assert.strictEqual(sql("select changed_at from public.pass_changes where user_id = '" + v.id + "'"), at, 'admin reset not recorded');
    });
    await step('hijack: the intruder changes once, then waits; the owner gets the account back by the e-mail link at once', async () => {
      const w = await mkUser('hj', 'Own-pass-1');
      const evil = await signIn(w.email, 'Own-pass-1');
      assert.strictEqual(await change(evil, 'Evil-pass-2'), 200);
      assert.notStrictEqual(await change(evil, 'Evil-pass-3'), 200, 'intruder waits');
      assert.strictEqual((await call('POST', '/auth/v1/recover', { email: w.email })).s, 200);
      const tok = await fromLink(await mailLink(w.email)); assert.ok(tok, 'recovery link signs in');
      assert.strictEqual(await change(tok, 'Back-pass-1'), 200, 'owner by the link');
      assert.ok(await signIn(w.email, 'Back-pass-1'), 'owner signs in');
    });
    await step('no site role can write a password-change row', async () => {
      const x = await mkUser('nx', 'Nx-pass-1'), t = await signIn(x.email, 'Nx-pass-1');
      const r = await call('POST', '/rest/v1/pass_changes', { user_id: made[0], changed_at: new Date().toISOString() }, t);
      assert.ok(r.s >= 400, 'insert refused: ' + r.s);
      const a = await call('POST', '/rest/v1/pass_changes', { user_id: made[0] });
      assert.ok(a.s >= 400, 'anon refused: ' + a.s);
    });
  } finally {
    for (const id of made) await call('DELETE', '/auth/v1/admin/users/' + id, null, SK);
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
