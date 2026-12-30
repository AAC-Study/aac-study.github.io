/* Отказ загрузить файл называет настоящую причину (круг 26, K7): каждая причина — настоящей загрузкой в Storage.
   Старая база (голое «нарушает RLS») — в test/social.rest.test.js. Только ЛОКАЛЬНЫЙ стек:
   SB_SECRET=<local secret key> SB_ANON=<local publishable key> PGHOST=127.0.0.1 PGPORT=54322 PGUSER=postgres PGPASSWORD=... node test/upload-why.api.test.js */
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
  const N = Date.now() % 1e8, made = [];
  const mk = async (n) => {
    const email = 'up' + n + N + '@test.local';
    const u = await call('POST', '/auth/v1/admin/users', { email, password: 'Upl-pass-1', email_confirm: true, user_metadata: { name: ('Up ' + n + N).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
    assert.strictEqual(u.s, 200, JSON.stringify(u.j)); made.push(u.j.id);
    const tok = (await call('POST', '/auth/v1/token?grant_type=password', { email, password: 'Upl-pass-1' })).j.access_token;
    return { id: u.j.id, tok };
  };
  const U = await mk('u'), F = await mk('f'), G = await mk('g');
  const pair = (a, b) => (a < b ? [a, b] : [b, a]);
  const friends = (a, b) => sql("insert into public.friendships(user_a, user_b) values ('" + pair(a, b)[0] + "', '" + pair(a, b)[1] + "') on conflict do nothing");
  const up = (who, chat) => call('POST', '/storage/v1/object/chat/' + chat + '/' + who.id + '/' + Date.now() + '-t.jpg', JPG, who.tok, { 'Content-Type': 'image/jpeg' });
  const refused = async (who, chat, code) => {
    const r = await up(who, chat);
    assert.ok(r.s >= 400 && r.s < 500, 'status ' + r.s + ' ' + JSON.stringify(r.j));
    assert.ok(JSON.stringify(r.j).indexOf(code) >= 0, 'expected ' + code + ', got ' + JSON.stringify(r.j));
  };
  try {
    console.log('upload refusals name the real reason (new DB)');
    friends(U.id, F.id);
    const dm = (await call('POST', '/rest/v1/rpc/sc_open_direct', { p_other: F.id }, U.tok)).j;
    const grp = (await call('POST', '/rest/v1/rpc/sc_create_group', { p_title: 'Up', p_members: [F.id] }, U.tok)).j;
    assert.ok(dm && grp, 'chats made');
    await step('allowed upload works', async () => { const r = await up(F, grp); assert.strictEqual(r.s, 200, JSON.stringify(r.j)); });
    await step('not friends', async () => { sql("delete from public.friendships where '" + U.id + "' in (user_a, user_b)"); await refused(U, dm, 'sc_err_not_friends'); friends(U.id, F.id); });
    await step('block', async () => {
      sql("insert into public.user_marks(owner_id, target_id, blocked) values ('" + F.id + "', '" + U.id + "', true) on conflict (owner_id, target_id) do update set blocked = true");
      await refused(U, dm, 'sc_err_blocked');
      sql("update public.user_marks set blocked = false where owner_id = '" + F.id + "'");
    });
    await step('restricted', async () => {
      const r = await call('POST', '/rest/v1/rpc/sc_member_action', { p_chat: grp, p_user: F.id, p_action: 'restrict' }, U.tok); assert.ok(r.s < 300, JSON.stringify(r.j));
      await refused(F, grp, 'sc_err_restricted');
      await call('POST', '/rest/v1/rpc/sc_member_action', { p_chat: grp, p_user: F.id, p_action: 'unrestrict' }, U.tok);
    });
    await step('only admins write', async () => {
      await call('POST', '/rest/v1/rpc/sc_group_update', { p_chat: grp, p_patch: { only_admins: true } }, U.tok);
      await refused(F, grp, 'sc_err_only_admins');
      await call('POST', '/rest/v1/rpc/sc_group_update', { p_chat: grp, p_patch: { only_admins: false } }, U.tok);
    });
    await step('no rights (photos and files off)', async () => {
      await call('POST', '/rest/v1/rpc/sc_group_update', { p_chat: grp, p_patch: { p_photos: false, p_files: false } }, U.tok);
      await refused(F, grp, 'sc_err_no_rights');
      await call('POST', '/rest/v1/rpc/sc_group_update', { p_chat: grp, p_patch: { p_photos: true, p_files: true } }, U.tok);
    });
    await step('not a member', async () => { await refused(G, grp, 'sc_err_not_member'); });
    await step('limit (60 files an hour)', async () => {
      sql("insert into public.sc_quota(user_id, kind, n, win) values ('" + F.id + "', 'chat_up', 60, now()) on conflict (user_id, kind) do update set n = 60, win = now()");
      await refused(F, grp, 'sc_err_upload_rate');
      sql("delete from public.sc_quota where user_id = '" + F.id + "' and kind = 'chat_up'");
    });
    await step('no space (300 MB)', async () => {
      const name = grp + '/' + F.id + '/big-' + N;
      sql("set session_replication_role = replica; insert into storage.objects(bucket_id, name, metadata) values ('chat', '" + name + "', '{\"size\": 300000000}')");
      try { await refused(F, grp, 'sc_err_upload_full'); }
      finally { sql("set session_replication_role = replica; delete from storage.objects where bucket_id = 'chat' and name = '" + name + "'"); }
    });
    await step('banned', async () => {
      sql("update public.profiles set banned = true where id = '" + F.id + "'");
      try { await refused(F, grp, 'sc_err_banned'); } finally { sql("update public.profiles set banned = false where id = '" + F.id + "'"); }
    });
    await step('after all that the upload works again', async () => { const r = await up(F, grp); assert.strictEqual(r.s, 200, JSON.stringify(r.j)); });
  } finally {
    sql("set session_replication_role = replica; delete from storage.objects where bucket_id = 'chat' and (storage.foldername(name))[2] in ('" + made.join("','") + "')");
    for (const id of made) await call('DELETE', '/auth/v1/admin/users/' + id, null, SK);
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
