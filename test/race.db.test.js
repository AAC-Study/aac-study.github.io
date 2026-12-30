/* Лимиты под одновременными запросами (круг 26, K3): на каждый лимит — 50 запросов разом, предел должен держаться.
   Run:  PGHOST=127.0.0.1 PGPORT=54322 PGUSER=postgres PGPASSWORD=postgres node test/race.db.test.js */
'use strict';
const { execFileSync, execFile } = require('child_process');
const path = require('path');
const assert = require('assert');

const DB = 'sctest_race', ROOT = path.join(__dirname, '..'), N = 50;
const base = ['-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q', '-X', '-t', '-A'];
const env = Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' });
const psql = (args, input) => execFileSync('psql', base.concat(args), { input: input || undefined, encoding: 'utf8', env, stdio: ['pipe', 'pipe', 'pipe'] });
const admin = (sql) => psql(['-d', DB, '-c', sql]).trim();
const q = (s) => "'" + s + "'";
const asSql = (uid, sql) => (uid ? "set role authenticated; select set_config('request.jwt.claim.sub', '" + uid + "', false) \\g /dev/null\n" : 'set role anon;\n') + sql;
// один запрос в отдельном соединении; ok — без ошибки
function one(uid, sql) {
  return new Promise((res) => {
    const p = execFile('psql', base.concat(['-d', DB]), { env }, (err, out, errOut) => res({ ok: !err, out: String(out).trim(), err: String(errOut) }));
    p.stdin.end(asSql(uid, sql));
  });
}
const race = (mk) => Promise.all(Array.from({ length: N }, (_, i) => one.apply(null, mk(i))));
const oks = (r) => r.filter((x) => x.ok).length;

let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e.message).split('\n').slice(0, 4).join('\n       ')); }
}

