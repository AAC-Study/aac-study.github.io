/* Странные данные в каждую кнопку (круг 26, K4): каждый RPC и каждый столбец, который сайт пишет, получает сотни
   странных значений. Ни одного ответа 500 (сырая ошибка базы), а после — страницы и ночные задачи работают.
   Только ЛОКАЛЬНЫЙ стек со schema.sql + social.sql (никогда не настоящий проект):
   SB_SECRET=<local secret key> SB_ANON=<local publishable key> node test/fuzz.api.test.js */
'use strict';
const assert = require('assert');
const URL = process.env.SB_URL || 'http://127.0.0.1:54321', SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('set SB_SECRET and SB_ANON (local stack only)'); process.exit(2); }

async function call(method, path, body, tok, extra) {
  const h = Object.assign({ apikey: tok === SK ? SK : PK, 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}, extra || {});
  const r = await fetch(URL + path, { method, headers: h, body: body == null ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = t; }
  return { s: r.status, j };
}
const deep = (n) => { let x = 1; for (let i = 0; i < n; i++) x = [x]; return x; };
const ODD = [null, '', ' ', 'x', 'null', 'undefined', -1, 0, 1.5, -0.5, 1e300, -1e300, 2147483648, '9223372036854775808', true, false,
  [], [null], ['x'], {}, { a: { b: [1] } }, 'a'.repeat(100000), 'x\u0000y', '\u0000', '0000-00-00', '10000-01-01', 'infinity', '-infinity', 'NaN',
  '00000000-0000-0000-0000-000000000000', 'ffffffff-ffff-ffff-ffff-ffffffffffff', "'; drop table x; --", '<img src=x onerror=alert(1)>', '{"', '[1,2',
  '😀'.repeat(2000), '\u202Eabc', 'ש'.repeat(70), deep(300), Array.from({ length: 3000 }, (_, i) => i), { p_text: true, x: [{}] }, '1 day', '-1 year', '1e9 years'];
// свои данные портят только своё: этих не трогаем (выход из группы и т. п. — нормально; здесь — то, что ломает сам прогон)
const SKIP = new Set(['api_pre_request']);
const bad = [], seen = {}, rawSeen = {}; let calls = 0;
// K4 (круг 32): нигде нет сырого кода базы классов 22/23 и строки данных («Failing row contains»).
// Кроме: PostgREST сам приводит тип параметра/столбца до нашего кода (uuid «x», число вне int) — там только эхо ввода;
// 23505 на client_id сообщения — смысл «уже сохранено», сайт на него опирается (AV1)
const PRE = /^(expected JSON array|invalid input syntax for type|value "[^"]*" is out of range for type|invalid input value for enum|unsupported Unicode escape sequence|date\/time field value out of range|invalid input syntax for type json|malformed array literal|array value must start)/;
function rawK4(where, r) {
  const t = JSON.stringify(r.j || '');
  if (/Failing row contains/i.test(t)) return true;
  const code = r.j && typeof r.j === 'object' ? String(r.j.code || '') : '';
  if (!/^2[23]/.test(code)) return false;
  if (code === '23505' && /messages_client_id/.test(t)) return false;
  if (code === '22P05') return false;   // \u0000 в JSON: PostgreSQL отклоняет тело на входе, до функции
  if (/^22/.test(code) && PRE.test(String(r.j.message || '')) && !/^JSONB /.test(where)) return false;
  return true;
}
function note(where, r) {
  calls++; seen[r.s] = (seen[r.s] || 0) + 1;
  if (r.s >= 500) bad.push(where + ' → ' + r.s + ' ' + JSON.stringify(r.j).slice(0, 160));
  else if (rawK4(where, r)) { const k = (r.j.code || 'row') + ' ' + String(r.j.message || '').slice(0, 60); if (!rawSeen[k]) bad.push(where + ' → raw ' + r.s + ' ' + JSON.stringify(r.j).slice(0, 160)); rawSeen[k] = (rawSeen[k] || 0) + 1; }
}

(async () => {
  const N = Date.now() % 1e8, mk = async (n) => {
    const u = await call('POST', '/auth/v1/admin/users', { email: 'fz' + n + N + '@test.local', password: 'Fuzz-pass-1', email_confirm: true, user_metadata: { name: ('Fz ' + n + N).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
    assert.strictEqual(u.s, 200, JSON.stringify(u.j));
    const tok = (await call('POST', '/auth/v1/token?grant_type=password', { email: 'fz' + n + N + '@test.local', password: 'Fuzz-pass-1' })).j.access_token;
    return { id: u.j.id, tok };
  };
  const U = await mk('u'), F = await mk('f');
  try {
    await call('POST', '/rest/v1/friendships', { user_a: U.id < F.id ? U.id : F.id, user_b: U.id < F.id ? F.id : U.id }, SK);
    const dm = (await call('POST', '/rest/v1/rpc/sc_open_direct', { p_other: F.id }, U.tok)).j;
    const grp = (await call('POST', '/rest/v1/rpc/sc_create_group', { p_title: 'Fuzz', p_members: [F.id] }, U.tok)).j;
    const msg = (await call('POST', '/rest/v1/messages?select=id', { chat_id: grp, body: 'hi' }, U.tok, { Prefer: 'return=representation' })).j[0].id;
    const good = { uuid: F.id, text: 'x', int64: msg, int32: 1, boolean: true, jsonb: {}, real: 1, interval: '1 hour', 'uuid[]': [F.id], 'text[]': ['x'] };
    const goodFor = (name, k, fmt) => (k === 'p_chat' ? grp : k === 'p_msg' ? msg : good[fmt] !== undefined ? good[fmt] : 'x');

    const api = (await call('GET', '/rest/v1/', null, SK)).j;
    const rpcs = Object.keys(api.paths).filter((p) => p.startsWith('/rpc/') && !SKIP.has(p.slice(5)));
    for (const p of rpcs) {
      const prm = ((api.paths[p].post || {}).parameters || []).find((x) => x.in === 'body');
      const props = (prm && prm.schema && prm.schema.properties) || {};
      const keys = Object.keys(props);
      if (!keys.length) { note('RPC ' + p, await call('POST', '/rest/v1' + p, {}, U.tok)); continue; }
      for (const k of keys) for (const v of ODD) {
        const args = {}; keys.forEach((x) => { args[x] = goodFor(p, x, props[x].format || props[x].type); }); args[k] = v;
        note('RPC ' + p + ' ' + k + '=' + JSON.stringify(v).slice(0, 40), await call('POST', '/rest/v1' + p, args, U.tok));
      }
      // и совсем не объект / лишние ключи
      for (const body of ['[]', '"x"', '1', 'null', '{"zz":1}', '{bad json']) note('RPC ' + p + ' body ' + body, await call('POST', '/rest/v1' + p, body, U.tok));
    }
    // странные формы jsonb в каждый jsonb-параметр: ключи, которые функции читают, со странными значениями.
    // Отказ — только своим кодом (sc_err_…/raise), не сырой ошибкой базы (круг 27, BB7). Лимит частоты сбрасываем — он не про это
    const JKEYS = ['title', 'about', 'bg', 'autodel_scope', 'slow_sec', 'autodel_sec', 'banned_words', 'only_admins', 'p_text', 'p_photos', 'p_files',
      'p_stickers', 'p_links', 'p_reactions', 'p_add', 'p_pin', 'p_info', 'info', 'delete', 'ban', 'add', 'pin', 'promote', 'name', 'invite',
      'type', 'text', 'images', 'email', 'hwRemind', 'nickStyle', 'msgStyle', 'zz'];
    const JODD = [null, '', 'x', -1, 0, 1.5, 1e300, '9223372036854775808', true, false, [], [null], ['x', 1], {}, { a: [1] }, 'a'.repeat(5000), 'x\u0000y', '\u202Eabc', deep(50), 'infinity'];
    // 22P05: \u0000 в JSON отклоняет сам PostgreSQL на входе, до функции — ничего не записано
    const rawErr = (r) => r.s >= 400 && r.s < 500 && r.j && typeof r.j === 'object' && r.j.code && !/^(P0001|42501|PT\d+|PGRST\d+|42883|22P05)$/.test(String(r.j.code));
    let jn = 0;
    for (const p of rpcs) {
      const props = ((((api.paths[p].post || {}).parameters || []).find((x) => x.in === 'body') || {}).schema || {}).properties || {};
      for (const k of Object.keys(props).filter((x) => (props[x].format || props[x].type) === 'jsonb')) for (const jk of JKEYS) for (const v of JODD) {
        if (jn++ % 15 === 0) await call('DELETE', '/rest/v1/sc_rate?user_id=eq.' + U.id, null, SK);
        const args = {}; Object.keys(props).forEach((x) => { args[x] = goodFor(p, x, props[x].format || props[x].type); }); args[k] = { [jk]: v };
        const r = await call('POST', '/rest/v1' + p, args, U.tok), w = 'JSONB ' + p + ' ' + k + '.' + jk + '=' + JSON.stringify(v).slice(0, 30);
        note(w, r); if (rawErr(r)) bad.push(w + ' → raw ' + r.s + ' ' + JSON.stringify(r.j).slice(0, 140));
      }
    }
    // числа, которые JSON.stringify не напишет: 5.0, 1e3, -0, 1e400 — текстом тела, в каждый ключ каждого jsonb-параметра (круг 30, BH4)
    const JRAW = ['5.0', '3600.0', '1e3', '1.0E2', '-0', '0.0', '1e400', '-1e-400', '"5"', '"5.0"'];
    for (const p of rpcs) {
      const props = ((((api.paths[p].post || {}).parameters || []).find((x) => x.in === 'body') || {}).schema || {}).properties || {};
      for (const k of Object.keys(props).filter((x) => (props[x].format || props[x].type) === 'jsonb')) for (const jk of JKEYS) for (const v of JRAW) {
        if (jn++ % 15 === 0) await call('DELETE', '/rest/v1/sc_rate?user_id=eq.' + U.id, null, SK);
        const args = {}; Object.keys(props).forEach((x) => { args[x] = goodFor(p, x, props[x].format || props[x].type); }); args[k] = '__RAW__';
        const body = JSON.stringify(args).replace('"__RAW__"', '{"' + jk + '":' + v + '}');
        const r = await call('POST', '/rest/v1' + p, body, U.tok), w = 'JSONB ' + p + ' ' + k + '.' + jk + '=' + v;
        note(w, r); if (rawErr(r)) bad.push(w + ' → raw ' + r.s + ' ' + JSON.stringify(r.j).slice(0, 140));
      }
    }
    // столбцы, которые сайт пишет сам
    const writes = [
      ['POST', '/rest/v1/messages', (v) => ({ chat_id: grp, body: v })], ['POST', '/rest/v1/messages', (v) => ({ chat_id: v, body: 'x' })],
      ['POST', '/rest/v1/messages', (v) => ({ chat_id: grp, kind: v, body: 'x' })], ['POST', '/rest/v1/messages', (v) => ({ chat_id: grp, body: 'x', reply_to: v })],
      ['POST', '/rest/v1/messages', (v) => ({ chat_id: grp, kind: 'file', media_path: v, file_name: v, file_size: v })],
      ['POST', '/rest/v1/messages', (v) => ({ chat_id: grp, body: 'x', client_id: v })],
      ['PATCH', '/rest/v1/messages?id=eq.' + msg, (v) => ({ body: v })],
      ['PATCH', '/rest/v1/profiles?id=eq.' + U.id, (v) => ({ name: v })], ['PATCH', '/rest/v1/profiles?id=eq.' + U.id, (v) => ({ frame: v })],
      ['PATCH', '/rest/v1/profiles?id=eq.' + U.id, (v) => ({ prefs: v })], ['PATCH', '/rest/v1/profiles?id=eq.' + U.id, (v) => ({ prefs: { hwRemind: v, nickStyle: v, title: v } })],
      ['PATCH', '/rest/v1/profiles?id=eq.' + U.id, (v) => ({ avatar_url: v })],
      ['POST', '/rest/v1/drafts', (v) => ({ key: v, data: { t: 1 } })], ['POST', '/rest/v1/drafts', (v) => ({ key: 'fz', data: v })],
      ['POST', '/rest/v1/issues', (v) => ({ info: v })], ['POST', '/rest/v1/issues', (v) => ({ info: { type: 'user', text: v, images: [v] } })],
      ['POST', '/rest/v1/hw_done', (v) => ({ hw_id: v })], ['PATCH', '/rest/v1/sc_notifications?id=gt.0', (v) => ({ seen: v })],
    ];
    for (const [m, path, mkBody] of writes) for (const v of ODD) note(m + ' ' + path.split('?')[0] + ' ' + JSON.stringify(mkBody('V')).slice(0, 50) + ' V=' + JSON.stringify(v).slice(0, 30),
      await call(m, path, mkBody(v), U.tok, m === 'POST' ? { Prefer: 'resolution=merge-duplicates' } : undefined));
    // фильтры в адресе
    for (const v of ['eq.', 'eq.%00', 'in.(((', 'gt.' + '9'.repeat(400), 'is.maybe', 'like.' + '%'.repeat(500)])
      note('GET filter ' + v.slice(0, 20), await call('GET', '/rest/v1/messages?id=' + v, null, U.tok));

    // после всего: страницы обоих и ночные задачи работают
    const pages = async (X, who) => {
      for (const [m, p, b] of [['POST', '/rest/v1/rpc/sc_my_chats', {}], ['POST', '/rest/v1/rpc/me_profile', {}], ['GET', '/rest/v1/profiles?select=id,name,avatar_url,frame,xp,role,pub_prefs'],
        ['GET', '/rest/v1/messages?select=*&chat_id=eq.' + grp + '&order=id.desc&limit=60'], ['GET', '/rest/v1/sc_notifications?select=*&limit=40'], ['GET', '/rest/v1/drafts?select=*'],
        ['GET', '/rest/v1/friend_requests?select=*'], ['GET', '/rest/v1/user_marks?select=*']]) {
        const r = await call(m, p, b, X.tok);
        if (r.s !== 200) bad.push('page ' + who + ' ' + p + ' → ' + r.s + ' ' + JSON.stringify(r.j).slice(0, 120));
        if (r.s === 200 && p.indexOf('profiles') > 0) for (const row of r.j) if (row.pub_prefs != null && typeof row.pub_prefs !== 'object') bad.push('junk pub_prefs ' + row.id);
      }
    };
    await pages(U, 'U'); await pages(F, 'F');
    const cron = await call('GET', '/rest/v1/app_secrets?key=eq.cron_key&select=value', null, SK);
    const key = cron.j && cron.j[0] && cron.j[0].value;
    if (!key) bad.push('no cron key: hw_tick not checked');
    if (key) { const r = await call('POST', '/functions/v1/push', { action: 'hw_tick', key }, null); if (r.s !== 200) bad.push('hw_tick → ' + r.s + ' ' + JSON.stringify(r.j).slice(0, 160)); }
    for (const fn of ['sc_orphan_files', 'sc_orphan_avatars']) { const r = await call('POST', '/rest/v1/rpc/' + fn, { p_limit: 5 }, SK); if (r.s !== 200) bad.push(fn + ' → ' + r.s); }
  } finally {
    for (const X of [U, F]) await call('DELETE', '/auth/v1/admin/users/' + X.id, null, SK);
  }
  console.log(calls + ' odd requests, answers: ' + JSON.stringify(seen));
  bad.slice(0, 40).forEach((b) => console.log('  FAIL ' + b));
  console.log((bad.length ? bad.length + ' failed' : 'no 500, pages and jobs fine'));
  process.exit(bad.length ? 1 : 0);
})();
