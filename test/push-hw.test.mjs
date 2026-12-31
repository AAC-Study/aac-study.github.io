/* Runs supabase/functions/push/index.ts under Node (types stripped) with a fake database and fake push service,
   and checks the daily homework reminder (action hw_tick).
   Run: node --experimental-strip-types test/push-hw.test.mjs */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SP = process.env.SP || '/tmp';
let src = fs.readFileSync(path.join(ROOT, 'supabase/functions/push/index.ts'), 'utf8');
src = src.replace(/^import \* as webpush from .*$/m, 'const webpush = globalThis.__webpush;');
const tmp = path.join(SP, 'push-under-test.ts');
fs.writeFileSync(tmp, src);

/* ---- fake world ---- */
const W = { logAt: {}, now: null, items: [], subs: [], profiles: [], done: [], log: new Set(), sent: [], cron: 'k'.repeat(64) };
const RealDate = Date, realNow = RealDate.now.bind(RealDate);
class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [FakeDate.now()])); } static now() { return W.now ? W.now.getTime() : realNow(); } }
globalThis.Date = FakeDate;
globalThis.__webpush = {
  importVapidKeys: async () => ({}), exportApplicationServerKey: async () => 'PUB', Urgency: { High: 'high' }, PushMessageError: class extends Error {},
  ApplicationServer: { new: async () => ({ subscribe: (s) => ({ pushTextMessage: async (txt) => { W.sent.push({ endpoint: s.endpoint, msg: JSON.parse(txt) }); } }) }) },
};
let handler = null;
globalThis.Deno = { env: { get: (k) => ({ SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SECRET_KEYS: '{"default":"sb_secret_x"}' })[k] }, serve: (fn) => { handler = fn; } };
const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json' } });
// как PostgREST: order, «после последней» (col=gt.v или or=(a.gt."v",and(a.eq."v",b.gt."w"))), offset, не больше 1000 строк (max_rows)
const unq = (v) => v.replace(/^"|"$/g, '').replace(/\\(.)/g, '$1');
const page = (rows, q) => {
  const ks = (q.get('order') || '').split(',').filter(Boolean);
  let r = rows.slice().sort((a, b) => { for (const k of ks) { if (a[k] < b[k]) return -1; if (a[k] > b[k]) return 1; } return 0; });
  for (const k of ks) q.getAll(k).filter((g) => g.startsWith('gt.')).forEach((g) => { r = r.filter((x) => x[k] > g.slice(3)); });
  const m = /^\((\w+)\.gt\.("(?:[^"\\]|\\.)*"),and\(\1\.eq\.\2,(\w+)\.gt\.("(?:[^"\\]|\\.)*")\)\)$/.exec(q.get('or') || '');
  if (m) { const a = unq(m[2]), b = unq(m[4]); r = r.filter((x) => x[m[1]] > a || (x[m[1]] === a && x[m[3]] > b)); }
  const off = Number(q.get('offset')) || 0;
  return r.slice(off, off + Math.min(Number(q.get('limit')) || 1000, 1000));
};
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(url), m = init.method || 'GET', q = u.searchParams;
  const p = u.pathname.replace('/rest/v1/', '');
  if (String(url).length > 8000) return J({ message: 'URI Too Long' }, 414);   // как сервер перед PostgREST (~220 id в in.(…))
  if (u.pathname === '/auth/v1/user') return (init.headers || {}).Authorization === 'Bearer u1' ? J({ id: 'u1' }) : J({}, 401);
  if (p === 'app_secrets') { const key = q.get('key').slice(3); if (key === 'cron_key') return J([{ value: W.cron }]); if (key === 'vapid') return J([{ value: '{}' }]); return J([]); }
  if (p === 'hw_items') return J(W.items);
  W.urls && W.urls.push(m + ' ' + p + '?' + q.toString());
  if (p === 'push_subs' && m !== 'GET') {
    if (/dbrefuse/.test(init.body || '')) return J({ code: '23514', message: 'violates check constraint' }, 400);   // как отказ проверки базы
    return J(m === 'PATCH' ? [JSON.parse(init.body)] : []);
  }
  if (p === 'push_subs') {
    const ids = (q.get('user_id') || '').replace(/^in\.\(|\)$/g, '').split(',').filter(Boolean);
    const epf = q.getAll('endpoint').find((v) => !v.startsWith('gt.'));
    const eps = epf ? epf.replace(/^in\.\(|^eq\.|\)$/g, '').split(',').map((e) => e.replace(/^"|"$/g, '')) : null;
    const kn = q.get('key_norm') ? q.get('key_norm').replace(/^eq\./, '') : null;   // ключ устройства (BK3/BK4)
    const res = page(W.subs.filter((s) => (!ids.length || ids.includes(s.user_id)) && (!eps || eps.includes(s.endpoint))
      && (!kn || s.p256dh.replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_') === kn)), q);
    if (W.between) { const f = W.between; W.between = null; f(); }   // строку меняют, пока читаются страницы (CQ4)
    return J(res);
  }
  if (p === 'profiles' && q.get('role')) return J(W.profiles.filter((x) => x.role === 'admin'));
  const idf = q.getAll('id').find((v) => !v.startsWith('gt.'));
  if (p === 'profiles' && !idf) return J(page(W.profiles, q));
  if (p === 'profiles') { const ids = idf.replace(/^in\.\(|^eq\.|\)$/g, '').split(','); return J(page(W.profiles.filter((x) => ids.includes(x.id)), q)); }
  if (p === 'hw_done') return J(page(W.done, q));
  if (p === 'push_log' && m === 'POST') { const rows = JSON.parse(init.body).filter((r) => !W.log.has(r.key)); rows.forEach((r) => { W.log.add(r.key); W.logAt[r.key] = Date.now(); }); return J(rows); }
  if (p === 'push_log' && m === 'DELETE') {
    const keys = q.get('key').replace(/^in\.\(|\)$/g, '').split(',').map((k) => k.replace(/^"|"$/g, '')), before = new RealDate(q.get('at').slice(3)).getTime();
    keys.forEach((k) => { if (W.logAt[k] < before) W.log.delete(k); }); return J([]);
  }
  if (p === 'sc_notifications') return J(W.notes || []);
  if (p === 'rpc/push_take') return J(W.take || 0);
  if (p === 'rpc/sc_expired_purge') { W.purged = (W.purged || 0) + 1; return J(2); }
  if (p === 'issues' && W.issues) { const t = q.get('info->>type'); return J(W.issues.filter((i) => !t || 'eq.' + i.type === t || (t.startsWith('in.(') && t.slice(4, -1).split(',').includes(i.type)))); }
  if (p === 'messages' && W.msgs) return J(W.msgs);
  if (p === 'chats' && W.chats) return J(W.chats);
  if (p === 'chat_members' && W.members) return J(W.members);
  return J([]);
};
await import(pathToFileURL(tmp).href);
const tick = async (key = W.cron) => { const r = await handler(new Request('https://f/push', { method: 'POST', body: JSON.stringify({ action: 'hw_tick', key }) })); return { status: r.status, body: await r.json() }; };

let passed = 0, failed = 0;
async function step(name, fn) { try { await fn(); passed++; console.log('  ok   ' + name); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.stack || e).split('\n').slice(0, 5).join('\n       ')); } }
// настоящий ключ устройства: функция проверяет байты и кривую (круг 45, CM4)
const PK1 = Buffer.from(await crypto.subtle.exportKey('raw', (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])).publicKey)).toString('base64url'), AU1 = 'AAAAAAAAAAAAAAAAAAAAAA';
const sub = (uid, lang) => ({ user_id: uid, endpoint: 'https://fcm.googleapis.com/fcm/send/' + uid, p256dh: 'p' + uid, auth: 'a', lang, origin: 'https://aac-study.github.io' });
function reset() {
  W.items = [{ id: 'sql-1', due: '2026-11-20T12:00:00+02:00', title: { he: 'SQL', ru: 'Задание SQL', en: 'SQL task' } }, { id: 'old', due: '2026-10-01T12:00:00+02:00', title: { ru: 'Старое' } }];
  W.subs = [sub('dflt', 'ru'), sub('off', 'ru'), sub('ny', 'en'), sub('done', 'ru'), sub('auto', 'he')];
  W.profiles = [
    { id: 'dflt', prefs: {} },                                                     // по умолчанию: Израиль, 11:00
    { id: 'off', prefs: { hwRemind: { on: false } } },
    { id: 'ny', prefs: { hwRemind: { on: true, tz: 'America/New_York', time: '09:30' } } },
    { id: 'done', prefs: {} },
    { id: 'auto', prefs: { hwRemind: { tz: 'Europe/Athens', time: '12:00' } } },
  ];
  W.done = [{ user_id: 'done', hw_id: 'sql-1' }]; W.log = new Set(); W.sent = [];
}
const who = () => W.sent.map((s) => s.endpoint.split('/').pop()).sort();

