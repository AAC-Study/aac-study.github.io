/* After log out (or a password change elsewhere) the old access token must get nothing: every table
   (select/insert/update/delete), every RPC, both Storage buckets, the push function and GraphQL refuse it.
   A second, live session of the same (admin) person and a live ordinary user can still do what the site does.
   Needs a LOCAL Supabase stack with supabase/schema.sql + social.sql applied (never a real project):
   SB_SECRET=<local secret key> SB_ANON=<local publishable key> [SB_URL=http://127.0.0.1:54321] node test/revoked.api.test.js */
'use strict';
const assert = require('assert');
const URL = process.env.SB_URL || 'http://127.0.0.1:54321', SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('set SB_SECRET and SB_ANON (local stack only)'); process.exit(2); }

async function call(method, path, body, tok, extra) {
  const h = Object.assign({ apikey: tok === SK ? SK : PK, 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}, extra || {});
  const r = await fetch(URL + path, { method, headers: h, body: body == null ? undefined : (Buffer.isBuffer(body) ? body : JSON.stringify(body)) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = t; }
  return { s: r.status, j };
}
let passed = 0, failed = 0;
const bad = [];
function check(name, ok, info) { if (ok) passed++; else { failed++; bad.push(name + ' → ' + JSON.stringify(info).slice(0, 200)); } }
const refused = (r) => r.s === 401 || r.s === 403;
// Storage отвечает 400 с statusCode внутри; список и массовое удаление — 200 с пустым массивом
const sRefused = (r) => r.s >= 400 || (r.s === 200 && Array.isArray(r.j) && r.j.length === 0);

(async () => {
  const N = Date.now() % 1e8, email = 'sweep' + N + '@test.local', pw = 'Sweep-pass-1';
  const u = await call('POST', '/auth/v1/admin/users', { email, password: pw, email_confirm: true, user_metadata: { name: ('Sweep ' + N).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
  assert.strictEqual(u.s, 200, JSON.stringify(u.j)); const uid = u.j.id; let vid = null;
  try {
    await call('PATCH', '/rest/v1/profiles?id=eq.' + uid, { role: 'admin' }, SK);   // и права админа должны пропасть
    const login = async () => (await call('POST', '/auth/v1/token?grant_type=password', { email, password: pw })).j.access_token;
    const old = await login(), live = await login();
    assert.ok(old && live, 'login');
    // данные, до которых старый токен попробует дотянуться
    assert.strictEqual((await call('POST', '/rest/v1/drafts', { key: 'sweep', data: { t: 1 } }, live)).s, 201);
    const sup = (await call('POST', '/rest/v1/rpc/sc_support_open', {}, live)).j;
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    const av = uid + '/sweep.png', cf = sup + '/' + uid + '/sweep.txt';
    assert.strictEqual((await call('POST', '/storage/v1/object/avatars/' + av, png, live, { 'Content-Type': 'image/png' })).s, 200, 'avatar upload');
    assert.strictEqual((await call('POST', '/storage/v1/object/chat/' + cf, Buffer.from('hi'), live, { 'Content-Type': 'text/plain' })).s, 200, 'chat upload');

    assert.strictEqual((await call('POST', '/auth/v1/logout?scope=local', null, old)).s, 204, 'logout');

    const api = (await call('GET', '/rest/v1/', null, SK)).j;
    const tables = Object.keys(api.paths).filter(p => p !== '/' && !p.startsWith('/rpc/'));
    const rpcs = Object.keys(api.paths).filter(p => p.startsWith('/rpc/'));
    for (const t of tables) {
      const col = Object.keys((api.definitions[t.slice(1)] || {}).properties || { id: 1 })[0];
      check('GET ' + t, refused(await call('GET', '/rest/v1' + t + '?limit=1', null, old)), t);
      check('POST ' + t, refused(await call('POST', '/rest/v1' + t, {}, old)), t);
      check('PATCH ' + t, refused(await call('PATCH', '/rest/v1' + t + '?' + col + '=not.is.null', {}, old)), t);
      check('DELETE ' + t, refused(await call('DELETE', '/rest/v1' + t + '?' + col + '=not.is.null', null, old)), t);
    }
    for (const p of rpcs) {
      const args = {}, prm = ((api.paths[p].post || {}).parameters || []).find(x => x.in === 'body');
      Object.keys((prm && prm.schema && prm.schema.properties) || {}).forEach(k => { args[k] = null; });
      const r = await call('POST', '/rest/v1' + p, args, old);
      check('RPC ' + p, refused(r), r);
    }
    check('GraphQL', refused(await call('POST', '/graphql/v1', { query: '{ __typename }' }, old)), 'graphql');
    check('push function', refused(await call('POST', '/functions/v1/push', { action: 'key' }, old)), 'push');
    // Storage: оба бакета, все операции
    for (const [b, f] of [['avatars', av], ['chat', cf]]) {
      const dir = f.split('/').slice(0, -1).join('/');
      const ops = [
        ['list', 'POST', '/storage/v1/object/list/' + b, { prefix: dir + '/' }],
        ['download', 'GET', '/storage/v1/object/authenticated/' + b + '/' + f],
        ['info', 'GET', '/storage/v1/object/info/authenticated/' + b + '/' + f],
        ['sign', 'POST', '/storage/v1/object/sign/' + b + '/' + f, { expiresIn: 60 }],
        ['upload', 'POST', '/storage/v1/object/' + b + '/' + dir + '/new.png', png, { 'Content-Type': 'image/png' }],
        ['overwrite', 'PUT', '/storage/v1/object/' + b + '/' + f, png, { 'Content-Type': 'image/png' }],
        // с настоящим типом картинки и заменой — как прошло у осмотра (круг 30, BG1); без них отказывала уже проверка типа
        ['upload sign', 'POST', '/storage/v1/object/upload/sign/' + b + '/' + dir + '/new2.png', null, { 'Content-Type': 'image/png', 'x-upsert': 'true' }],
        ['upload sign plain', 'POST', '/storage/v1/object/upload/sign/' + b + '/' + dir + '/new3.png', {}],
        ['copy', 'POST', '/storage/v1/object/copy', { bucketId: b, sourceKey: f, destinationKey: dir + '/copy.png' }],
        ['move', 'POST', '/storage/v1/object/move', { bucketId: b, sourceKey: f, destinationKey: dir + '/moved.png' }],
        ['delete', 'DELETE', '/storage/v1/object/' + b + '/' + f],
        ['bulk delete', 'DELETE', '/storage/v1/object/' + b, { prefixes: [f] }]
      ];
      for (const [n, m, p, body, h] of ops) {
        if (b === 'avatars' && (n === 'download' || n === 'info')) continue;   // бакет аватарок публичный: читать может любой
        const r = await call(m, p, body, old, h); check('storage ' + b + ' ' + n, sRefused(r), r);
      }
      const left = await call('POST', '/storage/v1/object/list/' + b, { prefix: dir + '/' }, SK);
      check('storage ' + b + ': files unchanged', Array.isArray(left.j) && left.j.map(x => x.name).join() === f.split('/').pop(), left.j);
    }
    // живой вход того же человека — работает (проверка не пустая)
    check('live: drafts', ((await call('GET', '/rest/v1/drafts?select=key', null, live)).j || []).length === 1, 'drafts');
    check('live: me_profile', (await call('POST', '/rest/v1/rpc/me_profile', {}, live)).s === 200, 'me_profile');
    check('live: admin_issues', (await call('POST', '/rest/v1/rpc/admin_issues', {}, live)).s === 200, 'admin_issues');
    check('live: avatar list', ((await call('POST', '/storage/v1/object/list/avatars', { prefix: uid + '/' }, live)).j || []).length === 1, 'avatars');
    check('live: chat file', (await call('GET', '/storage/v1/object/authenticated/chat/' + cf, null, live)).s === 200, 'chat');
    const g = await call('POST', '/rest/v1/rpc/report_issue_guest', { p: 'x' });   // не объект: отказ самой функции, ничего не пишется
    check('anon: not blocked by the session check', g.s !== 401 && /bad_report/.test(JSON.stringify(g.j)), g);
    // обычный человек (не админ), живой вход: всё, что делает сайт, по-прежнему можно
    const em2 = 'sweepb' + N + '@test.local';
    const v = await call('POST', '/auth/v1/admin/users', { email: em2, password: pw, email_confirm: true, user_metadata: { name: ('Sweep B ' + N).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
    vid = v.j.id;
    const y = (await call('POST', '/auth/v1/token?grant_type=password', { email: em2, password: pw })).j.access_token;
    const must = async (name, r, ok) => check('live user: ' + name, ok ? ok(r) : r.s >= 200 && r.s < 300, r);
    await must('report a problem (return=representation)', await call('POST', '/rest/v1/issues', { info: { type: 'user', text: 'sweep' } }, y, { Prefer: 'return=representation' }), r => r.s === 201 && r.j[0] && r.j[0].id);
    await must('read own issues', await call('GET', '/rest/v1/issues?select=id', null, y), r => r.s === 200 && r.j.length === 1);
    await must('profile', await call('POST', '/rest/v1/rpc/me_profile', {}, y));
    await must('edit profile', await call('PATCH', '/rest/v1/profiles?id=eq.' + vid, { prefs: { title: 'newbie' } }, y, { Prefer: 'return=minimal' }));
    await must('people list', await call('GET', '/rest/v1/profiles?select=id,name&order=created_at.asc', null, y), r => r.s === 200 && r.j.length >= 2);
    await must('drafts', await call('POST', '/rest/v1/drafts', { key: 'k', data: {} }, y));
    await must('progress read', await call('GET', '/rest/v1/progress?select=key', null, y));
    await call('POST', '/rest/v1/hw_items', { id: 'sweep-' + N }, SK);
    await must('homework done', await call('POST', '/rest/v1/hw_done?on_conflict=user_id,hw_id', { hw_id: 'sweep-' + N }, y, { Prefer: 'resolution=ignore-duplicates,return=minimal' }));
    await must('homework undo', await call('DELETE', '/rest/v1/hw_done?hw_id=eq.sweep-' + N, null, y));
    await call('DELETE', '/rest/v1/hw_items?id=eq.sweep-' + N, null, SK);
    const ys = (await call('POST', '/rest/v1/rpc/sc_support_open', {}, y)).j;
    await must('support chat message', await call('POST', '/rest/v1/messages', { chat_id: ys, body: 'sweep' }, y, { Prefer: 'return=minimal' }));
    await must('chats', await call('POST', '/rest/v1/rpc/sc_my_chats', {}, y), r => r.s === 200 && r.j.length === 1);
    await must('online mark', await call('POST', '/rest/v1/rpc/sc_seen', {}, y));
    await must('friend request', await call('POST', '/rest/v1/rpc/sc_friend_request', { p_to: uid }, y));
    await must('notifications', await call('GET', '/rest/v1/sc_notifications?select=id', null, live), r => r.s === 200 && r.j.length >= 1);
    await must('push key', await call('POST', '/functions/v1/push', { action: 'key' }, y));
    await must('admin resolves issue', await call('PATCH', '/rest/v1/issues?user_id=eq.' + vid, { resolved: true }, live, { Prefer: 'return=minimal' }));
    console.log(tables.length + ' tables, ' + rpcs.length + ' RPCs, 2 buckets');
    await call('DELETE', '/storage/v1/object/avatars', { prefixes: [av] }, SK);
    await call('DELETE', '/storage/v1/object/chat', { prefixes: [cf] }, SK);
  } finally {
    await call('DELETE', '/auth/v1/admin/users/' + uid, null, SK);
    if (vid) await call('DELETE', '/auth/v1/admin/users/' + vid, null, SK);
  }
  bad.forEach(b => console.log('  FAIL ' + b));
  console.log(passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.log('CRASH', e.message); process.exit(1); });