(async () => {
  psql(['-d', 'postgres', '-c', 'drop database if exists ' + DB]);
  psql(['-d', 'postgres', '-c', 'create database ' + DB]);
  psql(['-d', DB, '-f', path.join(ROOT, 'test/sb-shim.sql')]);
  psql(['-d', DB, '-f', path.join(ROOT, 'supabase/schema.sql')]);
  psql(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]);
  admin("update public.app_secrets set value = 'TEST' where key = 'invite_code'");
  admin("update public.app_secrets set value = '' where key = 'email_domains'");
  let nu = 0;
  const user = () => admin("insert into auth.users(email, raw_user_meta_data) values ('r" + (++nu) + "@x.y', '{\"name\":\"R" + String(nu).replace(/\d/g, (d) => 'abcdefghij'[d]) + "\",\"invite\":\"TEST\"}') returning id");   // имя — только буквы (K21)
  const friends = (a, b) => admin("insert into public.friendships(user_a, user_b) values (least(" + q(a) + "::uuid, " + q(b) + "::uuid), greatest(" + q(a) + "::uuid, " + q(b) + "::uuid)) on conflict do nothing");
  user();   // первый — админ сайта
  console.log('limits under ' + N + ' concurrent requests');

  await step('rate (sc_rate_take): group create burst 3', async () => {
    const u = user(), f = user(); friends(u, f);
    const r = await race(() => [u, "select public.sc_create_group('g', array[" + q(f) + "]::uuid[])"]);
    assert.strictEqual(oks(r), 3);
    assert.strictEqual(admin("select count(*) from public.chats where owner_id = " + q(u)), '3');
  });
  await step('rate: friend requests burst 10', async () => {
    const u = user(), to = Array.from({ length: N }, user);
    const r = await race((i) => [u, "select public.sc_friend_request(" + q(to[i]) + ")"]);
    assert.strictEqual(oks(r), 10);
    assert.strictEqual(admin("select count(*) from public.friend_requests where from_id = " + q(u)), '10');
  });
  await step('counter (quota_take): award, 1000 points a day', async () => {
    const u = user();
    admin("insert into public.award_keys(key) select 'read:race-' || g from generate_series(1, " + N + ") g on conflict do nothing");
    admin("insert into public.sc_quota(user_id, kind, n, win) values (" + q(u) + ", 'xp_day', 950, now())");
    const r = await race((i) => [u, "select public.award('read:race-" + (i + 1) + "')"]);
    assert.strictEqual(oks(r), 5);
    assert.strictEqual(admin("select xp from public.profiles where id = " + q(u)), '50');
  });
  await step('message burst 10 and 1500 a day', async () => {
    const u = user(), f = user(); friends(u, f);
    const chat = psql(['-d', DB], asSql(u, "select public.sc_open_direct(" + q(f) + ")")).trim();
    let r = await race((i) => [u, "insert into public.messages(chat_id, body) values (" + q(chat) + ", 'm" + i + "')"]);
    assert.strictEqual(oks(r), 10, 'burst');
    admin("delete from public.sc_rate where user_id = " + q(u));
    admin("update public.sc_quota set n = 1495 where user_id = " + q(u) + " and kind = 'msgday'");   // счётчик дня (CT2): 10 уже есть
    r = await race((i) => [u, "insert into public.messages(chat_id, body) values (" + q(chat) + ", 'd" + i + "')"]);
    assert.strictEqual(oks(r), 5, 'day cap');
    assert.strictEqual(admin("select count(*) from public.messages where sender_id = " + q(u)), '15');
    assert.strictEqual(admin("select n from public.sc_quota where user_id = " + q(u) + " and kind = 'msgday'"), '1500');
  });
  await step('drafts: 3000 per user', async () => {
    const u = user();
    admin("insert into public.drafts(user_id, key, data) select " + q(u) + ", 'k' || g, '{}' from generate_series(1, 2995) g");
    const r = await race((i) => [u, "insert into public.drafts(user_id, key, data) values (auth.uid(), 'n" + i + "', '{}')"]);
    assert.strictEqual(oks(r), 5);
    assert.strictEqual(admin("select count(*) from public.drafts where user_id = " + q(u)), '3000');
  });
  await step('storage budget: 50 MB per person (store counter)', async () => {
    const u = user();
    const sz = Number(admin("select octet_length(to_jsonb(d)::text) from (select " + q(u) + "::uuid user_id, 'n10'::text key, jsonb_build_object('t', repeat('x', 1000)) data, now() updated_at) d"));
    admin("update public.sc_quota set n = 50000000 - " + (5 * sz + sz / 2 | 0) + " where user_id = " + q(u) + " and kind = 'store'");
    const r = await race((i) => [u, "insert into public.drafts(user_id, key, data) values (auth.uid(), 'n" + (10 + i) + "', jsonb_build_object('t', repeat('x', 1000)))"]);
    assert.strictEqual(oks(r), 5);
    assert.ok(r.filter((x) => !x.ok).every((x) => /sc_err_store_full/.test(x.err)), 'refusals say why');
  });
  await step('push devices: 10 per user (oldest replaced)', async () => {
    const u = user();
    await race((i) => [null, "reset role; insert into public.push_subs(endpoint, user_id, p256dh, auth) values ('https://fcm.googleapis.com/fcm/send/race" + i + "', " + q(u) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA')"]);
    assert.ok(Number(admin("select count(*) from public.push_subs where user_id = " + q(u))) <= 10);
  });
  await step('issues: 10 an hour per user', async () => {
    const u = user();
    const r = await race((i) => [u, "insert into public.issues(info) values ('{\"type\":\"user\",\"text\":\"x" + i + "\"}')"]);
    assert.strictEqual(oks(r), 10);
  });
  await step('guest issues: 30 an hour for all guests', async () => {
    const r = await race((i) => [null, "select set_config('request.headers', '{\"x-forwarded-for\":\"10.0.0." + i + "\"}', false) \\g /dev/null\nselect public.report_issue_guest('{\"type\":\"guest\",\"text\":\"g" + i + "\"}')"]);
    assert.strictEqual(oks(r), 30);
  });
  await step('chat files: 60 an hour (chat_up counter)', async () => {
    const u = user(), f = user(); friends(u, f);
    const chat = psql(['-d', DB], asSql(u, "select public.sc_open_direct(" + q(f) + ")")).trim();
    admin("insert into public.sc_quota(user_id, kind, n, win) values (" + q(u) + ", 'chat_up', 55, now())");
    const r = await race((i) => [u, "insert into storage.objects(bucket_id, name) values ('chat', " + q(chat + '/' + u + '/r' + i + '.bin') + ")"]);
    assert.strictEqual(oks(r), 5);
  });
  await step('avatars: 20 uploads an hour (avatar_up counter)', async () => {
    const u = user();
    admin("insert into public.sc_quota(user_id, kind, n, win) values (" + q(u) + ", 'avatar_up', 18, now())");
    const r = await race((i) => [u, "insert into storage.objects(bucket_id, name) values ('avatars', " + q(u + '/avatar-' + i + '.jpg') + ")"]);
    assert.ok(oks(r) <= 2, String(oks(r)));
  });
  await step('group size: 50 members', async () => {
    const u = user(), first = Array.from({ length: 40 }, user), more = Array.from({ length: N }, user);
    first.concat(more).forEach((x) => friends(u, x));
    const g = psql(['-d', DB], asSql(u, "select public.sc_create_group('big', array[" + first.map(q).join(',') + "]::uuid[])")).trim();
    admin("update public.sc_rate set tokens = 1000 where user_id = " + q(u));
    admin("insert into public.sc_rate(user_id, kind, tokens, at) values (" + q(u) + ", 'gmod', 1000, now()) on conflict (user_id, kind) do update set tokens = 1000");
    await race((i) => [u, "select public.sc_group_add(" + q(g) + ", array[" + q(more[i]) + "]::uuid[])"]);
    assert.strictEqual(admin("select count(*) from public.chat_members where chat_id = " + q(g)), '50');
  });
  // счётчик места = то, что правда лежит: гонка «удалить / записать тот же ключ» не уводит его вниз (круг 28, BC5)
  const store = (u) => Number(admin("select coalesce((select n from public.sc_quota where user_id = " + q(u) + " and kind = 'store'), 0)"));
  await step('store counter: delete and upsert of the same draft at once (BC5)', async () => {
    const u = user();
    const bytes = () => Number(admin("select coalesce(sum(octet_length(to_jsonb(d)::text)), 0) from public.drafts d where user_id = " + q(u)));
    for (let round = 0; round < 3; round++) {
      admin("insert into public.drafts(user_id, key, data) values (" + q(u) + ", 'k', '{\"t\":\"start\"}') on conflict do nothing");
      const n0 = store(u), b0 = bytes();
      await race((i) => [u, i % 2 ? "delete from public.drafts where user_id = auth.uid() and key = 'k'"
        : "insert into public.drafts(user_id, key, data) values (auth.uid(), 'k', jsonb_build_object('t', repeat('y', " + (10 + i * 7) + "))) on conflict (user_id, key) do update set data = excluded.data"]);
      assert.strictEqual(store(u) - n0, bytes() - b0, 'round ' + round);
    }
  });
  await step('store counter: reaction on/off at once (BC5)', async () => {
    const u = user(), f = user(); friends(u, f);
    const chat = psql(['-d', DB], asSql(f, "select public.sc_open_direct(" + q(u) + ")")).trim();
    const msg = psql(['-d', DB], asSql(f, "insert into public.messages(chat_id, body) values (" + q(chat) + ", 'hi') returning id")).trim().split('\n')[0];
    const bytes = () => Number(admin("select coalesce(sum(octet_length(to_jsonb(r)::text)), 0) from public.reactions r where user_id = " + q(u)));
    for (let round = 0; round < 3; round++) {
      admin("delete from public.sc_rate where user_id = " + q(u));
      const n0 = store(u), b0 = bytes();
      await race((i) => [u, "select public.sc_react(" + msg + ", '" + (i % 3 ? '👍' : '🔥') + "')"]);
      assert.strictEqual(store(u) - n0, bytes() - b0, 'round ' + round);
    }
  });
  await step('one Gmail = one account (AI1): 50 «+tag» sign-ups at once', async () => {
    const r = await race((i) => [null, "reset role; insert into auth.users(email, raw_user_meta_data) values ('race.box+" + i + "@gmail.com', '{\"name\":\"G" + String(i).replace(/\d/g, (d) => 'abcdefghij'[d]) + "\",\"invite\":\"TEST\"}')"]);
    assert.strictEqual(oks(r), 1);
    assert.strictEqual(admin("select count(*) from auth.users where email like 'race.box+%@gmail.com'"), '1');
  });
  // назначенный повышает своего «назначенного» в то же время, когда владелец снимает или выгоняет его самого (CH1)
  for (const act of ['demote', 'kick']) await step('roles: promote loop vs ' + act + ' of the promoter — no appointee left behind (CH1)', async () => {
    const o = user(), a = user(), b = user(); friends(o, a); friends(o, b); friends(a, b);
    admin("delete from public.sc_rate");
    const g = (await one(o, "select public.sc_create_group('roles', array[" + q(a) + ", " + q(b) + "]::uuid[])")).out;
    const MA = (who, t, what, r) => [who, "select public.sc_member_action(" + q(g) + ", " + q(t) + ", '" + what + "', null, '" + (r || '{}') + "'::jsonb)"];
    const left = [];
    for (let round = 0; round < 6; round++) {
      admin("delete from public.sc_rate");
      if (!(await one(o, "select 1 from public.chat_members where chat_id = " + q(g) + " and user_id = " + q(a))).out) await one.apply(null, [o, "select public.sc_group_add(" + q(g) + ", array[" + q(a) + "]::uuid[])"]);
      await one.apply(null, MA(o, a, 'promote', '{"ban":true,"promote":true}'));
      await one.apply(null, MA(a, b, 'promote', '{"ban":true}'));
      await Promise.all(Array.from({ length: N }, (_, i) => i === N / 2 ? one.apply(null, MA(o, a, act)) : one.apply(null, MA(a, b, 'promote', '{"ban":true}'))));
      // админ, чей назначивший уже не админ и не владелец, — ошибка
      const bad = admin("select count(*) from public.chat_members k where k.chat_id = " + q(g) + " and k.role = 'admin' and not exists(select 1 from public.chat_members p where p.chat_id = k.chat_id and p.user_id = k.promoted_by and p.role in ('admin', 'owner'))");
      if (bad !== '0') left.push(round);
      await one.apply(null, MA(o, b, 'demote'));
    }
    assert.deepStrictEqual(left, [], 'rounds with an orphan admin');
  });
  // третья сессия держит строку, которую берёт одна из сторон: одна очередь блокировок — без 40P01 (круг 44, CI2/CI3)
  const hold = (sql) => new Promise((res) => { const p = execFile('psql', base.concat(['-d', DB]), { env }, () => res()); p.stdin.end('begin; ' + sql + ' for update; select pg_sleep(2.5); commit;'); });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const MA = (g, who, t, what, r) => [who, "select public.sc_member_action(" + q(g) + ", " + q(t) + ", '" + what + "', null, '" + (r || '{}') + "'::jsonb)"];
  const no40P01 = (rs) => rs.forEach((r) => assert.ok(!/40P01|deadlock/.test(r.err), r.err));
  for (const kase of ['send vs ban', 'leave vs promote', 'add vs kick']) await step('lock order: ' + kase + ' with a third session holding a row — no deadlock (CI2/CI3)', async () => {
    const o = user(), m = user(), x = user(); friends(o, m); friends(o, x); friends(m, x);
    admin("delete from public.sc_rate");
    const cg = await one(o, "select public.sc_create_group('locks', array[" + q(m) + "]::uuid[])"), g = cg.out; assert.ok(g, cg.err);
    const r0 = await one(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'first')"); assert.ok(r0.ok, g + ' ' + r0.err);
    let h, a, b;
    if (kase === 'send vs ban') {
      h = hold("select 1 from public.chat_sent where chat_id = " + q(g) + " and user_id = " + q(m)); await sleep(400);
      a = one(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'while banned')"); await sleep(400);
      b = one.apply(null, MA(g, o, m, 'ban'));
    } else if (kase === 'leave vs promote') {
      h = hold("select 1 from public.chat_reads where chat_id = " + q(g) + " and user_id = " + q(m)); await sleep(400);
      a = one(m, "select public.sc_leave(" + q(g) + ")"); await sleep(400);
      b = one.apply(null, MA(g, o, m, 'promote', '{"pin":true}'));
    } else {
      h = hold("select 1 from public.chats where id = " + q(g)); await sleep(400);
      a = one.apply(null, MA(g, o, m, 'kick')); await sleep(400);
      b = one(o, "select public.sc_group_add(" + q(g) + ", array[" + q(x) + "]::uuid[])");
    }
    const r = await Promise.all([a, b, h]); no40P01(r.slice(0, 2));
  });
  for (const kase of ['delete pinned vs send', 'react vs edit']) await step('lock order: ' + kase + ' of the same person while his store counter is busy — no deadlock (CM2)', async () => {
    const o = user(), m = user(); friends(o, m);
    admin("delete from public.sc_rate");
    const cg = await one(o, "select public.sc_create_group('locks2', array[" + q(m) + "]::uuid[])"), g = cg.out; assert.ok(g, cg.err);
    const r0 = await one(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'first') returning id"), id = r0.out; assert.ok(r0.ok, r0.err);
    admin("update public.chats set pinned_msg_id = " + id + " where id = " + q(g));
    const h = hold("select 1 from public.sc_quota where user_id = " + q(m) + " and kind = 'store'"); await sleep(400);
    const a = kase === 'delete pinned vs send' ? one(m, "select public.sc_delete_message(" + id + ")") : one(m, "select public.sc_react(" + id + ", '👍')"); await sleep(400);
    const b = kase === 'delete pinned vs send' ? one(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'second')") : one(m, "update public.messages set body = 'first, edited' where id = " + id);
    const r = await Promise.all([a, b, h]); no40P01(r.slice(0, 2));
    assert.ok(r[0].ok && r[1].ok, r[0].err + ' | ' + r[1].err);
  });
  // уборка истёкших против правки, реакции и удаления: всё заранее в одном порядке — без 40P01 (круг 46, CO1).
  // Третья сессия держит счётчик места одного из авторов: уборка встаёт посреди своих блокировок
  const bg = (sql) => new Promise((res) => { const p = execFile('psql', base.concat(['-d', DB]), { env }, (err, out, errOut) => res({ ok: !err, out: String(out).trim(), err: String(errOut) })); p.stdin.end(sql); });
  // счётчик места против факта (сообщения, реакции, профиль, свои чаты); служебные столбцы — байт-другой не в счёт
  const driftOf = (us) => admin("select string_agg(q.user_id || '=' || q.n || '/' || f.s, ' ') from public.sc_quota q join (select u, sum(b) s from (select sender_id u, octet_length(to_jsonb(m)::text) b from public.messages m where sender_id is not null union all select user_id, octet_length(to_jsonb(r)::text) from public.reactions r union all select id, octet_length((to_jsonb(p) - 'pub_prefs')::text) from public.profiles p union all select owner_id, octet_length(to_jsonb(c)::text) from public.chats c where owner_id is not null) z group by u) f on f.u = q.user_id where q.kind = 'store' and q.user_id in (" + us.map(q).join(',') + ") and abs(q.n - f.s) > 16");   // служебные столбцы (время) не считаются при смене — байт-другой не в счё;
  const exp = (g, who, body) => admin("insert into public.messages(chat_id, sender_id, body, expires_at) values (" + q(g) + ", " + q(who) + ", '" + body + "', now() - interval '5 minutes') returning id");
  for (const kase of ['edit of a reply', 'react on a reply', 'delete of a reply', 'delete elsewhere']) await step('lock order: expired purge vs ' + kase + ' — no deadlock (CO1)', async () => {
    const a = user(), b = user(), c = user(); friends(a, b); friends(a, c);
    admin("delete from public.sc_rate; delete from public.messages where expires_at is not null");
    const cg = await one(a, "select public.sc_create_group('purge', array[" + q(b) + ", " + q(c) + "]::uuid[])"), g = cg.out; assert.ok(g, cg.err);
    let h, x, rid = null;
    if (kase !== 'delete elsewhere') {
      exp(g, a, 'Y'); exp(g, b, 'X'); const m2 = exp(g, a, 'M2');
      rid = admin("insert into public.messages(chat_id, sender_id, body, reply_to) values (" + q(g) + ", " + q(b) + ", 'R', " + m2 + ") returning id");
      h = hold("select 1 from public.sc_quota where user_id = " + q(b) + " and kind = 'store'"); await sleep(400);
      x = bg('select public.sc_expired_purge(600)'); await sleep(600);
      const act = kase === 'edit of a reply' ? one(b, "update public.messages set body = 'R edited' where id = " + rid)
        : kase === 'react on a reply' ? one(a, "select public.sc_react(" + rid + ", '👍')") : one(b, "select public.sc_delete_message(" + rid + ")");
      const r = await Promise.all([x, act, h]); no40P01(r.slice(0, 2));
      assert.ok(r[0].ok && r[1].ok, r[0].err + ' | ' + r[1].err);
      assert.strictEqual(r[0].out, '3');
      assert.strictEqual(admin("select coalesce(reply_to::text, 'null') from public.messages where id = " + rid), 'null');
    } else {
      const cg2 = await one(a, "select public.sc_create_group('purge2', array[" + q(b) + "]::uuid[])"), g2 = cg2.out; assert.ok(g2, cg2.err);
      const mp = (await one(b, "insert into public.messages(chat_id, body) values (" + q(g2) + ", 'Mprime') returning id")).out; assert.ok(mp);
      assert.ok((await one(a, "select public.sc_react(" + mp + ", '👍')")).ok);
      exp(g, a, 'Y'); exp(g, c, 'Z'); exp(g, b, 'X');
      h = hold("select 1 from public.sc_quota where user_id = " + q(c) + " and kind = 'store'"); await sleep(400);
      x = bg('select public.sc_expired_purge(600)'); await sleep(600);
      const r = await Promise.all([x, one(b, "select public.sc_delete_message(" + mp + ")"), h]); no40P01(r.slice(0, 2));
      assert.ok(r[0].ok && r[1].ok, r[0].err + ' | ' + r[1].err);
      assert.strictEqual(r[0].out, '3');
    }
    // счётчик места после всего — как по факту (ничего не уплыло)
    const drift = driftOf([a, b, c]);
    assert.strictEqual(drift, '', 'store counter drifted: ' + drift);
  });
  // удаление группы против правки, реакции и удаления сообщения в ней: сообщения → чат → лимиты, как у них (круг 47).
  // Третья сессия держит счётчик места одного автора: удаление группы встаёт посреди своих блокировок
  for (const kase of ['edit', 'react', 'delete message']) await step('lock order: group delete vs ' + kase + ' in it — no deadlock (round 47)', async () => {
    const a = user(), b = user(); friends(a, b);
    admin("delete from public.sc_rate");
    const g = (await one(a, "select public.sc_create_group('gdel', array[" + q(b) + "]::uuid[])")).out; assert.ok(g);
    const [lo, hi] = [a, b].sort();   // счётчики берутся по user_id: держим старший, младший удаление уже взяло
    assert.ok((await one(lo, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'lo')")).ok);
    const mid = (await one(hi, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'hi') returning id")).out; assert.ok(mid);
    const h = hold("select 1 from public.sc_quota where user_id = " + q(hi) + " and kind = 'store'"); await sleep(400);
    const d = one(a, "select public.sc_group_delete(" + q(g) + ")"); await sleep(600);
    const x = kase === 'edit' ? one(hi, "update public.messages set body = 'hi edited' where id = " + mid)
      : kase === 'react' ? one(lo, "select public.sc_react(" + mid + ", '👍')") : one(hi, "select public.sc_delete_message(" + mid + ")");
    const r = await Promise.all([d, x, h]); no40P01(r.slice(0, 2));
    assert.ok(r[0].ok, r[0].err);
    assert.strictEqual(admin("select count(*) from public.chats where id = " + q(g)), '0');
  });
  // ворота установки не делят ключ с замком почты: почта с тем же hashtext при регистрации не морозит запросы сайта (CR1)
  await step('a sign-up whose email hashes like the setup gate does not hold up site requests (CR1)', async () => {
    const em = 'cr0q8wc6@test.local';
    assert.strictEqual(admin("select hashtext(public.email_key('" + em + "')) = hashtext('aac_setup')"), 't', 'the email still collides with the old key');
    const u1 = user(), u2 = user();
    const h = one(u1, "begin; select public.api_pre_request(); select pg_sleep(3); commit;"); await sleep(300);   // идущий запрос сайта
    const su = bg("begin; insert into auth.users(email, raw_user_meta_data) values ('" + em + "', '{\"name\":\"Cr\",\"invite\":\"TEST\"}'); select pg_sleep(2); commit;"); await sleep(300);
    const t0 = Date.now(), r = await one(u2, 'select public.api_pre_request()'), ms = Date.now() - t0;
    await Promise.all([h, su]);
    assert.ok(r.ok, r.err); assert.ok(ms < 1000, 'a site request waited ' + ms + ' ms');
  });
  // «занято» внутри функции сайта (тут — lock_timeout, класс 55) уходит в браузер как sc_err_busy с тем же кодом, без подробностей (CR4)
  await step('a lock timeout inside a site function reaches the client as sc_err_busy, same code, no details (CR4)', async () => {
    const a = user(), b = user();
    const h = bg('begin; lock table public.friend_requests in share mode; select pg_sleep(2); commit;'); await sleep(300);
    const r = await one(a, "\\set VERBOSITY verbose\nset lock_timeout = '200ms';\nselect public.sc_friend_request(" + q(b) + ')');
    await h;
    assert.ok(!r.ok && /ERROR:\s+55P03: sc_err_busy\n/.test(r.err) && !/DETAIL|HINT|canceling/.test(r.err), r.err);
  });
  // 12 МБ текста: отказ сразу, до замка строки чата — сообщение другого участника не ждёт (CW1)
  await step('a 12 MB message is refused at once and does not hold up the group (CW1)', async () => {
    const a = user(), b = user(); friends(a, b);
    admin("delete from public.sc_rate");
    const g = (await one(a, "select public.sc_create_group('cw1', array[" + q(b) + "]::uuid[])")).out;
    admin("update public.chats set banned_words = array['bad'] where id = " + q(g));
    const t1 = Date.now(), big = one(a, "insert into public.messages(chat_id, body) values (" + q(g) + ", repeat('bad я ', 2000000))");
    await sleep(400);
    const t0 = Date.now(), r = await one(b, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'hi')"), ms = Date.now() - t0;
    const x = await big, bigMs = Date.now() - t1;
    assert.ok(!x.ok && /sc_err_too_long/.test(x.err), x.err);
    assert.ok(r.ok, r.err); assert.ok(ms < 1000, 'the other member waited ' + ms + ' ms');
    assert.ok(bigMs < 1500, 'the long send took ' + bigMs + ' ms');
  });
  // две уборки сразу: вторая сразу уходит (0), первая убирает всё (CO1)
  await step('expired purge: two at once — the second returns 0 at once', async () => {
    const a = user(), b = user(); friends(a, b);
    admin("delete from public.sc_rate; delete from public.messages where expires_at is not null");
    const g = (await one(a, "select public.sc_create_group('purge3', array[" + q(b) + "]::uuid[])")).out;
    for (let i = 0; i < 5; i++) exp(g, i % 2 ? a : b, 'E' + i);
    const h = hold("select 1 from public.sc_quota where user_id = " + q(a) + " and kind = 'store'"); await sleep(400);
    const x = bg('select public.sc_expired_purge(600)'); await sleep(400);
    const y = await bg('select public.sc_expired_purge(600)');
    assert.strictEqual(y.out, '0', y.err);
    const r = await Promise.all([x, h]); assert.strictEqual(r[0].out, '5', r[0].err);
  });
  // индексы под внешние ключи (CO2): группа на 20 тыс. сообщений удаляется в пределе 5 с, уборка 500 — быстро
  await step('group with 20k messages (replies, reactions) deleted under the 5 s limit; purge of 500 is quick (CO2)', async () => {
    const a = user(), b = user(); friends(a, b);
    admin("delete from public.sc_rate; delete from public.messages where expires_at is not null");
    const g = (await one(a, "select public.sc_create_group('big', array[" + q(b) + "]::uuid[])")).out;
    admin("insert into public.messages(chat_id, sender_id, body) select " + q(g) + ", case when i % 2 = 0 then " + q(a) + "::uuid else " + q(b) + "::uuid end, 'm' || i from generate_series(1, 20000) i");
    admin("update public.messages m set reply_to = x.p from (select id, lag(id) over (order by id) p from public.messages where chat_id = " + q(g) + ") x where x.id = m.id and x.p is not null and m.id % 3 = 0");
    admin("insert into public.reactions(message_id, user_id, emoji) select id, " + q(b) + ", '👍' from public.messages where chat_id = " + q(g) + " and id % 5 = 0");
    let t = Date.now();
    const r = await one(a, "set statement_timeout = '5s'; select public.sc_group_delete(" + q(g) + ")");
    assert.ok(r.ok, r.err); console.log('       group delete: ' + (Date.now() - t) + ' ms');
    const g2 = (await one(a, "select public.sc_create_group('big2', array[" + q(b) + "]::uuid[])")).out;
    admin("insert into public.messages(chat_id, sender_id, body) select " + q(g2) + ", " + q(a) + ", 'k' || i from generate_series(1, 20000) i");
    admin("insert into public.messages(chat_id, sender_id, body, expires_at) select " + q(g2) + ", " + q(b) + ", 'e' || i, now() - interval '5 minutes' from generate_series(1, 500) i");
    admin("update public.messages m set reply_to = x.e from (select k.id, (select e.id from public.messages e where e.chat_id = " + q(g2) + " and e.expires_at is not null order by e.id offset (k.id % 500) limit 1) e from public.messages k where k.chat_id = " + q(g2) + " and k.expires_at is null and k.id % 7 = 0) x where x.id = m.id");   // ответы на истёкшие
    t = Date.now();
    const y = await bg("set statement_timeout = '2s'; select public.sc_expired_purge(500)");
    assert.strictEqual(y.out, '500', y.err); console.log('       purge of 500: ' + (Date.now() - t) + ' ms');
    assert.strictEqual(driftOf([a, b]), '', 'store counter drifted');
  });
  psql(['-d', 'postgres', '-c', 'drop database if exists ' + DB]);
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