await step('wrong or missing key → 403, nothing sent', async () => {
  reset(); W.now = new RealDate('2026-11-04T09:05:00Z');   // 11:05 in Israel
  assert.strictEqual((await tick('nope')).status, 403);
  assert.strictEqual((await tick('')).status, 403);
  assert.deepStrictEqual(W.sent, []);
});
await step('11:05 Israel: default person gets it (in Russian, with the task name); switched off / all done / other zones do not', async () => {
  reset(); W.now = new RealDate('2026-11-04T09:05:00Z');
  const r = await tick();
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(who(), ['dflt']);   // Athens person chose 12:00
  const m = W.sent[0].msg;
  assert.ok(/Домашнее задание/.test(m.title) && /Задание SQL/.test(m.body) && /Я сделал/.test(m.body) && m.url === '#/homework', JSON.stringify(m));
});
await step('only once a day: the next ticks the same day send nothing to the same person', async () => {
  reset(); W.now = new RealDate('2026-11-04T09:05:00Z'); await tick();
  W.sent = []; W.now = new RealDate('2026-11-04T09:15:00Z'); await tick();
  assert.deepStrictEqual(who(), []);
});
await step('the chosen country and time: Athens 12:00, New York 09:30', async () => {
  reset(); W.now = new RealDate('2026-11-04T09:05:00Z'); await tick(); W.sent = [];
  W.now = new RealDate('2026-11-04T10:02:00Z'); await tick();     // Athens 12:02 (UTC+2)
  assert.deepStrictEqual(who(), ['auto']);
  assert.ok(/שיעורי בית/.test(W.sent[0].msg.title), 'Hebrew');
  W.sent = []; W.now = new RealDate('2026-11-04T14:40:00Z'); await tick();     // New York 09:40 (UTC-5)
  assert.deepStrictEqual(who(), ['ny']);
});
await step('before the chosen time and long after it: nothing', async () => {
  reset(); W.now = new RealDate('2026-11-04T08:50:00Z'); await tick();   // 10:50 Israel
  assert.deepStrictEqual(who(), []);
  W.now = new RealDate('2026-11-04T13:30:00Z'); await tick();            // 15:30 Israel — window is 2 h
  assert.deepStrictEqual(who(), []);
});
await step('when every homework is done or past its deadline: nothing for anyone', async () => {
  reset(); W.items = [W.items[1]]; W.now = new RealDate('2026-11-04T09:05:00Z');
  const r = await tick();
  assert.deepStrictEqual(r.body, { sent: 0, open: 0 });
  assert.deepStrictEqual(who(), []);
});
await step('next day it comes again', async () => {
  reset(); W.now = new RealDate('2026-11-04T09:05:00Z'); await tick(); W.sent = [];
  W.now = new RealDate('2026-11-05T09:05:00Z'); await tick();
  assert.deepStrictEqual(who(), ['dflt']);
});
await step('several homework left → count in the text', async () => {
  reset(); W.items.push({ id: 'html-1', due: null, title: { ru: 'HTML' } }); W.now = new RealDate('2026-11-04T09:05:00Z'); await tick();
  assert.ok(/заданий: 2/.test(W.sent.find((s) => s.endpoint.endsWith('dflt')).msg.body));
});
await step('28.12: a subscription with a strange language (__proto__) does not break pushes for the others', async () => {
  reset(); W.subs = [sub('bad', '__proto__'), sub('dflt', 'ru')]; W.profiles = [{ id: 'bad', prefs: {} }, { id: 'dflt', prefs: {} }];
  W.now = new RealDate('2026-11-04T09:05:00Z');
  const r = await tick();
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(who(), ['bad', 'dflt']);
  assert.ok(/שיעורי בית/.test(W.sent.find((x) => x.endpoint.endsWith('bad')).msg.title), 'falls back to Hebrew');
});
await step('28.12: more than 1000 people with push — everyone is reached (lists read page by page)', async () => {
  reset(); W.subs = []; W.profiles = [];
  for (let i = 0; i < 1500; i++) { W.subs.push(sub('u' + i, 'ru')); W.profiles.push({ id: 'u' + i, prefs: {} }); }
  W.now = new RealDate('2026-11-04T09:05:00Z');
  const r = await tick();
  assert.strictEqual(r.body.sent, 1500);
});
await step('CQ4: a device removed while the list is read page by page does not hide anyone else', async () => {
  reset(); W.subs = []; W.profiles = [];
  for (let i = 0; i < 1500; i++) { W.subs.push(sub('u' + String(i).padStart(4, '0'), 'ru')); W.profiles.push({ id: 'u' + String(i).padStart(4, '0'), prefs: {} }); }
  W.between = () => { W.subs.shift(); };   // после первой страницы общего списка уходит самое первое устройство
  W.now = new RealDate('2026-11-04T09:05:00Z');
  const r = await tick();
  assert.strictEqual(r.body.sent, 1499);
  assert.strictEqual(new Set(W.sent.map((x) => x.endpoint)).size, 1499);
});
await step('round 4: bad input (null body, id not a number) → 400, not 500', async () => {
  const call = async (body, tok) => (await handler(new Request('https://f/push', { method: 'POST', body, headers: tok ? { Authorization: 'Bearer ' + tok } : {} }))).status;
  assert.strictEqual(await call('null', 'u1'), 400);
  assert.strictEqual(await call('[1]', 'u1'), 400);
  assert.strictEqual(await call(JSON.stringify({ action: 'message', id: 'abc' }), 'u1'), 400);
  assert.strictEqual(await call(JSON.stringify({ action: 'message', id: 1.5 }), 'u1'), 400);
  assert.strictEqual(await call(JSON.stringify({ action: 'issue', id: null }), 'u1'), 400);
  assert.strictEqual(await call(JSON.stringify({ action: 'issue_guest', id: '1e400' })), 400);
  assert.strictEqual(await call('null'), 401);
});
await step('round 5: push save — only strings of the right length; a DB check refusal is 400, not 500', async () => {
  const save = async (sub, extra = {}) => (await handler(new Request('https://f/push', { method: 'POST', headers: { Authorization: 'Bearer u1' },
    body: JSON.stringify({ action: 'save', sub, lang: 'ru', ua: 'x', ...extra }) }))).status;
  const ep = 'https://fcm.googleapis.com/fcm/send/abc', keys = { p256dh: PK1, auth: AU1 };
  assert.strictEqual(await save({ endpoint: ep, keys }), 200);
  assert.strictEqual(await save({ endpoint: ep, keys: { p256dh: ['p'], auth: AU1 } }), 400);
  assert.strictEqual(await save({ endpoint: ep, keys: { p256dh: 'p', auth: AU1 } }), 400, 'not a key (CM4)');
  assert.strictEqual(await save({ endpoint: ep, keys: { p256dh: PK1, auth: 'a' } }), 400, 'auth not 16 bytes (CM4)');
  assert.strictEqual(await save({ endpoint: ep, keys: { p256dh: PK1, auth: { x: 1 } } }), 400);
  assert.strictEqual(await save({ endpoint: ep, keys }, { ua: { a: 1 } }), 400);
  assert.strictEqual(await save({ endpoint: ep, keys }, { lang: ['ru'] }), 400);
  assert.strictEqual(await save({ endpoint: ep + 'x'.repeat(1000), keys }), 400);
  assert.strictEqual(await save({ endpoint: ep + 'dbrefuse', keys }), 400);
  assert.strictEqual(await save('x'), 400);
});
await step('round 5: message push never for system lines (left/added)', async () => {
  W.urls = [];
  await handler(new Request('https://f/push', { method: 'POST', headers: { Authorization: 'Bearer u1' }, body: JSON.stringify({ action: 'message', id: 7 }) }));
  const u = W.urls.find((x) => / messages\?/.test(x)); W.urls = null;
  assert.ok(u && /kind=neq\.system/.test(u), u);
});
await step('round 6: every body field that is read must have its type → 400', async () => {
  const call = async (body) => (await handler(new Request('https://f/push', { method: 'POST', headers: { Authorization: 'Bearer u1' }, body: JSON.stringify(body) }))).status;
  assert.strictEqual(await call({ action: 'remove', endpoint: { a: 1 } }), 400);
  assert.strictEqual(await call({ action: 'remove', endpoint: ['x'] }), 400);
  assert.strictEqual(await call({ action: 'remove', endpoint: 'https://fcm.googleapis.com/x' }), 200);
  assert.strictEqual(await call({ action: 'test', endpoint: 5 }), 400);
  assert.strictEqual(await call({ action: 'test', delay: '5' }), 400);
  assert.strictEqual(await call({ action: ['remove'] }), 400);
  assert.strictEqual(await call({ action: 'lesson', id: ['x'], subject: 'db' }), 400);
  assert.strictEqual(await call({ action: 'lesson', id: 'x', subject: 'db', title: 'str' }), 400);
  assert.strictEqual(await call({ action: 'lesson', id: 'x', subject: 'db', subjectName: [1] }), 400);
});
await step('round 6/56: "added to group" push — at most once per hour for the same adder and person, whatever the group (DJ3)', async () => {
  reset(); W.subs = [sub('f1', 'ru')]; W.now = new RealDate('2026-11-04T09:00:00Z');
  const social = () => handler(new Request('https://f/push', { method: 'POST', headers: { Authorization: 'Bearer u1' }, body: JSON.stringify({ action: 'social' }) }));
  W.notes = [{ id: 1, user_id: 'f1', kind: 'added', chat_id: 'g1' }]; await social();
  assert.strictEqual(W.sent.length, 1);
  W.now = new RealDate('2026-11-04T09:10:00Z'); W.notes = [{ id: 2, user_id: 'f1', kind: 'added', chat_id: 'g1' }]; await social();
  assert.strictEqual(W.sent.length, 1, 'kicked and added again within the hour: no second push');
  W.notes = [{ id: 3, user_id: 'f1', kind: 'added', chat_id: 'g2' }]; await social();
  assert.strictEqual(W.sent.length, 1, 'a new group from the same person within the hour: no new push');
  W.now = new RealDate('2026-11-04T10:20:00Z'); W.notes = [{ id: 4, user_id: 'f1', kind: 'added', chat_id: 'g1' }, { id: 5, user_id: 'f1', kind: 'added', chat_id: 'g3' }]; await social();
  assert.strictEqual(W.sent.length, 2, 'after an hour it may come again, once for two groups at a time');
  W.notes = null; W.now = null;
});
await step('round 9: friend request push — at most once per hour per sender and person; "accepted" is not limited', async () => {
  reset(); W.subs = [sub('f1', 'ru'), sub('f2', 'ru')]; W.now = new RealDate('2026-11-04T09:00:00Z');
  const social = () => handler(new Request('https://f/push', { method: 'POST', headers: { Authorization: 'Bearer u1' }, body: JSON.stringify({ action: 'social' }) }));
  W.notes = [{ id: 11, user_id: 'f1', kind: 'request', chat_id: null }]; await social();
  assert.strictEqual(W.sent.length, 1);
  W.now = new RealDate('2026-11-04T09:05:00Z'); W.notes = [{ id: 12, user_id: 'f1', kind: 'request', chat_id: null }]; await social();
  assert.strictEqual(W.sent.length, 1, 'request, cancel, request again within the hour: no second push');
  W.notes = [{ id: 13, user_id: 'f2', kind: 'request', chat_id: null }, { id: 14, user_id: 'f1', kind: 'accepted', chat_id: null }]; await social();
  assert.strictEqual(W.sent.length, 3, 'another person is a new push; accepted still comes');
  W.now = new RealDate('2026-11-04T10:10:00Z'); W.notes = [{ id: 15, user_id: 'f1', kind: 'request', chat_id: null }]; await social();
  assert.strictEqual(W.sent.length, 4, 'after an hour it may come again');
  W.notes = null; W.now = null;
});
await step('round 25: banned only in the database (profiles.banned) cannot save a device or call any action', async () => {
  reset(); W.profiles.push({ id: 'u1', banned: true });
  const call = async (body) => (await handler(new Request('https://f/push', { method: 'POST', headers: { Authorization: 'Bearer u1' }, body: JSON.stringify(body) }))).status;
  assert.strictEqual(await call({ action: 'save', sub: { endpoint: 'https://fcm.googleapis.com/fcm/send/x', keys: { p256dh: PK1, auth: AU1 } } }), 401);
  assert.strictEqual(await call({ action: 'social' }), 401);
  W.profiles = W.profiles.filter((x) => x.id !== 'u1');
  assert.strictEqual(await call({ action: 'save', sub: { endpoint: 'https://fcm.googleapis.com/fcm/send/x', keys: { p256dh: PK1, auth: AU1 } } }), 200, 'not banned: saves');
});
await step('round 26 (AE1): odd hwRemind values are skipped or read as default; the rest still get the reminder', async () => {
  reset(); W.now = new RealDate('2026-11-04T09:05:00Z');
  const odd = [{ hwRemind: 'x' }, { hwRemind: 5 }, { hwRemind: [1] }, { hwRemind: { time: {}, tz: 5, on: 'no' } }, { hwRemind: { tz: 'Mars/Base' } }, null, 'prefs'];
  odd.forEach((pr, i) => { W.subs.push(sub('odd' + i, 'ru')); W.profiles.push({ id: 'odd' + i, prefs: pr }); });
  W.profiles.push({ id: 'zz', prefs: {} }); W.subs.push(sub('zz', 'ru'));
  const r = await tick();
  assert.strictEqual(r.status, 200);
  assert.ok(who().includes('dflt') && who().includes('zz'), JSON.stringify(who()));
});
await step('round 31: message, social, issue answer the same {ok:true} — not who is muted, here or has a device (BI1)', async () => {
  const call = async (body) => { const r = await handler(new Request('https://f/push', { method: 'POST', headers: { Authorization: 'Bearer u1' }, body: JSON.stringify(body) })); return [r.status, await r.json()]; };
  reset(); W.subs = [sub('f1', 'ru')]; W.now = new RealDate('2026-11-04T09:00:00Z');
  W.notes = [{ id: 31, user_id: 'f1', kind: 'accepted', chat_id: null }];
  assert.deepStrictEqual(await call({ action: 'social' }), [200, { ok: true }]); assert.strictEqual(W.sent.length, 1, 'delivered');
  W.notes = [{ id: 32, user_id: 'nodevice', kind: 'accepted', chat_id: null }];
  assert.deepStrictEqual(await call({ action: 'social' }), [200, { ok: true }]); assert.strictEqual(W.sent.length, 1);
  W.notes = null;
  assert.deepStrictEqual(await call({ action: 'message', id: 7 }), [200, { ok: true }]);
  assert.deepStrictEqual(await call({ action: 'issue', id: 7 }), [404, { error: 'not found' }], 'own issue only: unchanged');
  // где есть фоновая работа (EdgeRuntime.waitUntil), ответ уходит до доставки: по времени тоже не узнать
  let job = null; globalThis.EdgeRuntime = { waitUntil: (p) => { job = p; } };
  W.notes = [{ id: 33, user_id: 'f1', kind: 'accepted', chat_id: null }];
  assert.deepStrictEqual(await call({ action: 'social' }), [200, { ok: true }]);
  assert.strictEqual(W.sent.length, 1, 'not yet delivered when answered'); await job; assert.strictEqual(W.sent.length, 2, 'delivered in the background');
  delete globalThis.EdgeRuntime; W.notes = null; W.now = null;
});
await step('round 31: only the address a browser gives is saved; one Google token = one device (BI2)', async () => {
  const save = async (endpoint) => (await handler(new Request('https://f/push', { method: 'POST', headers: { Authorization: 'Bearer u1' },
    body: JSON.stringify({ action: 'save', sub: { endpoint, keys: { p256dh: PK1, auth: AU1 } }, lang: 'ru' }) }))).status;
  reset(); W.subs = [sub('victim', 'ru')];
  const E = 'https://fcm.googleapis.com/fcm/send/victim';
  for (const v of [E + '?x=1', E + '?', E + '#', E + '/', 'https://fcm.googleapis.com/fcm//send/victim', 'https://fcm.googleapis.com/fcm/send/%76ictim', E + '%23', 'https://FCM.googleapis.com/fcm/send/victim'])
    assert.strictEqual(await save(v), 400, v);
  for (const v of ['https://android.googleapis.com/gcm/send/victim', 'https://fcm.googleapis.com/gcm/send/victim', 'https://fcm.googleapis.com/wp/victim']) assert.strictEqual(await save(v), 409, v);
  for (const v of ['https://fcm.googleapis.com/fcm/send/mine-1:APA91b_x', 'https://fcm.googleapis.com/wp/mine2', 'https://android.googleapis.com/gcm/send/mine3', 'https://updates.push.services.mozilla.com/wpush/v2/gAAAAABk_x-1',
    'https://web.push.apple.com/QGuQyavXut_x-1', 'https://wns2-par02p.notify.windows.com/w/?token=BQYAAABZ%2bkH%3d%3d']) assert.strictEqual(await save(v), 200, v);
});
await step('round 32: hw_tick wipes expired messages each run, even with no homework open (BM4)', async () => {
  reset(); W.purged = 0; W.now = new RealDate('2026-11-04T09:05:00Z');
  assert.strictEqual((await tick()).status, 200);
  W.items = []; assert.strictEqual((await tick()).status, 200);
  assert.strictEqual(W.purged, 2); W.now = null;
});
await step('round 32: Etc/GMT-14 is that zone, not Israel (BM6)', async () => {
  reset(); W.subs = [sub('gmt', 'ru')]; W.profiles = [{ id: 'gmt', prefs: { hwRemind: { tz: 'Etc/GMT-14', time: '11:00' } } }];
  W.now = new RealDate('2026-11-04T09:05:00Z'); await tick();   // 11:05 в Израиле, 23:05 в GMT+14
  assert.deepStrictEqual(who(), [], 'not at Israel time');
  W.now = new RealDate('2026-11-04T21:05:00Z'); await tick();   // 11:05 в GMT+14
  assert.deepStrictEqual(who(), ['gmt']); W.now = null;
});
await step('round 32: 23:55 comes at the 00:00 tick, once; 23:00 does not come again after midnight (BM7)', async () => {
  reset(); W.subs = [sub('late', 'ru'), sub('eleven', 'ru')];
  W.profiles = [{ id: 'late', prefs: { hwRemind: { time: '23:55' } } }, { id: 'eleven', prefs: { hwRemind: { time: '23:00' } } }];
  W.now = new RealDate('2026-11-04T21:00:00Z'); await tick();   // 23:00 в Израиле
  assert.deepStrictEqual(who(), ['eleven']);
  W.now = new RealDate('2026-11-04T21:50:00Z'); await tick();
  assert.deepStrictEqual(who(), ['eleven'], '23:50: too early for 23:55');
  W.now = new RealDate('2026-11-04T22:00:00Z'); await tick();   // 00:00 следующего дня
  assert.deepStrictEqual(who(), ['eleven', 'late']);
  W.now = new RealDate('2026-11-04T22:10:00Z'); await tick();
  assert.deepStrictEqual(who(), ['eleven', 'late'], 'once a day, counted by the day of the chosen time');
  W.now = new RealDate('2026-11-05T22:00:00Z'); await tick();
  assert.deepStrictEqual(who(), ['eleven', 'eleven', 'late', 'late'], 'next night again (23:00 missed its tick: still within its 2 hours)'); W.now = null;
});
await step('round 32: support-chat push is skipped after a manual report only, not after an automatic error (BM2)', async () => {
  reset(); W.subs = [sub('adm', 'ru')];
  W.chats = [{ kind: 'support', title: null }]; W.members = [{ user_id: 'adm' }];
  const send = async (id) => { W.msgs = [{ id, chat_id: 'sup', kind: 'text', body: 'help', created_at: new Date().toISOString() }];
    await handler(new Request('https://f/push', { method: 'POST', headers: { Authorization: 'Bearer u1' }, body: JSON.stringify({ action: 'message', id }) })); };
  W.issues = [{ type: 'checker_unparsed' }, { type: 'error' }]; await send(71);
  assert.strictEqual(W.sent.length, 1, 'automatic error: the message push still goes');
  W.issues = [{ type: 'user' }]; await send(72);
  assert.strictEqual(W.sent.length, 1, 'manual report just sent its own push: no second one');
  W.issues = W.msgs = W.chats = W.members = null;
});
await step('round 33: "issue" pushes admins only for a manual report; an automatic error gets the same {ok:true} and no push (BP3)', async () => {
  reset(); W.subs = [sub('adm', 'ru')]; W.profiles = [{ id: 'adm', role: 'admin' }];
  const call = async (id) => { const r = await handler(new Request('https://f/push', { method: 'POST', headers: { Authorization: 'Bearer u1' }, body: JSON.stringify({ action: 'issue', id }) })); return [r.status, await r.json()]; };
  W.issues = [{ type: 'error', info: { error: 'boom', text: 'attacker text' } }];
  assert.deepStrictEqual(await call(81), [200, { ok: true }]); assert.strictEqual(W.sent.length, 0, 'automatic: no push');
  W.issues = [{ type: 'user', info: { type: 'user', text: 'help' } }];
  assert.deepStrictEqual(await call(82), [200, { ok: true }]); assert.strictEqual(W.sent.length, 1, 'manual: admins get it');
  W.issues = null;
});
await step('round 35: the push function\'s manual report types are the same list as public.issue_manual()', async () => {
  const sqlList = fs.readFileSync(path.join(ROOT, 'supabase/schema.sql'), 'utf8').match(/function public\.issue_manual[\s\S]*?any\(array\[([^\]]*)\]/)[1].split(',').map((x) => x.trim().replace(/^'|'$/g, ''));
  const tsList = JSON.parse(src.match(/const MANUAL_TYPES = (\[[^\]]*\])/)[1]);
  assert.deepStrictEqual(tsList, sqlList);
});
await step('round 35: hourly sweep deletes in small parts, splits a refused part, marks a name that still fails (BT1, BU1: only that one)', async () => {
  const realFetch = globalThis.fetch, dels = [], skips = [];
  const names = Array.from({ length: 300 }, (_, i) => 'c/u/' + 'n'.repeat(1000) + i);
  globalThis.fetch = async (url, init = {}) => {
    const u = new URL(url);
    if (u.pathname === '/rest/v1/rpc/sc_orphan_files') return J(names);
    if (u.pathname === '/rest/v1/rpc/sc_orphan_avatars') return J([]);
    if (u.pathname === '/rest/v1/rpc/sc_sweep_skip') { skips.push(JSON.parse(init.body).p_name); return J(null); }
    if (u.pathname.startsWith('/storage/v1/object/')) {
      const b = init.body; dels.push(b.length);
      if (b.length > 1048576) return J({ error: 'Payload too large' }, 413);
      if (JSON.parse(b).prefixes.includes(names[7])) return J({ error: 'Invalid key' }, 400);   // отказ по содержимому
      return J([]);
    }
    return realFetch(url, init);
  };
  try {
    reset(); W.items = [];
    assert.strictEqual((await tick()).status, 200);
  } finally { globalThis.fetch = realFetch; }
  assert.ok(dels.every((n) => n <= 70000), 'each request small: ' + Math.max(...dels));
  assert.deepStrictEqual(skips, [names[7]], 'only the stuck name is marked');
});
// BU1: Storage болен (5xx, сеть, медленно) — один запрос, ничего не отмечено, напоминания ушли
async function sickSweep(del) {
  const realFetch = globalThis.fetch, dels = [], skips = [];
  const names = Array.from({ length: 500 }, (_, i) => 'c/u/f' + i);
  globalThis.fetch = async (url, init = {}) => {
    const u = new URL(url);
    if (u.pathname === '/rest/v1/rpc/sc_orphan_files' || u.pathname === '/rest/v1/rpc/sc_orphan_avatars') return J(names);
    if (u.pathname === '/rest/v1/rpc/sc_sweep_skip') { skips.push(JSON.parse(init.body).p_name); return J(null); }
    if (u.pathname.startsWith('/storage/v1/object/')) { dels.push(u.pathname); return del(init); }
    return realFetch(url, init);
  };
  const t = performance.now();
  try {
    reset(); W.now = new RealDate('2026-11-04T09:05:00Z');
    assert.strictEqual((await tick()).status, 200);
  } finally { globalThis.fetch = realFetch; }
  assert.deepStrictEqual(who(), ['dflt'], 'reminders still went out');
  assert.deepStrictEqual(skips, [], 'nothing marked');
  return { dels, ms: performance.now() - t };
}
await step('round 36: Storage answers 503 → sweep stops after 1 request, marks nothing, reminders go out (BU1)', async () => {
  assert.strictEqual((await sickSweep(async () => J({ error: 'busy' }, 503))).dels.length, 1);
});
await step('round 36: network error → same (BU1)', async () => {
  assert.strictEqual((await sickSweep(async () => { throw new TypeError('fetch failed'); })).dels.length, 1);
});
await step('round 36: slow Storage → sweep stops at the 10 s budget, marks nothing (BU1)', async () => {
  const slow = (init) => new Promise((ok, no) => {
    const t = setTimeout(() => ok(J([])), 3000);
    init.signal && init.signal.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('timeout', 'TimeoutError')); });
  });
  const r = await sickSweep(slow);
  assert.ok(r.dels.length === 4 && r.ms < 12000, JSON.stringify({ n: r.dels.length, ms: Math.round(r.ms) }));   // 3+3+3 с, четвёртый обрезан на 10 с
});
await step('round 36: request cap — refusals everywhere stop at 30 requests per tick (BU1)', async () => {
  const realFetch = globalThis.fetch; let n = 0;
  globalThis.fetch = async (url, init = {}) => {
    const u = new URL(url);
    if (u.pathname === '/rest/v1/rpc/sc_orphan_files') return J(Array.from({ length: 500 }, (_, i) => 'c/u/g' + i));
    if (u.pathname.startsWith('/storage/v1/object/')) { n++; return J({ error: 'Invalid key' }, 400); }
    return realFetch(url, init);
  };
  try { reset(); assert.strictEqual((await tick()).status, 200); } finally { globalThis.fetch = realFetch; }
  assert.strictEqual(n, 30);
});
await step('round 37: reminder, lesson, report go out at once even when the spam queue is full or long; other pushes still wait (BW1)', async () => {
  const call = (body) => handler(new Request('https://f/push', { method: 'POST', headers: { Authorization: 'Bearer u1' }, body: JSON.stringify(body) }));
  for (const take of [-1, 50000]) {
    reset(); W.take = take; W.now = new RealDate('2026-11-04T09:05:00Z');
    const t = performance.now();
    await tick();
    assert.deepStrictEqual(who(), ['dflt'], 'reminder, take=' + take);
    W.sent = []; W.profiles.push({ id: 'u1', role: 'admin', prefs: {} }, { id: 'adm', role: 'admin', prefs: {} }); W.subs.push(sub('adm', 'ru'));
    assert.strictEqual((await call({ action: 'lesson', id: 'l-37-' + take, subject: 'db' })).status, 200);
    assert.ok(who().includes('adm') && who().includes('dflt'), 'lesson: ' + JSON.stringify(who()));
    W.sent = []; W.issues = [{ type: 'user', info: { type: 'user', text: 't' } }];
    await call({ action: 'issue', id: 37 + (take > 0 ? 1 : 0) });
    assert.deepStrictEqual(who(), ['adm'], 'report');
    W.sent = []; W.notes = [{ id: 370 + (take > 0 ? 1 : 0), user_id: 'adm', kind: 'accepted', chat_id: null }];
    if (take < 0) { await call({ action: 'social' }); assert.deepStrictEqual(W.sent, [], 'a friend push is still dropped when the queue is full'); }
    assert.ok(performance.now() - t < 3000, 'nothing slept');
    W.issues = null; W.notes = null; W.take = 0; W.now = null;
  }
});
fs.unlinkSync(tmp);
console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
