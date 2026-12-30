/* Список бакета chat при 20 тыс. файлов — быстро и пусто; участник по-прежнему открывает файлы своего чата (круг 48, CT1).
   Только ЛОКАЛЬНЫЙ стек:
   SB_SECRET=<local secret key> SB_ANON=<local publishable key> PGHOST=127.0.0.1 PGPORT=54322 PGUSER=postgres PGPASSWORD=... node test/chatlist.api.test.js */
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const URL = process.env.SB_URL || 'http://127.0.0.1:54321', SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('set SB_SECRET and SB_ANON (local stack only)'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', process.env.PGUSER || 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
async function call(method, path, body, tok, extra) {
  const h = Object.assign({ apikey: tok === SK ? SK : PK }, tok ? { Authorization: 'Bearer ' + tok } : {}, extra || {});
  if (body != null && !(body instanceof Uint8Array)) { h['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
  const r = await fetch(URL + path, { method, headers: h, body: body == null ? undefined : body });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = t; }
  return { s: r.status, j };
}
const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xd9]);
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}

(async () => {
  const N = Date.now() % 1e8, made = [], TAG = 'ctl' + N;
  const mk = async (n) => {
    const email = 'cl' + n + N + '@test.local';
    const u = await call('POST', '/auth/v1/admin/users', { email, password: 'Chl-pass-1', email_confirm: true, user_metadata: { name: ('Cl ' + n + N).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
    assert.strictEqual(u.s, 200, JSON.stringify(u.j)); made.push(u.j.id);
    const tok = (await call('POST', '/auth/v1/token?grant_type=password', { email, password: 'Chl-pass-1' })).j.access_token;
    return { id: u.j.id, tok };
  };
  try {
    const U = await mk('u'), F = await mk('f'), E = await mk('e');
    const [a, b] = U.id < F.id ? [U.id, F.id] : [F.id, U.id];
    sql("insert into public.friendships(user_a, user_b) values ('" + a + "', '" + b + "') on conflict do nothing");
    const grp = (await call('POST', '/rest/v1/rpc/sc_create_group', { p_title: 'Cl', p_members: [F.id] }, U.tok)).j;
    assert.ok(/^[0-9a-f-]{36}$/.test(grp), JSON.stringify(grp));
    const name = grp + '/' + U.id + '/' + N + '-p.jpg';
    assert.strictEqual((await call('POST', '/storage/v1/object/chat/' + name, JPG, U.tok, { 'Content-Type': 'image/jpeg' })).s, 200);
    assert.ok((await call('POST', '/rest/v1/messages', { chat_id: grp, kind: 'photo', media_path: name }, U.tok)).s < 300);
    // 20 тыс. чужих файлов прямо в таблицу (без триггеров лимита) + 500 в папке группы
    sql("set session_replication_role = replica; insert into storage.objects(bucket_id, name, metadata) select 'chat', gen_random_uuid() || '/' || gen_random_uuid() || '/" + TAG + "-' || i, '{\"size\": 1}' from generate_series(1, 20000) i; " +
      "insert into storage.objects(bucket_id, name, metadata) select 'chat', '" + grp + "/" + F.id + "/" + TAG + "-' || i, '{\"size\": 1}' from generate_series(1, 500) i; analyze storage.objects");
    const timed = async (who, prefix, v2) => {
      const ms = [];
      let r;
      for (let i = 0; i < 3; i++) { const t0 = Date.now(); r = await call('POST', '/storage/v1/object/list' + (v2 ? '-v2' : '') + '/chat', { prefix, limit: 1000 }, who.tok); ms.push(Date.now() - t0); }
      return { r, ms: ms.sort((x, y) => x - y)[1] };
    };
    await step('listing the chat bucket (non-member, member, any prefix): empty and quick', async () => {
      for (const [who, prefix] of [[E, ''], [E, grp + '/'], [F, ''], [F, grp + '/' + U.id + '/']]) {
        const x = await timed(who, prefix);
        assert.ok(x.r.s === 200 && Array.isArray(x.r.j) && x.r.j.length === 0, JSON.stringify(x.r).slice(0, 200));
        assert.ok(x.ms < 200, 'list took ' + x.ms + ' ms');
      }
      // list-v2 (новее Storage): тоже пусто и быстро
      for (const who of [E, F]) {
        const x = await timed(who, '', true);
        assert.ok(x.r.s === 200 && JSON.stringify(x.r.j).indexOf(TAG) < 0 && JSON.stringify(x.r.j).indexOf(N + '-p.jpg') < 0, JSON.stringify(x.r).slice(0, 200));
        assert.ok(x.ms < 200, 'list-v2 took ' + x.ms + ' ms');
      }
    });
    await step('a member still opens a file of the chat; a non-member does not', async () => {
      const f = await call('GET', '/storage/v1/object/authenticated/chat/' + name, null, F.tok);
      assert.strictEqual(f.s, 200, JSON.stringify(f.j).slice(0, 200));
      const e = await call('GET', '/storage/v1/object/authenticated/chat/' + name, null, E.tok);
      assert.ok(e.s >= 400, 'non-member got ' + e.s);
    });
    await step('the author deletes the own file; members list still visible over REST, not to others', async () => {
      const own = grp + '/' + F.id + '/' + TAG + '-1';
      const d = await call('DELETE', '/storage/v1/object/chat', { prefixes: [own] }, F.tok);
      assert.ok(d.s === 200 && Array.isArray(d.j) && d.j.length === 1, JSON.stringify(d.j).slice(0, 200));
      const m = (await call('GET', '/rest/v1/chat_members?select=user_id&chat_id=eq.' + grp, null, F.tok)).j;
      assert.strictEqual(m.length, 2, JSON.stringify(m));
      assert.deepStrictEqual((await call('GET', '/rest/v1/chat_members?select=user_id&chat_id=eq.' + grp, null, E.tok)).j, []);
    });
  } finally {
    sql("set session_replication_role = replica; delete from storage.objects where bucket_id = 'chat' and (name like '%/" + TAG + "-%' or (storage.foldername(name))[2] in ('" + made.join("','") + "'))");
    for (const id of made) await call('DELETE', '/auth/v1/admin/users/' + id, null, SK);
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
