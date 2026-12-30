/* Подписанная ссылка на загрузку закрыта, и отправленный файл не подменить (круг 30, BG1).
   По upload/sign файл пишет сам Storage (service_role): 2 часа, с заменой, и после бана в группе и выхода.
   Только ЛОКАЛЬНЫЙ стек: SB_SECRET=<local secret key> SB_ANON=<local publishable key>
   [SB_JWT_SECRET=<local JWT secret> — проверить и уже выданную ссылку] node test/upload-sign.api.test.js */
'use strict';
const assert = require('assert');
const crypto = require('crypto');
const URL = process.env.SB_URL || 'http://127.0.0.1:54321', SK = process.env.SB_SECRET, PK = process.env.SB_ANON, JS = process.env.SB_JWT_SECRET;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('set SB_SECRET and SB_ANON (local stack only)'); process.exit(2); }
async function call(method, path, body, tok, extra) {
  const h = Object.assign({ apikey: tok === SK ? SK : PK }, tok ? { Authorization: 'Bearer ' + tok } : {}, extra || {});
  if (body != null && !Buffer.isBuffer(body)) { h['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
  const r = await fetch(URL + path, { method, headers: h, body: body == null ? undefined : body });
  const b = Buffer.from(await r.arrayBuffer()); let j; try { j = JSON.parse(b.toString()); } catch (e) { j = b.toString().slice(0, 200); }
  return { s: r.status, j, b };
}
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const PNG2 = Buffer.concat([PNG, Buffer.from('other')]);
const b64u = (x) => Buffer.from(x).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const mint = (payload) => {   // как Storage подписывает ссылку (HS256 тем же секретом)
  const h = b64u(JSON.stringify({ alg: 'HS256' })), p = b64u(JSON.stringify(payload));
  return h + '.' + p + '.' + crypto.createHmac('sha256', JS).update(h + '.' + p).digest('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
};
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}
const no = (r, what) => assert.ok(r.s >= 400 && !(r.j && r.j.url), what + ': ' + r.s + ' ' + JSON.stringify(r.j).slice(0, 160));

(async () => {
  const N = Date.now() % 1e8, made = [];
  const mk = async (n) => {
    const email = 'usg' + n + N + '@test.local';
    const u = await call('POST', '/auth/v1/admin/users', { email, password: 'Usg-pass-1', email_confirm: true, user_metadata: { name: ('Usg ' + n + N).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
    assert.strictEqual(u.s, 200, JSON.stringify(u.j)); made.push(u.j.id);
    const tok = (await call('POST', '/auth/v1/token?grant_type=password', { email, password: 'Usg-pass-1' })).j.access_token;
    return { id: u.j.id, tok };
  };
  const A = await mk('a'), B = await mk('b');
  const files = [], avs = [];
  try {
    await call('POST', '/rest/v1/friendships', { user_a: A.id < B.id ? A.id : B.id, user_b: A.id < B.id ? B.id : A.id }, SK);
    const grp = (await call('POST', '/rest/v1/rpc/sc_create_group', { p_title: 'Usg', p_members: [A.id] }, B.tok)).j;
    const dm = (await call('POST', '/rest/v1/rpc/sc_open_direct', { p_other: B.id }, A.tok)).j;
    assert.ok(grp && dm, 'chats');
    const sent = grp + '/' + A.id + '/v.png'; files.push(sent);
    const get = async () => (await call('GET', '/storage/v1/object/authenticated/chat/' + sent, null, A.tok)).b;

    await step('signed upload link: refused for both buckets, with and without image type + x-upsert', async () => {
      for (const [b, p] of [['chat', sent], ['chat', grp + '/' + A.id + '/w.png'], ['avatars', A.id + '/a.png']]) {
        no(await call('POST', '/storage/v1/object/upload/sign/' + b + '/' + p, null, A.tok, { 'Content-Type': 'image/png', 'x-upsert': 'true' }), 'sign ' + b + ' (BG headers)');
        no(await call('POST', '/storage/v1/object/upload/sign/' + b + '/' + p, {}, A.tok), 'sign ' + b + ' (plain)');
      }
    });
    await step('a link issued earlier (2 h) writes nothing', async () => {
      if (!JS) { console.log('       (SB_JWT_SECRET not set: skipped)'); return; }
      for (const [b, p] of [['chat', grp + '/' + A.id + '/old.png'], ['avatars', A.id + '/old.png']]) {
        if (b === 'chat') files.push(p); else avs.push(p);
        const tok = mint({ owner: A.id, url: b + '/' + p, upsert: true, scope: 'upload', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 7200 });
        const r = await call('PUT', '/storage/v1/object/upload/sign/' + b + '/' + p + '?token=' + tok, PNG, null, { 'Content-Type': 'image/png', 'x-upsert': 'true' });
        // отказ базы (sc_err_…), а не «плохая подпись»: ссылка сама по себе годная
        assert.ok(r.s >= 400 && /sc_err_/.test(JSON.stringify(r.j)), b + ' PUT by link → ' + r.s + ' ' + JSON.stringify(r.j).slice(0, 160));
        const l = await call('POST', '/storage/v1/object/list/' + b, { prefix: p.split('/').slice(0, -1).join('/') + '/' }, SK);
        assert.ok(!(l.j || []).some((x) => x.name === 'old.png'), b + ': file appeared');
      }
    });
    await step('the site way still works: upload, then a message with it, then download', async () => {
      const r = await call('POST', '/storage/v1/object/chat/' + sent, PNG, A.tok, { 'Content-Type': 'image/png' });
      assert.strictEqual(r.s, 200, JSON.stringify(r.j));
      const m = await call('POST', '/rest/v1/messages', { chat_id: grp, kind: 'photo', media_path: sent }, A.tok, { Prefer: 'return=minimal' });
      assert.strictEqual(m.s, 201, JSON.stringify(m.j));
      assert.ok((await get()).equals(PNG), 'download');
    });
    await step('a sent file: no replace, move or re-upload — by the sender or the service key', async () => {
      const tries = [
        ['upsert', 'POST', '/storage/v1/object/chat/' + sent, PNG2, A.tok, { 'Content-Type': 'image/png', 'x-upsert': 'true' }],
        ['update', 'PUT', '/storage/v1/object/chat/' + sent, PNG2, A.tok, { 'Content-Type': 'image/png' }],
        ['service upsert', 'POST', '/storage/v1/object/chat/' + sent, PNG2, SK, { 'Content-Type': 'image/png', 'x-upsert': 'true' }],
        ['move', 'POST', '/storage/v1/object/move', { bucketId: 'chat', sourceKey: sent, destinationKey: grp + '/' + A.id + '/moved.png' }, A.tok],
        ['service move', 'POST', '/storage/v1/object/move', { bucketId: 'chat', sourceKey: sent, destinationKey: grp + '/' + A.id + '/moved.png' }, SK]];
      for (const [n, m, p, body, tok, h] of tries) { const r = await call(m, p, body, tok, h); assert.ok(r.s >= 400, n + ' → ' + r.s + ' ' + JSON.stringify(r.j).slice(0, 120)); }
      assert.ok((await get()).equals(PNG), 'file changed');
      // своё можно удалить, но на то же имя потом ничего не положить: сообщение показывало бы другой файл
      assert.strictEqual((await call('DELETE', '/storage/v1/object/chat', { prefixes: [sent] }, A.tok)).s, 200);
      const r = await call('POST', '/storage/v1/object/chat/' + sent, PNG2, A.tok, { 'Content-Type': 'image/png' });
      assert.ok(r.s >= 400, 're-upload after delete → ' + r.s);
    });
    // Storage пишет файл сам (service_role) уже после проверки браузера: в этот момент — те же права
    const svc = (chat, name) => { const p = chat + '/' + A.id + '/' + name; files.push(p); return call('POST', '/storage/v1/object/chat/' + p, PNG, SK, { 'Content-Type': 'image/png' }); };
    await step('Storage own write: member — ok; banned from the group — refused', async () => {
      assert.strictEqual((await svc(grp, 'pre.png')).s, 200);
      const ban = await call('POST', '/rest/v1/rpc/sc_member_action', { p_chat: grp, p_user: A.id, p_action: 'ban' }, B.tok);
      assert.ok(ban.s < 300, 'ban ' + JSON.stringify(ban.j));
      const r = await svc(grp, 'late.png');
      assert.ok(r.s >= 400 && /sc_err_not_member/.test(JSON.stringify(r.j)), 'after group ban → ' + r.s + ' ' + JSON.stringify(r.j));
    });
    await step('Storage own write: direct chat after a block — refused; site ban — refused', async () => {
      assert.strictEqual((await svc(dm, 'pre.png')).s, 200);
      assert.ok((await call('POST', '/rest/v1/rpc/sc_block', { p_other: B.id, p_on: true }, A.tok)).s < 300, 'block');
      let r = await svc(dm, 'late.png');
      assert.ok(r.s >= 400 && /sc_err_(blocked|not_friends)/.test(JSON.stringify(r.j)), 'after block → ' + r.s + ' ' + JSON.stringify(r.j));
      await call('PATCH', '/rest/v1/profiles?id=eq.' + A.id, { banned: true }, SK);
      const sup = (await call('GET', '/rest/v1/chat_members?select=chat_id,chats!inner(kind)&chats.kind=eq.support&user_id=eq.' + A.id, null, SK)).j;
      if (sup && sup[0]) { r = await svc(sup[0].chat_id, 'late.png'); assert.ok(r.s >= 400 && /sc_err_banned/.test(JSON.stringify(r.j)), 'banned → ' + r.s + ' ' + JSON.stringify(r.j)); }
    });
  } finally {
    await call('DELETE', '/storage/v1/object/chat', { prefixes: files }, SK);
    if (avs.length) await call('DELETE', '/storage/v1/object/avatars', { prefixes: avs }, SK);
    for (const id of made) await call('DELETE', '/auth/v1/admin/users/' + id, null, SK);
  }
  console.log(passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.log('CRASH', e.message); process.exit(1); });
