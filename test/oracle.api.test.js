/* Чужое по отказу не узнать (круг 28, BC1): запись от чужого имени (черновик, отчёт, файл в чужую папку) получает
   один и тот же отказ RLS, что бы ни было у того человека — полно, бан, лимит, есть ли такой ключ.
   На каждый предел: ответ «до» и «после того, как у жертвы предел достигнут» должен совпасть. Только ЛОКАЛЬНЫЙ стек:
   SB_SECRET=<local secret key> SB_ANON=<local publishable key> [SB_ANON_JWT=<local anon JWT>] PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/oracle.api.test.js */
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
// ответ без того, что меняется само (время, id запроса)
const shape = (r) => JSON.stringify({ s: r.s, j: r.j && typeof r.j === 'object' ? { code: r.j.code, message: r.j.message, error: r.j.error, statusCode: r.j.statusCode } : r.j });

(async () => {
  const N = Date.now() % 1e8, made = [];
  const mk = async (n) => {
    const email = 'or' + n + N + '@test.local';
    const u = await call('POST', '/auth/v1/admin/users', { email, password: 'Orc-pass-1', email_confirm: true, user_metadata: { name: ('Or ' + n + N).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
    assert.strictEqual(u.s, 200, JSON.stringify(u.j)); made.push(u.j.id);
    const tok = (await call('POST', '/auth/v1/token?grant_type=password', { email, password: 'Orc-pass-1' })).j.access_token;
    return { id: u.j.id, tok };
  };
  const E = await mk('e'), V = await mk('v');
  const q = (s) => "'" + s + "'";
  // один и тот же запрос злоумышленника: состояние жертвы «обычное» → «предел» → ответ тот же, и это отказ RLS
  // кто пишет: вошедший E, и без входа — только apikey, и с анонимным JWT (если дан SB_ANON_JWT), круг 29 BE2
  const WHO = [['signed in', E.tok], ['apikey only', null]].concat(process.env.SB_ANON_JWT ? [['anon JWT', process.env.SB_ANON_JWT]] : []);
  const same = async (send, set, unset) => {
    for (const [who, tok] of WHO) {
      const a = await send(tok);
      set();
      let b; try { b = await send(tok); } finally { unset(); }
      assert.ok(a.s >= 400 && a.s < 500, who + ' refused: ' + shape(a));
      assert.ok(/row-level security|row level security|permission denied/i.test(JSON.stringify(a.j)), who + ' plain refusal: ' + shape(a));
      assert.strictEqual(shape(b), shape(a), who);
    }
  };
  try {
    console.log('writes in another person\'s name tell nothing about that person');
    const draft = (key) => (tok) => call('POST', '/rest/v1/drafts', { user_id: V.id, key, data: { t: 'x' } }, tok, { Prefer: 'return=minimal' });
    const upsert = (key) => (tok) => call('POST', '/rest/v1/drafts?on_conflict=user_id,key', { user_id: V.id, key, data: { t: 'x' } }, tok,
      { Prefer: 'resolution=merge-duplicates,return=minimal' });
    await step('draft: victim has 3000 drafts', () => same(draft('o1'),
      () => sql("insert into public.drafts(user_id, key, data) select " + q(V.id) + ", 'f' || g, '{}' from generate_series(1, 3000) g"),
      () => sql("delete from public.drafts where user_id = " + q(V.id))));
    await step('draft: victim has ~15 MB of drafts', () => same(draft('o2'),
      () => sql("set session_replication_role = replica; insert into public.drafts(user_id, key, data) select " + q(V.id) + ", 'b' || g, jsonb_build_object('t', repeat('x', 390000)) from generate_series(1, 39) g"),
      () => sql("delete from public.drafts where user_id = " + q(V.id))));
    await step('draft: victim has this key (insert and upsert)', async () => {
      await same(draft('o3'), () => sql("insert into public.drafts(user_id, key, data) values (" + q(V.id) + ", 'o3', '{}')"), () => sql("delete from public.drafts where user_id = " + q(V.id)));
      await same(upsert('o3'), () => sql("insert into public.drafts(user_id, key, data) values (" + q(V.id) + ", 'o3', '{}')"), () => sql("delete from public.drafts where user_id = " + q(V.id)));
    });
    await step('draft: victim\'s 50 MB space is full', () => same(draft('o4'),
      () => sql("insert into public.sc_quota(user_id, kind, n, win) values (" + q(V.id) + ", 'store', 50000000, now()) on conflict (user_id, kind) do update set n = 50000000"),
      () => sql("update public.sc_quota set n = 0 where user_id = " + q(V.id) + " and kind = 'store'")));
    const issue = (tok) => call('POST', '/rest/v1/issues', { user_id: V.id, info: { type: 'user', text: 'x' } }, tok, { Prefer: 'return=minimal' });
    await step('issue: victim sent 10 this hour', () => same(issue,
      () => sql("insert into public.issues(user_id, info) select " + q(V.id) + ", '{\"type\":\"user\",\"text\":\"v\"}' from generate_series(1, 10)"),
      () => sql("delete from public.issues where user_id = " + q(V.id))));
    await step('issue: victim sent ~30 MB', () => same(issue,
      () => sql("set session_replication_role = replica; insert into public.issues(user_id, info) select " + q(V.id) + ", jsonb_build_object('type', 'auto', 't', repeat('x', 4000000)) from generate_series(1, 8)"),
      () => sql("delete from public.issues where user_id = " + q(V.id))));
    const avatar = (tok) => call('POST', '/storage/v1/object/avatars/' + V.id + '/o-' + Date.now() + '.jpg', JPG, tok, { 'Content-Type': 'image/jpeg' });
    const ban = () => sql("update public.profiles set banned = true where id = " + q(V.id)), unban = () => sql("update public.profiles set banned = false where id = " + q(V.id));
    await step('avatar into victim\'s folder: banned', () => same(avatar, ban, unban));
    await step('avatar into victim\'s folder: 20 uploads this hour', () => same(avatar,
      () => sql("insert into public.sc_quota(user_id, kind, n, win) values (" + q(V.id) + ", 'avatar_up', 20, now()) on conflict (user_id, kind) do update set n = 20, win = now()"),
      () => sql("delete from public.sc_quota where user_id = " + q(V.id) + " and kind = 'avatar_up'")));
    await step('avatar into victim\'s folder: 5 stored', () => same(avatar,
      () => sql("set session_replication_role = replica; insert into storage.objects(bucket_id, name) select 'avatars', " + q(V.id) + " || '/s' || g || '.jpg' from generate_series(1, 5) g"),
      () => sql("set session_replication_role = replica; delete from storage.objects where bucket_id = 'avatars' and name like " + q(V.id + '/s%'))));
    sql("insert into public.friendships(user_a, user_b) values (least(" + q(E.id) + "::uuid, " + q(V.id) + "::uuid), greatest(" + q(E.id) + "::uuid, " + q(V.id) + "::uuid)) on conflict do nothing");
    const grp = (await call('POST', '/rest/v1/rpc/sc_create_group', { p_title: 'Or ' + N, p_members: [V.id] }, E.tok)).j;
    assert.ok(typeof grp === 'string', 'group: ' + JSON.stringify(grp));
    const file = (tok) => call('POST', '/storage/v1/object/chat/' + grp + '/' + V.id + '/o-' + Date.now() + '.jpg', JPG, tok, { 'Content-Type': 'image/jpeg' });
    await step('chat file in victim\'s folder: banned', () => same(file, ban, unban));
    await step('chat file in victim\'s folder: 60 uploads this hour', () => same(file,
      () => sql("insert into public.sc_quota(user_id, kind, n, win) values (" + q(V.id) + ", 'chat_up', 60, now()) on conflict (user_id, kind) do update set n = 60, win = now()"),
      () => sql("delete from public.sc_quota where user_id = " + q(V.id) + " and kind = 'chat_up'")));
    await step('chat file in victim\'s folder: 300 MB used', () => same(file,
      () => sql("set session_replication_role = replica; insert into storage.objects(bucket_id, name, metadata) values ('chat', " + q(grp + '/' + V.id + '/big') + ", '{\"size\": 300000000}')"),
      () => sql("set session_replication_role = replica; delete from storage.objects where bucket_id = 'chat' and name = " + q(grp + '/' + V.id + '/big'))));
    // BN2: «путь занят сообщением» не раньше «чужая папка»: по ответу не узнать, есть ли в чужом чате сообщение с этим путём
    const used = grp + '/' + V.id + '/used-' + N + '.jpg';
    await step('chat file into victim\'s folder on a path a victim\'s message uses (BN2)', () => same(
      (tok) => call('POST', '/storage/v1/object/chat/' + used, JPG, tok, { 'Content-Type': 'image/jpeg' }),
      () => sql("insert into public.messages(chat_id, sender_id, kind, media_path) values (" + q(grp) + ", " + q(V.id) + ", 'photo', " + q(used) + ")"),
      () => sql("delete from public.messages where media_path = " + q(used))));
    // BN3: не участник получает одно и то же от каждой функции чата — что для настоящей чужой группы, что для случайного id
    await step('every chat function: a real foreign group and a random id answer the same (BN3)', async () => {
      const X = await mk('x');
      const msg = Number(sql("insert into public.messages(chat_id, sender_id, body) values (" + q(grp) + ", " + q(V.id) + ", 'hi') returning id").split('\n')[0]);
      const rndChat = '00000000-0000-4000-8000-' + String(N).padStart(12, '0'), rndMsg = msg + 1000000;
      const api = (await call('GET', '/rest/v1/', null, SK)).j;
      const val = { p_users: [V.id], p_user: V.id, p_action: 'kick', p_until: null, p_rights: {}, p_patch: { only_admins: true }, p_on: true, p_emoji: '👍', p_members: [V.id] };
      const fns = Object.keys(api.paths).filter((p) => p.startsWith('/rpc/')).map((p) => {
        const prm = ((api.paths[p].post || {}).parameters || []).find((x) => x.in === 'body');
        return [p, Object.keys((prm && prm.schema && prm.schema.properties) || {})];
      }).filter(([, ks]) => ks.includes('p_chat') || ks.includes('p_msg'));
      assert.ok(fns.length >= 12, 'chat functions found: ' + fns.length);
      const diff = [];
      for (const [p, ks] of fns) {
        const args = (chat, m) => { const a = {}; ks.forEach((k) => { a[k] = k === 'p_chat' ? chat : k === 'p_msg' ? m : val[k] !== undefined ? val[k] : 'x'; }); return a; };
        for (let i = 0; i < 3; i++) {   // и после нескольких раз подряд (лимит частоты — тоже после «не участник»)
          sql("delete from public.sc_rate where user_id = " + q(X.id));
          const a = await call('POST', '/rest/v1' + p, args(grp, msg), X.tok), b = await call('POST', '/rest/v1' + p, args(rndChat, rndMsg), X.tok);
          if (shape(a) !== shape(b)) { diff.push(p + ': ' + shape(a) + ' vs ' + shape(b)); break; }
        }
      }
      for (const kind of ['system', 'text']) {
        const a = await call('POST', '/rest/v1/messages', { chat_id: grp, kind, body: 'x' }, X.tok), b = await call('POST', '/rest/v1/messages', { chat_id: rndChat, kind, body: 'x' }, X.tok);
        if (shape(a) !== shape(b)) diff.push('messages ' + kind + ': ' + shape(a) + ' vs ' + shape(b));
      }
      // лимит частоты не раньше «не участник»: 25 правок подряд в чужую группу
      sql("delete from public.sc_rate where user_id = " + q(X.id));
      let last; for (let i = 0; i < 25; i++) last = await call('POST', '/rest/v1/rpc/sc_group_update', { p_chat: grp, p_patch: { only_admins: true } }, X.tok);
      if (!/sc_err_not_member/.test(JSON.stringify(last.j))) diff.push('sc_group_update x25: ' + shape(last));
      assert.deepStrictEqual(diff, []);
    });
    // BN1 через настоящий Storage: файл видят, пока на него указывает живое сообщение; автор — всегда; админ чата удаляет чужой
    await step('chat file read only via a live message; author always; owner deletes a deleted message\'s file (BN1)', async () => {
      const pth = grp + '/' + V.id + '/bn1-' + N + '.jpg';
      const get = (tok) => call('GET', '/storage/v1/object/authenticated/chat/' + pth, null, tok).then((r) => r.s);
      assert.strictEqual((await call('POST', '/storage/v1/object/chat/' + pth, JPG, V.tok, { 'Content-Type': 'image/jpeg' })).s, 200);
      assert.notStrictEqual(await get(E.tok), 200, 'not sent yet: other member cannot read');
      assert.strictEqual(await get(V.tok), 200, 'author reads (composer preview, retry)');
      const m = (await call('POST', '/rest/v1/messages?select=id', { chat_id: grp, kind: 'photo', media_path: pth }, V.tok, { Prefer: 'return=representation' })).j;
      assert.ok(Array.isArray(m) && m[0], JSON.stringify(m));
      assert.strictEqual(await get(E.tok), 200, 'sent: member reads');
      sql("update public.messages set expires_at = now() - interval '1 second' where id = " + m[0].id);
      assert.notStrictEqual(await get(E.tok), 200, 'expired: member cannot read');
      sql("update public.messages set expires_at = null where id = " + m[0].id);
      assert.strictEqual((await call('POST', '/rest/v1/rpc/sc_delete_message', { p_msg: m[0].id }, E.tok)).s, 204);
      assert.notStrictEqual(await get(E.tok), 200, 'deleted message: member cannot read');
      const d = await call('DELETE', '/storage/v1/object/chat', { prefixes: [pth] }, E.tok);
      assert.ok(d.s === 200 && Array.isArray(d.j) && d.j.length === 1, 'owner removes it: ' + JSON.stringify(d.j));
      assert.strictEqual(sql("select count(*) from storage.objects where bucket_id = 'chat' and name = " + q(pth)), '0');
    });
    // BR2: выгнанный не стирает через Storage файл своего живого сообщения; свой файл без сообщения — стирает
    await step('kicked member cannot delete the file of his live message; his file with no message he can (BR2)', async () => {
      const live = grp + '/' + V.id + '/br2-' + N + '.jpg', lone = grp + '/' + V.id + '/br2l-' + N + '.jpg';
      for (const pth of [live, lone]) assert.strictEqual((await call('POST', '/storage/v1/object/chat/' + pth, JPG, V.tok, { 'Content-Type': 'image/jpeg' })).s, 200);
      const m = (await call('POST', '/rest/v1/messages?select=id', { chat_id: grp, kind: 'photo', media_path: live }, V.tok, { Prefer: 'return=representation' })).j;
      assert.ok(Array.isArray(m) && m[0], JSON.stringify(m));
      sql("delete from public.sc_rate");
      assert.strictEqual((await call('POST', '/rest/v1/rpc/sc_member_action', { p_chat: grp, p_user: V.id, p_action: 'kick', p_until: null, p_rights: {} }, E.tok)).s, 200);
      const d = await call('DELETE', '/storage/v1/object/chat', { prefixes: [live, lone] }, V.tok);
      assert.deepStrictEqual((Array.isArray(d.j) ? d.j : []).map((x) => x.name), [lone], 'only the file with no message: ' + JSON.stringify(d.j));
      assert.strictEqual(sql("select count(*) from storage.objects where bucket_id = 'chat' and name = " + q(live)), '1', 'evidence stays');
    });
    // BS1: путь файла одноразовый навсегда; честная отправка и повтор с тем же client_id — как раньше (AV1)
    await step('a chat file path is single-use forever; the same message retried still works (BS1)', async () => {
      sql("delete from public.sc_rate"); sql("delete from public.sc_quota where user_id = " + q(E.id));
      const pth = grp + '/' + E.id + '/bs1-' + N + '.jpg', up = () => call('POST', '/storage/v1/object/chat/' + pth, JPG, E.tok, { 'Content-Type': 'image/jpeg' });
      assert.strictEqual((await up()).s, 200);
      const cid = '11111111-2222-4333-8444-' + String(N).padStart(12, '0');
      const send = (c) => call('POST', '/rest/v1/messages?select=id', Object.assign({ chat_id: grp, kind: 'photo', media_path: pth }, c ? { client_id: c } : {}), E.tok, { Prefer: 'return=representation' });
      const m = await send(cid); assert.ok(m.s === 201 && m.j[0], JSON.stringify(m.j));
      const again = await send(cid);
      assert.strictEqual(again.j && again.j.code, '23505', 'retry of the same message: «already saved» as before: ' + JSON.stringify(again.j));
      const other = await send('11111111-2222-4333-8444-' + String(N + 1).padStart(12, '0'));
      assert.ok(other.s >= 400 && /sc_err_generic/.test(JSON.stringify(other.j)), 'a second message with the same path is refused: ' + JSON.stringify(other.j));
      assert.strictEqual((await call('POST', '/rest/v1/rpc/sc_delete_message', { p_msg: m.j[0].id }, E.tok)).s, 204);
      const d = await call('DELETE', '/storage/v1/object/chat', { prefixes: [pth] }, E.tok);
      assert.strictEqual(Array.isArray(d.j) && d.j.length, 1, 'file removed after the message');
      const re = await up();
      assert.ok(re.s >= 400, 'the same path cannot be uploaded again: ' + JSON.stringify(re.j));
      assert.strictEqual(sql("select count(*) from storage.objects where bucket_id = 'chat' and name = " + q(pth)), '0');
    });
    // BT1: имя файла длиннее 1024 байт не принимается (иначе уборка вставала на 413)
    await step('chat and avatar names over 1024 bytes are refused (BT1)', async () => {
      sql("delete from public.sc_quota where user_id = " + q(E.id));
      const seg = (n) => ('n'.repeat(200) + '/').repeat(n) + 'x.jpg', long = seg(5);   // с папками: > 1024 байт (часть пути — до 255, как у диска)
      const a = await call('POST', '/storage/v1/object/chat/' + grp + '/' + E.id + '/' + long, JPG, E.tok, { 'Content-Type': 'image/jpeg' });
      const b = await call('POST', '/storage/v1/object/avatars/' + E.id + '/' + long, JPG, E.tok, { 'Content-Type': 'image/jpeg' });
      assert.ok(a.s >= 400 && b.s >= 400 && /sc_err_generic/.test(JSON.stringify([a.j, b.j])), 'refused by our check: ' + JSON.stringify([a.s, a.j, b.s, b.j]));
      const ok = await call('POST', '/storage/v1/object/chat/' + grp + '/' + E.id + '/' + seg(4), JPG, E.tok, { 'Content-Type': 'image/jpeg' });
      assert.strictEqual(ok.s, 200, 'under the limit still fine: ' + JSON.stringify(ok.j));
    });
    // BS2: файлы чатов, где человек больше не участник, в его 300 МБ не считаются
    await step('files in chats he left do not count in his 300 MB (BS2)', async () => {
      const X = await mk('bs2');
      sql("insert into public.friendships(user_a, user_b) values (least(" + q(E.id) + "::uuid, " + q(X.id) + "::uuid), greatest(" + q(E.id) + "::uuid, " + q(X.id) + "::uuid)) on conflict do nothing");
      sql("delete from public.sc_rate");
      const g1 = (await call('POST', '/rest/v1/rpc/sc_create_group', { p_title: 'Bs2a ' + N, p_members: [E.id] }, X.tok)).j;
      const g2 = (await call('POST', '/rest/v1/rpc/sc_create_group', { p_title: 'Bs2b ' + N, p_members: [E.id] }, X.tok)).j;
      sql("set session_replication_role = replica; insert into storage.objects(bucket_id, name, metadata) values ('chat', " + q(g1 + '/' + X.id + '/big') + ", '{\"size\": 300000000}')");
      const try2 = () => call('POST', '/storage/v1/object/chat/' + g2 + '/' + X.id + '/s-' + Date.now() + '.jpg', JPG, X.tok, { 'Content-Type': 'image/jpeg' });
      const full = await try2();
      assert.ok(/sc_err_upload_full/.test(JSON.stringify(full.j)), 'member of g1: full: ' + JSON.stringify(full.j));
      sql("delete from public.chat_members where chat_id = " + q(g1) + " and user_id = " + q(X.id));
      const after = await try2();
      assert.strictEqual(after.s, 200, 'left g1: its file no longer counts: ' + JSON.stringify(after.j));
      assert.strictEqual(sql("select count(*) from storage.objects where name = " + q(g1 + '/' + X.id + '/big')), '1', 'kept as evidence');
    });
    await step('own upload through Storage is still counted (Storage writes the file without the user: BE2 skip must not hit it)', async () => {
      const r = await call('POST', '/storage/v1/object/avatars/' + E.id + '/own.jpg', JPG, E.tok, { 'Content-Type': 'image/jpeg' });
      assert.strictEqual(r.s, 200, JSON.stringify(r.j));
      assert.strictEqual(sql("select n from public.sc_quota where user_id = " + q(E.id) + " and kind = 'avatar_up'"), '1');
    });
    await step('own writes still get their reasons (not hidden)', async () => {
      sql("insert into public.sc_quota(user_id, kind, n, win) values (" + q(E.id) + ", 'chat_up', 60, now()) on conflict (user_id, kind) do update set n = 60, win = now()");
      const r = await call('POST', '/storage/v1/object/chat/' + grp + '/' + E.id + '/o.jpg', JPG, E.tok, { 'Content-Type': 'image/jpeg' });
      sql("delete from public.sc_quota where user_id = " + q(E.id) + " and kind = 'chat_up'");
      assert.ok(JSON.stringify(r.j).indexOf('sc_err_upload_rate') >= 0, JSON.stringify(r.j));
      sql("insert into public.drafts(user_id, key, data) select " + q(E.id) + ", 'f' || g, '{}' from generate_series(1, 3000) g");
      const d = await call('POST', '/rest/v1/drafts', { key: 'own', data: {} }, E.tok, { Prefer: 'return=minimal' });
      sql("delete from public.drafts where user_id = " + q(E.id));
      assert.ok(JSON.stringify(d.j).indexOf('too_many_drafts') >= 0, JSON.stringify(d.j));
    });
  } finally {
    sql("set session_replication_role = replica; delete from storage.objects where (bucket_id = 'chat' and (storage.foldername(name))[2] in ('" + made.join("','") + "')) or (bucket_id = 'avatars' and (storage.foldername(name))[1] in ('" + made.join("','") + "'))");
    sql("delete from public.issues where user_id in ('" + made.join("','") + "')");
    for (const id of made) await call('DELETE', '/auth/v1/admin/users/' + id, null, SK);
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
