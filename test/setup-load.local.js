/* Установка базы, пока люди на сайте (круг 44, CO1): setup дважды подряд одной транзакцией (как SQL Editor),
   а в это время пользователи шлют сообщения, читают, меняют участников. Ни одного deadlock (40P01), установка проходит.
   Только ЛОКАЛЬНЫЙ стек: SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=postgres PGPASSWORD=... node test/setup-load.local.js */
'use strict';
const { execFileSync, execFile, spawn } = require('child_process');
const path = require('path');
const assert = require('assert');
const URL = process.env.SB_URL || 'http://127.0.0.1:54321', SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL) || !/^(127\.0\.0\.1|localhost)$/.test(process.env.PGHOST || '')) { console.log('local stack only'); process.exit(2); }
const ROOT = path.join(__dirname, '..');
const sql = (s) => execFileSync('psql', ['-U', 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
const H = { apikey: SK, Authorization: 'Bearer ' + SK, 'Content-Type': 'application/json' };
const L = (x) => String(x).replace(/\d/g, (d) => 'abcdefghij'[d]);
const N = Date.now() % 1e6, PASS = 'Lod-pass-12';
async function mk(i) {
  const email = 'lod' + i + 'x' + N + '@test.local';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: H, body: JSON.stringify({ email, password: PASS, email_confirm: true, user_metadata: { name: L('Lod ' + i + ' ' + N), invite: 'TEST-INVITE-2026' } }) });
  const id = (await r.json()).id;
  const t = await (await fetch(URL + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: PK, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: PASS }) })).json();
  return { id, tok: t.access_token };
}

(async () => {
  const U = []; for (let i = 0; i < 6; i++) U.push(await mk(i));
  const R = 'set session_replication_role = replica; ';
  const g = sql(R + "insert into public.chats(kind, title, owner_id) values ('group', 'load', '" + U[0].id + "') returning id").split('\n').pop();
  sql(R + "insert into public.chat_members(chat_id, user_id, role) values " + U.map((u, i) => "('" + g + "', '" + u.id + "', '" + (i ? 'member' : 'owner') + "')").join(', '));
  sql("delete from public.sc_rate where user_id in (" + U.map((u) => "'" + u.id + "'").join(',') + ")");
  const codes = {}; let reqs = 0, stop = false;
  const call = async (u, method, p, body) => {
    reqs++;
    try {
      const r = await fetch(URL + p, { method, headers: { apikey: PK, Authorization: 'Bearer ' + u.tok, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: body ? JSON.stringify(body) : undefined });
      if (!r.ok) { const j = await r.json().catch(() => ({})); const c = String(j.code || r.status); codes[c] = (codes[c] || 0) + 1; }
    } catch (e) { codes.net = (codes.net || 0) + 1; }
  };
  const work = async (u, i) => {
    let n = 0;
    while (!stop) {
      n++;
      await Promise.all([
        call(u, 'POST', '/rest/v1/messages', { chat_id: g, body: 'load ' + i + ' ' + n }),
        call(u, 'POST', '/rest/v1/rpc/sc_mark_read', { p_chat: g }),
        call(u, 'POST', '/rest/v1/rpc/sc_my_chats', {}),
        call(u, 'GET', '/rest/v1/profiles?select=id,name&limit=20'),
        i === 0 ? call(u, 'POST', '/rest/v1/rpc/sc_member_action', { p_chat: g, p_user: U[1 + (n % 5)].id, p_action: n % 2 ? 'promote' : 'demote' }) : null,
        i === 0 ? call(u, 'POST', '/rest/v1/rpc/sc_group_update', { p_chat: g, p_patch: { about: 'about ' + n } }) : null
      ]);
      // лимит частоты — не про эту проверку; не execFileSync: ждал бы замок установки и держал бы node, а установка ждёт, пока node читает её вывод
      if (n % 20 === 0) await new Promise((r) => execFile('psql', ['-U', 'supabase_admin', '-d', 'postgres', '-qtAX', '-c', "delete from public.sc_rate where user_id = '" + u.id + "'"], () => r()));
    }
  };
  const runSetup = () => new Promise((res) => {
    const pr = spawn('psql', ['-U', 'postgres', '-d', 'postgres', '-1', '-v', 'ON_ERROR_STOP=1', '-q', '-X', '-f', path.join(ROOT, 'supabase/schema.sql'), '-f', path.join(ROOT, 'supabase/social.sql')],
      { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=notice' }) });
    let err = ''; pr.stderr.on('data', (d) => { err += d; });
    pr.on('close', (code) => res({ code, err }));
  });
  // сначала нарочно: запрос сайта читает messages, спит и потом пишет в profiles, которые установка меняет раньше messages.
  // Старая установка брала таблицы по ходу — получался deadlock; новая берёт всё сразу или отпускает
  const tx = () => new Promise((res) => {
    const pr = spawn('psql', ['-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q', '-X']);
    let err = ''; pr.stderr.on('data', (d) => { err += d; });
    pr.on('close', (code) => res({ code, err }));
    const c = JSON.stringify({ sub: U[1].id, role: 'authenticated' });
    pr.stdin.end("set role authenticated; select set_config('request.jwt.claims', '" + c + "', false), set_config('request.jwt.claim.sub', '" + U[1].id + "', false);\n" +
      "begin; select count(*) from public.messages where chat_id = '" + g + "'; select pg_sleep(2.5); update public.profiles set frame = frame where id = '" + U[1].id + "'; commit;\n");
  });
  const txP = tx(); await new Promise((r) => setTimeout(r, 400));
  const s0 = await runSetup(), t0r = await txP;
  const workers = U.map((u, i) => work(u, i));
  await new Promise((r) => setTimeout(r, 1500));
  const t0 = Date.now(), s1 = await runSetup(), s2 = await runSetup(), took = Date.now() - t0;
  await new Promise((r) => setTimeout(r, 1500));
  stop = true; await Promise.all(workers);
  sql("update app_secrets set value='TEST-INVITE-2026' where key='invite_code'; update app_secrets set value='gmail.com,mail.ru,test.local' where key='email_domains'");
  console.log('  setup x2: ' + took + ' ms; site requests: ' + reqs + '; refusals by code: ' + JSON.stringify(codes));
  const dl = (s0.err + s1.err + s2.err).match(/deadlock|40P01/g);
  let failed = 0;
  const check = (name, fn) => { try { fn(); console.log('  ok   ' + name); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e.message).slice(0, 600)); } };
  check('a slow site transaction across two tables: no deadlock, both finish', () => {
    assert.strictEqual(s0.code, 0, s0.err.split('\n').filter((l) => /ERROR/.test(l)).join('\n'));
    assert.strictEqual(t0r.code, 0, t0r.err);
  });
    check('both setup runs finish', () => { assert.strictEqual(s1.code, 0, s1.err.split('\n').filter((l) => /ERROR/.test(l)).join('\n')); assert.strictEqual(s2.code, 0, s2.err.split('\n').filter((l) => /ERROR/.test(l)).join('\n')); });
  check('no deadlock in setup', () => assert.ok(!dl, String(dl)));
  check('no deadlock in site requests', () => assert.ok(!codes['40P01'], JSON.stringify(codes)));
  check('the site kept working around the setup', () => assert.ok(reqs > 200, String(reqs)));
  console.log((failed ? 'FAILED' : 'ok') + ' — ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
