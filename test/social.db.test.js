/* Checks supabase/social.sql on a real local PostgreSQL with a tiny Supabase stand-in (test/sb-shim.sql).
   Every rule is tried "from the browser console": as role `authenticated` with a user id in the JWT setting.
   Run:  PGHOST=/var/tmp/scpg PGPORT=5433 node test/social.db.test.js
   (needs psql + a running server where user `postgres` can create databases) */
'use strict';
const L = (x) => String(x).replace(/\d/g, (d) => 'abcdefghij'[d]);   // имя — только буквы (круг 44, K21)
const { execFileSync } = require('child_process');
const path = require('path');
const assert = require('assert');

const DB = 'sctest_social';
const ROOT = path.join(__dirname, '..');
const base = ['-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q', '-X', '-t', '-A'];
function psql(args, input) {
  return execFileSync('psql', base.concat(args), { input: input || undefined, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
}
function admin(sql) { return psql(['-d', DB, '-c', sql]).trim(); }
/* пароль меняет сам человек: Supabase пишет журнал в той же транзакции (круг 44 — без него смена не считается) */
function upw(sql, verbose) {
  return psql(['-d', DB], (verbose ? '\\set VERBOSITY verbose\n' : '') + "begin;\ninsert into auth.audit_log_entries(payload) values ('{\"action\":\"user_updated_password\"}');\n" + sql + ";\ncommit;").trim();
}
/* run SQL as a signed-in user; returns {ok, out, err} */
function as(uid, sql) {
  const full = "set role authenticated; select set_config('request.jwt.claim.sub', '" + uid + "', false) \\g /dev/null\n" + sql;
  try { return { ok: true, out: psql(['-d', DB], full).trim() }; }
  catch (e) { return { ok: false, err: String(e.stderr || e.message) }; }
}
function ok(uid, sql) { const r = as(uid, sql); if (!r.ok) throw new Error('expected ok: ' + sql + '\n' + r.err); return r.out; }
function fails(uid, sql, code) {
  const r = as(uid, sql);
  if (r.ok) throw new Error('expected failure (' + code + '): ' + sql + '\n got: ' + r.out);
  if (code && r.err.indexOf(code) < 0) throw new Error('expected ' + code + ' for: ' + sql + '\n got: ' + r.err);
  return r.err;
}
/* запрещённое слово: база не пишет строку и не откатывает попытку (она в лимите сообщений, круг 44 CM1) */
function refused(uid, sql) {
  const r = as(uid, sql + ' returning id');
  if (!r.ok || r.out !== '') throw new Error('expected a silent refusal: ' + sql + '\n got: ' + (r.ok ? r.out : r.err));
}

let passed = 0, failed = 0;
function step(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e.message).split('\n').slice(0, 5).join('\n       ')); }
}

psql(['-d', 'postgres', '-c', 'drop database if exists ' + DB]);
psql(['-d', 'postgres', '-c', 'create database ' + DB]);
psql(['-d', DB, '-f', path.join(ROOT, 'test/sb-shim.sql')]);
admin("set client_min_messages = warning");
execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/schema.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
admin("update public.app_secrets set value = 'TEST' where key = 'invite_code'");
admin("update public.app_secrets set value = '' where key = 'email_domains'");   // тестовые адреса @x.y

const U = {};
['a', 'b', 'c', 'd'].forEach(function (n) {
  U[n] = admin("insert into auth.users(email, raw_user_meta_data) values ('" + n + "@x.y', '{\"name\":\"" + n.toUpperCase() + "\",\"invite\":\"TEST\"}') returning id");
});
const A = U.a, B = U.b, C = U.c, D = U.d;
const rpc = (fn, args) => 'select public.' + fn + '(' + args + ')';
const q = (s) => "'" + s + "'";

console.log('social.sql on PostgreSQL');
step('sql file loads twice (idempotent)', function () {
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
});
step('direct writes to friendship tables are refused', function () {
  fails(A, "insert into public.friendships(user_a, user_b) values (least(" + q(A) + "::uuid," + q(B) + "::uuid), greatest(" + q(A) + "::uuid," + q(B) + "::uuid))", 'permission denied');
  fails(A, "insert into public.friend_requests(from_id, to_id) values (" + q(B) + "," + q(A) + ")", 'permission denied');
  fails(A, "insert into public.user_marks(owner_id, target_id) values (" + q(B) + "," + q(A) + ")", 'permission denied');
});
step('friend request → notification → accept', function () {
  assert.strictEqual(ok(A, rpc('sc_friend_request', q(B))), 'outgoing');
  assert.strictEqual(ok(B, "select count(*) from public.sc_notifications where kind = 'request'"), '1');
  assert.strictEqual(ok(C, "select count(*) from public.friend_requests"), '0', 'C must not see A→B request');
  assert.strictEqual(ok(B, rpc('sc_friend_accept', q(A))), 'friend');
  assert.strictEqual(ok(A, "select count(*) from public.sc_notifications where kind = 'accepted'"), '1');
  assert.strictEqual(ok(A, "select count(*) from public.friendships"), '1');
});
step('cannot accept a request that was never sent', function () { fails(C, rpc('sc_friend_accept', q(A)), 'sc_err_no_request'); });
step('crossing requests become friendship', function () {
  ok(A, rpc('sc_friend_request', q(C)));
  assert.strictEqual(ok(C, rpc('sc_friend_request', q(A))), 'friend');
  ok(A, rpc('sc_friend_request', q(D))); ok(D, rpc('sc_friend_accept', q(A)));
  ok(B, rpc('sc_friend_request', q(C))); ok(C, rpc('sc_friend_accept', q(B)));
});
step('blocked user cannot send request', function () {
  ok(D, rpc('sc_block', q(B) + ', true'));
  fails(B, rpc('sc_friend_request', q(D)), 'sc_err_blocked');
  assert.strictEqual(ok(B, "select count(*) from public.user_marks"), '0', 'B cannot see that D blocked him');
});
step('direct chat only between friends, and not when blocked', function () {
  fails(B, rpc('sc_open_direct', q(D)), 'sc_err_not_friends');
  const cid = ok(A, rpc('sc_open_direct', q(B)));
  assert.ok(/^[0-9a-f-]{36}$/.test(cid));
  assert.strictEqual(ok(B, rpc('sc_open_direct', q(A))), cid, 'same chat for both');
  assert.strictEqual(ok(C, "select count(*) from public.chats where id = " + q(cid)), '0', 'non-member cannot see chat');
  ok(A, "insert into public.messages(chat_id, body) values (" + q(cid) + ", 'שלום 👋 привет')");
  fails(C, "insert into public.messages(chat_id, body) values (" + q(cid) + ", 'spy')", 'sc_err_not_member');
  // sender is forced to the caller
  ok(B, "insert into public.messages(chat_id, sender_id, body) values (" + q(cid) + ", " + q(A) + ", 'forged')");
  assert.strictEqual(ok(A, "select count(*) from public.messages where chat_id = " + q(cid) + " and body = 'forged' and sender_id = " + q(B)), '1');
  const old = ok(B, "insert into public.messages(chat_id, body) values (" + q(cid) + ", 'before block') returning id");
  ok(A, rpc('sc_block', q(B) + ', true'));
  fails(B, "insert into public.messages(chat_id, body) values (" + q(cid) + ", 'hey')", 'sc_err_blocked');
  fails(B, "update public.messages set body = 'rewritten' where id = " + old, 'sc_err_blocked');
  ok(A, rpc('sc_block', q(B) + ', false'));
  ok(B, "update public.messages set body = 'edited after unblock' where id = " + old);
  ok(B, "insert into public.messages(chat_id, body) values (" + q(cid) + ", 'back')");
  ok(A, rpc('sc_friend_remove', q(B)));
  fails(B, "insert into public.messages(chat_id, body) values (" + q(cid) + ", 'hey')", 'sc_err_not_friends');
  assert.strictEqual(ok(A, "select removed from public.user_marks where target_id = " + q(B)), 't');
  ok(A, rpc('sc_friend_restore', q(B)));
  ok(B, "insert into public.messages(chat_id, body) values (" + q(cid) + ", 'friends again')");
});
step('system messages cannot be forged; edits only change text', function () {
  const cid = ok(A, rpc('sc_open_direct', q(B)));
  fails(A, "insert into public.messages(chat_id, kind, body) values (" + q(cid) + ", 'system', '{}')", 'sc_err_no_rights');
  const mid = ok(A, "insert into public.messages(chat_id, body) values (" + q(cid) + ", 'typo') returning id");
  fails(A, "update public.messages set chat_id = chat_id where id = " + mid, 'permission denied');
  ok(A, "update public.messages set body = 'fixed' where id = " + mid);
  assert.strictEqual(ok(A, "select body || '|' || (edited_at is not null) from public.messages where id = " + mid), 'fixed|true');
  assert.strictEqual(ok(B, "update public.messages set body = 'hacked' where id = " + mid + " returning id"), '', 'B cannot edit A message');
  fails(B, rpc('sc_delete_message', mid), 'sc_err_no_rights');
  ok(B, rpc('sc_react', mid + ", '❤️'"));
  assert.strictEqual(ok(A, "select emoji from public.reactions where message_id = " + mid), '❤️');
  ok(A, rpc('sc_delete_message', mid));
  assert.strictEqual(ok(B, "select deleted::text || coalesce(body, '-') from public.messages where id = " + mid), 'true-');
});
let G;
step('group: only friends, max 50, owner rights', function () {
  fails(B, rpc('sc_create_group', "'Spies', array[" + q(D) + "]::uuid[]"), 'sc_err_not_friends');
  G = ok(A, rpc('sc_create_group', "'Study 🧠', array[" + q(B) + "," + q(C) + "]::uuid[]"));
  assert.strictEqual(ok(B, "select count(*) from public.chat_members where chat_id = " + q(G)), '3');
  assert.strictEqual(ok(D, "select count(*) from public.chat_members where chat_id = " + q(G)), '0');
  const many = []; for (let i = 0; i < 50; i++) many.push("gen_random_uuid()");
  fails(A, rpc('sc_create_group', "'Big', array[" + many.join(',') + "]::uuid[]"), 'sc_err_group_full');
  fails(B, "update public.chats set only_admins = true where id = " + q(G) + " returning id", 'permission denied');
  fails(B, rpc('sc_group_update', q(G) + ", '{\"only_admins\": true}'"), 'sc_err_no_rights');
});
step('group: only admins can write', function () {
  ok(A, rpc('sc_group_update', q(G) + ", '{\"only_admins\": true}'"));
  fails(B, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'hi')", 'sc_err_only_admins');
  ok(A, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'admin speaks')");
  ok(A, rpc('sc_group_update', q(G) + ", '{\"only_admins\": false}'"));
  ok(B, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'hi')");
});
step('group: banned words (any case, any language) on send and edit', function () {
  ok(A, rpc('sc_group_update', q(G) + ", '{\"banned_words\": [\"Spoiler\", \"קללה\"]}'"));
  const day = () => admin("select coalesce((select n || '/' || (select n from public.sc_quota where user_id = " + q(B) + " and kind = 'msg_bytes') from public.sc_quota where user_id = " + q(B) + " and kind = 'msgday'), '-')");
  const d0 = day();
  refused(B, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'big SPOILER here')");
  refused(B, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'זו קללה')");
  assert.strictEqual(day(), d0, 'a refused send does not spend the day counters (CU2)');
  const mid = ok(C, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'clean') returning id");
  fails(C, "update public.messages set body = 'spoiler!' where id = " + mid, 'sc_err_banned_word');
  ok(A, rpc('sc_group_update', q(G) + ", '{\"banned_words\": []}'"));
});
step('group: slow mode (members only), admins exempt', function () {
  ok(A, rpc('sc_group_update', q(G) + ", '{\"slow_sec\": 30}'"));
  const e = fails(B, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'second')", 'sc_err_slow');
  assert.ok(/HINT:\s+\d+/.test(e), 'hint carries seconds left');
  ok(A, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'a1')");
  ok(A, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'a2')");
  ok(A, rpc('sc_group_update', q(G) + ", '{\"slow_sec\": 0}'"));
});
step('group: member permissions (text, links, stickers, photos, reactions)', function () {
  admin("insert into storage.objects(bucket_id, name) values ('chat', " + q(G + '/' + B + '/x.jpg') + "), ('chat', " + q(G + '/' + C + '/x.jpg') + ")");   // фото уже загружено
  ok(A, rpc('sc_group_update', q(G) + ", '{\"p_links\": false, \"p_stickers\": false, \"p_photos\": false, \"p_reactions\": false}'"));
  fails(B, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'see https://evil.example')", 'sc_err_no_links');
  fails(B, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'go to https://site.com now')", 'sc_err_no_links');
  fails(B, "insert into public.messages(chat_id, kind, body) values (" + q(G) + ", 'sticker', '🦊')", 'sc_err_no_stickers');
  fails(B, "insert into public.messages(chat_id, kind, media_path) values (" + q(G) + ", 'photo', " + q(G + '/' + B + '/x.jpg') + ")", 'sc_err_no_photos');
  const mid = ok(A, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'react to me') returning id");
  fails(B, rpc('sc_react', mid + ", '👍'"), 'sc_err_no_reactions');
  ok(A, rpc('sc_group_update', q(G) + ", '{\"p_text\": false}'"));
  fails(C, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'text')", 'sc_err_no_text');
  ok(A, rpc('sc_group_update', q(G) + ", '{\"p_text\": true, \"p_links\": true, \"p_stickers\": true, \"p_photos\": true, \"p_reactions\": true}'"));
  ok(B, "insert into public.messages(chat_id, kind, media_path) values (" + q(G) + ", 'photo', " + q(G + '/' + B + '/x.jpg') + ")");
  fails(B, "insert into public.messages(chat_id, kind, media_path) values (" + q(G) + ", 'photo', " + q(G + '/' + C + '/x.jpg') + ")", 'sc_err_generic');
});
step('group: restrict until date, ban, admins rights', function () {
  fails(B, rpc('sc_member_action', q(G) + ", " + q(C) + ", 'restrict', (now() + interval '1 hour')::text, '{}'"), 'sc_err_no_rights');
  ok(A, rpc('sc_member_action', q(G) + ", " + q(B) + ", 'promote', null, '{\"ban\": true, \"delete\": true}'"));
  fails(B, rpc('sc_member_action', q(G) + ", " + q(C) + ", 'promote', null, '{\"info\": true}'"), 'sc_err_no_rights');
  ok(B, rpc('sc_member_action', q(G) + ", " + q(C) + ", 'restrict', (now() + interval '1 hour')::text, '{}'"));
  fails(C, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'muted?')", 'sc_err_restricted');
  ok(B, rpc('sc_member_action', q(G) + ", " + q(C) + ", 'unrestrict', null, '{}'"));
  ok(C, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'free')");
  fails(B, rpc('sc_member_action', q(G) + ", " + q(A) + ", 'kick', null, '{}'"), 'sc_err_owner');
  const cm = ok(C, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'delete me') returning id");
  ok(B, rpc('sc_delete_message', cm));
  ok(B, rpc('sc_member_action', q(G) + ", " + q(C) + ", 'ban', null, '{}'"));
  assert.strictEqual(ok(C, "select count(*) from public.messages where chat_id = " + q(G)), '0', 'banned user no longer reads');
  ok(A, rpc('sc_member_action', q(G) + ", " + q(B) + ", 'demote', null, '{}'"));
  assert.strictEqual(ok(B, rpc('sc_group_add', q(G) + ", array[" + q(C) + "]::uuid[]")), '0');   // plain member cannot lift a ban, and is not told about it (BI5)
  ok(A, rpc('sc_group_add', q(G) + ", array[" + q(C) + "]::uuid[]"));   // owner can lift ban by adding
  fails(A, rpc('sc_leave', q(G)), 'sc_err_owner');
});
step('auto-delete: expires_at set, admins excluded with scope, expired hidden', function () {
  ok(A, rpc('sc_group_update', q(G) + ", '{\"autodel_sec\": 3600, \"autodel_scope\": \"except_admins\"}'"));
  const m1 = ok(C, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'temp') returning id");
  const m2 = ok(A, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'stays') returning id");
  assert.strictEqual(admin("select (expires_at is not null)::text from public.messages where id = " + m1), 'true');
  assert.strictEqual(admin("select (expires_at is null)::text from public.messages where id = " + m2), 'true');
  admin("select set_config('sc.internal', '1', false); update public.messages set expires_at = now() - interval '1 second' where id = " + m1);
  assert.strictEqual(ok(C, "select count(*) from public.messages where id = " + m1), '0');
  ok(A, rpc('sc_group_update', q(G) + ", '{\"autodel_sec\": 0}'"));
});
step('chat list + unread counter + mark read', function () {
  const list = JSON.parse(ok(C, rpc('sc_my_chats', '')));
  const g = list.filter(function (x) { return x.id === G; })[0];
  assert.ok(g && g.kind === 'group' && g.member_count === 3, JSON.stringify(g));
  ok(A, "insert into public.messages(chat_id, body) values (" + q(G) + ", 'new for C')");
  const g2 = JSON.parse(ok(C, rpc('sc_my_chats', ''))).filter(function (x) { return x.id === G; })[0];
  assert.ok(g2.unread >= 1, 'unread ' + g2.unread);
  ok(C, rpc('sc_mark_read', q(G)));
  const g3 = JSON.parse(ok(C, rpc('sc_my_chats', ''))).filter(function (x) { return x.id === G; })[0];
  assert.strictEqual(g3.unread, 0);
});
step('locked styles cannot be saved from the console', function () {
  fails(B, "update public.profiles set prefs = '{\"nickStyle\":\"celestial\"}' where id = " + q(B), 'sc_err_locked');
  ok(B, "update public.profiles set prefs = '{\"nickStyle\":\"accent\",\"bubbleStyle\":\"soft\",\"chatBg\":\"dots\"}' where id = " + q(B));
  fails(B, "update public.profiles set xp = 99999 where id = " + q(B), 'permission denied');
});
step('storage: only members read, upload only into own folder', function () {
  ok(B, "insert into storage.objects(bucket_id, name) values ('chat', " + q(G + '/' + B + '/p.jpg') + ")");
  fails(B, "insert into storage.objects(bucket_id, name) values ('chat', " + q(G + '/' + A + '/p.jpg') + ")", 'row-level security');
  fails(D, "insert into storage.objects(bucket_id, name) values ('chat', " + q(G + '/' + D + '/p.jpg') + ")", 'sc_err_not_member');   // причина словами (K7)
  assert.strictEqual(ok(D, "select count(*) from storage.objects where bucket_id = 'chat'"), '0');
  assert.strictEqual(ok(C, "select count(*) from storage.objects where bucket_id = 'chat' and name = " + q(G + '/' + B + '/p.jpg')), '0', 'not sent yet: only its author (BN1)');
  assert.strictEqual(ok(B, "select count(*) from storage.objects where bucket_id = 'chat' and name = " + q(G + '/' + B + '/p.jpg')), '1');
  admin("insert into public.messages(chat_id, sender_id, kind, media_path) values (" + q(G) + ", " + q(B) + ", 'photo', " + q(G + '/' + B + '/p.jpg') + ")");
  assert.strictEqual(ok(C, "select count(*) from storage.objects where bucket_id = 'chat' and name = " + q(G + '/' + B + '/p.jpg')), '1', 'sent: members read');
});
step('public stats show only counts; internal helpers are not callable', function () {
  admin("insert into public.progress(user_id, key, points) values (" + q(B) + ", 'read:x', 10), (" + q(B) + ", 'solve:y', 20), (" + q(B) + ", 'solve:z', 20)");
  const s = JSON.parse(ok(A, rpc('sc_public_stats', q(B))));
  assert.strictEqual(s.read, 1); assert.strictEqual(s.solved, 2);
  fails(A, rpc('sc_are_friends', q(A) + ',' + q(B)), 'permission denied');
  fails(A, rpc('sc_blocked_either', q(A) + ',' + q(D)), 'permission denied');
  fails(A, rpc('sc_system', q(G) + ',' + q(A) + ", 'created', null"), 'permission denied');
});
step('support chat: any user ↔ admins, no friendship needed', function () {
  const sid = ok(D, rpc('sc_support_open', ''));
  assert.strictEqual(ok(D, rpc('sc_support_open', '')), sid, 'same thread');
  ok(D, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'button broken')");
  assert.strictEqual(ok(A, "select count(*) from public.messages where chat_id = " + q(sid)), '1', 'admin A (first user) reads it');
  ok(A, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'fixed, thanks')");
  assert.strictEqual(ok(B, "select count(*) from public.chats where id = " + q(sid)), '0', 'other users do not see it');
  fails(D, rpc('sc_pin_message', q(sid) + ', null'), 'sc_err_no_rights');
});
step('signup only with @gmail.com / @mail.ru (when set); email change too', function () {
  admin("update public.app_secrets set value = 'gmail.com, mail.ru' where key = 'email_domains'");
  const ins = (e) => "insert into auth.users(email, raw_user_meta_data) values ('" + e + "', '{\"name\":\"X\",\"invite\":\"TEST\"}') returning id";
  let err = ''; try { admin(ins('dom1@yahoo.com')); } catch (e) { err = String(e.stderr || e.message); }
  assert(/bad_email_domain/.test(err), 'yahoo refused: ' + err);
  err = ''; try { admin(ins('dom2@gmail.com.evil.io')); } catch (e) { err = String(e.stderr || e.message); }
  assert(/bad_email_domain/.test(err), 'lookalike refused');
  const g = admin(ins('Dom3@GMail.com')); assert(g, 'gmail ok (any case)');
  const m = admin(ins('dom4@mail.ru')); assert(m, 'mail.ru ok');
  err = ''; try { admin("update auth.users set email = 'dom3@outlook.com' where id = '" + g + "'"); } catch (e) { err = String(e.stderr || e.message); }
  assert(/bad_email_domain/.test(err), 'change to outlook refused');
  admin("update auth.users set email = 'dom3b@mail.ru' where id = '" + g + "'");
  admin("delete from auth.users where id in ('" + g + "', '" + m + "')");
  admin("update public.app_secrets set value = '' where key = 'email_domains'");
});
step('guest problem report: anon can send, limits, nobody but admin reads it', function () {
  const anon = (sql) => { try { return { ok: true, out: psql(['-d', DB], 'set role anon;\n' + sql).trim() }; } catch (e) { return { ok: false, err: String(e.stderr || e.message) }; } };
  const r = anon("select public.report_issue_guest('{\"type\":\"user\",\"text\":\"cannot sign up\",\"email\":\"g@gmail.com\"}'::jsonb)");
  assert(r.ok, r.err); const id = r.out;
  assert.strictEqual(admin("select info->>'type' || '|' || coalesce(user_id::text, 'null') from public.issues where id = " + id), 'guest|null');
  assert(!anon("select count(*) from public.issues").ok || anon("select count(*) from public.issues").out === '0', 'anon reads nothing');
  assert.strictEqual(ok(B, "select count(*) from public.issues where id = " + id), '0', 'student does not see guest report');
  assert.strictEqual(ok(A, "select count(*) from public.issues where id = " + id), '1', 'admin sees it');
  const odd = anon("select public.report_issue_guest('{\"err\":{\"x\":1},\"where\":[1],\"role\":\"admin\",\"text\":\"t\",\"images\":[\"javascript:x\",\"data:image/png;base64,AA\",5]}'::jsonb)");
  assert(odd.ok, odd.err);
  assert.strictEqual(admin("select (info - 'type')::text from public.issues where id = " + odd.out), '{"text": "t", "images": ["data:image/png;base64,AA"]}', 'only known text fields and data:image pictures are kept');
  const big = anon("select public.report_issue_guest(jsonb_build_object('text', repeat('x', 1700000)))");
  assert(!big.ok && /report_too_big/.test(big.err), 'too big refused');
  // one address (IP): 5 per hour, then refused; another address still works
  const fromIp = (ip, txt) => anon("select set_config('request.headers', '{\"cf-connecting-ip\":\"" + ip + "\"}', false) \\g /dev/null\nselect public.report_issue_guest('{\"text\":\"" + txt + "\"}'::jsonb)");
  for (let i = 0; i < 5; i++) { const x = fromIp('1.2.3.4', 'ip' + i); assert(x.ok, x.err); }
  const ipOver = fromIp('1.2.3.4', 'ip6');
  assert(!ipOver.ok && /too_many_reports/.test(ipOver.err), '6th from one address refused');
  assert(fromIp('5.6.7.8', 'other').ok, 'other address still works');
  assert.strictEqual(admin("select count(*) from public.issues where src is not null and info::text like '%1.2.3.4%'"), '0', 'IP not stored in clear');
  // whole site: 30 per hour (2 + 6 so far)
  for (let i = 0; i < 22; i++) assert(anon("select public.report_issue_guest('{\"text\":\"n" + i + "\"}'::jsonb)").ok);
  const over = anon("select public.report_issue_guest('{\"text\":\"one too many\"}'::jsonb)");
  assert(!over.ok && /too_many_reports/.test(over.err), '31st in an hour refused');
  const ins = anon("insert into public.issues(info) values ('{\"text\":\"direct\"}')");
  assert(!ins.ok, 'anon cannot insert directly');
  admin("delete from public.issues where user_id is null");
});
step('security 03.11: drafts total size, prefs size, message chat id hidden from strangers', function () {
  const chunk = "jsonb_build_object('s', repeat('x', 390000))";
  let err = '';
  for (let i = 0; i < 40 && !err; i++) { const r = as(B, "insert into public.drafts(key, data) values ('big" + i + "', " + chunk + ")"); if (!r.ok) err = r.err; }
  assert(/too_many_drafts/.test(err), 'drafts over ~15 MB refused: ' + err.slice(0, 200));
  admin("delete from public.drafts where key like 'big%'");
  fails(B, "update public.profiles set prefs = jsonb_build_object('x', repeat('y', 9000)) where id = '" + B + "'", 'sc_err_generic');   // без сырой ошибки базы (K4)
  const mid = admin("select id from public.messages order by id limit 1");
  if (mid) {
    const cid = admin("select chat_id from public.messages where id = " + mid);
    const members = admin("select string_agg(user_id::text, ',') from public.chat_members where chat_id = '" + cid + "'");
    const outsider = [A, B, C].filter(u => members.indexOf(u) < 0)[0];
    // открыта снова для старой политики реакций (откат, круг 16 AH1), но чужой чат не выдаёт
    if (outsider) assert.strictEqual(ok(outsider, "select coalesce(public.sc_msg_chat(" + mid + ")::text, 'null')"), 'null');
  }
});
step('presence: sc_seen marks me, sc_presence shows others, not to blocked people, not to anon', function () {
  ok(B, "select public.sc_seen()");
  const t1 = admin("select last_seen is not null from public.profiles where id = '" + B + "'");
  assert.strictEqual(t1, 't');
  const seen = ok(C, "select count(*) from public.sc_presence(array['" + B + "'::uuid])");
  assert.strictEqual(seen, '1');
  const anon = (() => { try { psql(['-d', DB], "set role anon;\nselect public.sc_presence(array['" + B + "'::uuid]);"); return 'ran'; } catch (e) { return String(e.stderr || e.message); } })();
  assert(/permission denied/.test(anon), 'anon refused: ' + anon.slice(0, 120));
  admin("insert into public.user_marks(owner_id, target_id, blocked) values ('" + B + "', '" + D + "', true) on conflict (owner_id, target_id) do update set blocked = true");
  assert.strictEqual(ok(D, "select count(*) from public.sc_presence(array['" + B + "'::uuid])"), '0', 'blocked person does not see it');
  admin("update public.user_marks set blocked = false where owner_id = '" + B + "' and target_id = '" + D + "'");
});
step('admin: invite code get/set, only for admin', function () {
  assert.strictEqual(ok(A, rpc('admin_invite_get', '')), 'TEST');
  fails(B, rpc('admin_invite_get', ''), 'not_admin');
  fails(B, rpc('admin_invite_set', "'HACKED-123'"), 'not_admin');
  fails(A, rpc('admin_invite_set', "'abc'"), 'bad_invite');
  ok(A, rpc('admin_invite_set', "'NEW-CODE-2026'"));
  assert.strictEqual(admin("select value from public.app_secrets where key = 'invite_code'"), 'NEW-CODE-2026');
  let err = '';
  try { admin("insert into auth.users(email, raw_user_meta_data) values ('z@x.y', '{\"name\":\"Z\",\"invite\":\"TEST\"}')"); } catch (e) { err = String(e.stderr || e.message); }
  assert.ok(/invalid_invite/.test(err), 'old code no longer works: ' + err);
  // телефон пишет первую букву большой, лишний пробел: код всё равно подходит (10.12)
  admin("insert into auth.users(email, raw_user_meta_data) values ('z2@x.y', '{\"name\":\"Z\",\"invite\":\" New-code-2026 \"}')");
  admin("update public.app_secrets set value = 'TEST' where key = 'invite_code'");
admin("update public.app_secrets set value = '' where key = 'email_domains'");   // тестовые адреса @x.y
});
step('admin: ban blocks everything, unban restores; users cannot ban or unban themselves', function () {
  fails(B, rpc('admin_ban', q(C) + ', true'), 'not_admin');
  fails(A, rpc('admin_ban', q(A) + ', true'), 'ban_self');
  fails(B, "update public.profiles set banned = false where id = " + q(B), 'permission denied');
  admin("insert into auth.sessions(user_id) values (" + q(C) + ")");
  ok(A, rpc('admin_ban', q(C) + ', true'));
  assert.strictEqual(admin("select banned_until > now() from auth.users where id = " + q(C)), 't');
  assert.strictEqual(admin("select count(*) from auth.sessions where user_id = " + q(C)), '0');
  fails(C, rpc('sc_friend_request', q(D)), 'sc_err_banned');
  assert.strictEqual(ok(C, "select count(*) from public.messages"), '0', 'banned reads no chats');
  fails(C, "insert into public.issues(info) values ('{}')", 'row-level security');
  fails(C, "select public.award('read:x')", 'banned');
  fails(C, "update public.profiles set banned = false where id = " + q(C), 'permission denied');
  ok(A, rpc('admin_ban', q(C) + ', false'));
  assert.strictEqual(admin("select banned_until is null from auth.users where id = " + q(C)), 't');
  assert.ok(Number(ok(C, "select count(*) from public.chats")) > 0, 'after unban C sees chats again');
});
step('drafts: own rows only, upsert works, limit counts only new keys', function () {
  ok(B, "insert into public.drafts(user_id, key, data) values (" + q(B) + ", 'solve:l:t1', '{\"text\":\"x\"}') on conflict (user_id, key) do update set data = excluded.data");
  ok(B, "insert into public.drafts(user_id, key, data) values (" + q(B) + ", 'solve:l:t1', '{\"text\":\"y\"}') on conflict (user_id, key) do update set data = excluded.data");
  assert.strictEqual(ok(B, "select data->>'text' from public.drafts"), 'y');
  assert.strictEqual(ok(D, "select count(*) from public.drafts"), '0', 'D does not see B drafts');
  fails(D, "insert into public.drafts(user_id, key, data) values (" + q(B) + ", 'k', '{}')", 'row-level security');
  ok(D, "update public.drafts set data = '{}' where user_id = " + q(B));
  assert.strictEqual(admin("select data->>'text' from public.drafts where user_id = " + q(B)), 'y', 'D cannot change B drafts');
});
step('hardening: push endpoint allowlist, issue limits, award catalog', function () {
  // подписки пишет только функция push (service_role, круг 13 AA2): проверки базы те же
  assert.throws(function () { admin("insert into public.push_subs(endpoint, user_id, p256dh, auth) values ('http://127.0.0.1:9/x', " + q(B) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA')"); }, /push_subs_endpoint_ok/);
  assert.throws(function () { admin("insert into public.push_subs(endpoint, user_id, p256dh, auth) values ('https://fcm.googleapis.com.evil.io/x', " + q(B) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA')"); }, /push_subs_endpoint_ok/);
  admin("insert into public.push_subs(endpoint, user_id, p256dh, auth) values ('https://fcm.googleapis.com/fcm/send/abc', " + q(B) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA')");
  for (let i = 0; i < 12; i++) admin("insert into public.push_subs(endpoint, user_id, p256dh, auth) values ('https://fcm.googleapis.com/fcm/send/n" + i + "', " + q(B) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA')");
  assert.strictEqual(admin("select count(*) from public.push_subs where user_id = " + q(B)), '10', 'max 10 devices');
  fails(B, "insert into public.issues(info) values (jsonb_build_object('t', repeat('x', 5000000)))", 'sc_err_generic');
  for (let i = 0; i < 10; i++) ok(D, "insert into public.issues(info) values ('{\"t\":1}')");
  fails(D, "insert into public.issues(info) values ('{\"t\":1}')", 'too_many_reports');
  // empty catalog: nothing is awarded (fail closed, 28.12)
  fails(B, "select public.award('read:any-lesson')", 'bad_key');
  admin("insert into public.award_keys(key) values ('read:math-2026-11-01'), ('solve:math-2026-11-01:t1')");
  fails(B, "select public.award('read:forged-1')", 'bad_key');
  fails(B, "select public.award('solve:math-2026-11-01:fake')", 'bad_key');
  ok(B, "select public.award('solve:math-2026-11-01:t1', 'solve', 0)");
  ok(B, "select public.award('download:math-2026-11-01:ru')");
  fails(B, "select public.award('download:math-2026-11-01:xx')", 'bad_key');
  fails(B, "select count(*) from public.award_keys", 'permission denied');
});
step('anti-spam 04.11: messages, edits, reactions, requests, groups, uploads, avatars', function () {
  const cid = ok(A, rpc('sc_open_direct', q(C)));
  // 10 messages in a row are fine, the 11th right away is refused with a wait time
  ok(C, "do $x$ begin for i in 1..10 loop insert into public.messages(chat_id, body) values (" + q(cid) + ", 'm' || i); end loop; end $x$");
  const e = fails(C, "insert into public.messages(chat_id, body) values (" + q(cid) + ", 'm11')", 'sc_err_rate');
  assert.ok(/HINT:\s+[0-9]+/.test(e), 'hint with seconds: ' + e);
  // the other person is not affected
  ok(A, "insert into public.messages(chat_id, body) values (" + q(cid) + ", 'still fine')");
  // after the wait it works again (simulate time passing)
  admin("update public.sc_rate set at = at - interval '10 seconds' where user_id = " + q(C) + " and kind = 'msg'");
  ok(C, "insert into public.messages(chat_id, body) values (" + q(cid) + ", 'after wait')");
  // edits
  const mid = ok(C, "select id from public.messages where chat_id = " + q(cid) + " and body = 'after wait'");
  ok(C, "do $x$ begin for i in 1..10 loop update public.messages set body = 'e' || i where id = " + mid + "; end loop; end $x$");
  fails(C, "update public.messages set body = 'e11' where id = " + mid, 'sc_err_rate');
  // reactions
  ok(A, "do $x$ begin for i in 1..20 loop perform public.sc_react(" + mid + ", case when i % 2 = 0 then '👍' else '❤️' end); end loop; end $x$");
  fails(A, rpc('sc_react', mid + ", '👀'"), 'sc_err_rate');
  // friend requests: burst of 10
  admin("insert into public.sc_rate(user_id, kind, tokens) values (" + q(D) + ", 'friend', 0.5)");
  fails(D, rpc('sc_friend_request', q(C)), 'sc_err_rate');
  // groups: 3 in a row for a student (A is the site admin — more, round 53)
  admin("delete from public.sc_rate where kind = 'group'");
  ok(C, "do $x$ begin for i in 1..3 loop perform public.sc_create_group('g' || i, array[" + q(A) + "]::uuid[]); end loop; end $x$");
  fails(C, rpc('sc_create_group', "'g4', array[" + q(A) + "]::uuid[]"), 'sc_err_rate');
  // nobody can read or reset the counters, nor call the helper directly
  fails(C, "select count(*) from public.sc_rate", 'permission denied');
  fails(C, "delete from public.sc_rate", 'permission denied');
  fails(C, "select public.sc_rate_take('msg', 1000, 0.001)", 'permission denied');
  // chat files: 60 per hour
  admin("set session_replication_role = replica; insert into storage.objects(bucket_id, name) select 'chat', " + q(cid + '/' + C + '/f') + " || g from generate_series(1, 60) g");   // уже лежащие файлы (без счётчика)
  fails(C, "insert into storage.objects(bucket_id, name) values ('chat', " + q(cid + '/' + C + '/x.jpg') + ")", 'sc_err_upload_rate');
  ok(A, "insert into storage.objects(bucket_id, name) values ('chat', " + q(cid + '/' + A + '/x.jpg') + ")");
  // chat files: ~300 MB total
  admin("update storage.objects set created_at = now() - interval '2 hours', metadata = '{\"size\":6000000,\"mimetype\":\"application/pdf\"}' where name like " + q(cid + '/' + C + '/f%'));
  fails(C, "insert into storage.objects(bucket_id, name) values ('chat', " + q(cid + '/' + C + '/y.jpg') + ")", 'sc_err_upload_full');   // триггер раньше политики
  // avatars: at most 5 files in own folder
  for (let i = 0; i < 5; i++) ok(D, "insert into storage.objects(bucket_id, name) values ('avatars', " + q(D + '/avatar-' + i + '.jpg') + ")");
  fails(D, "insert into storage.objects(bucket_id, name) values ('avatars', " + q(D + '/avatar-9.jpg') + ")", 'sc_err_avatar_many');   // 5 лежат — свой текст (BA7)
});
step('account can be deleted even with messages (text, system, deleted); messages stay without author', function () {
  const E = admin("insert into auth.users(email, raw_user_meta_data) values ('del1@gmail.com', '{\"name\":\"E\",\"invite\":\"TEST\"}') returning id");
  const sid = ok(E, rpc('sc_support_open', ''));
  const m1 = ok(E, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'hi') returning id");
  ok(E, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'bye')");
  admin("select set_config('sc.internal', '1', false); insert into public.messages(chat_id, sender_id, kind, body) values (" + q(sid) + ", " + q(E) + ", 'system', 'x'); update public.messages set deleted = true where id = " + m1);
  const ma = ok(A, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'admin here') returning id");
  admin("delete from auth.users where id = " + q(E));
  assert.strictEqual(admin("select count(*) from public.profiles where id = " + q(E)), '0', 'profile gone');
  assert.strictEqual(admin("select count(*) || '|' || count(sender_id) from public.messages where chat_id = " + q(sid)), '4|1', 'messages kept, author cleared (the admin answer keeps its author)');
  fails(A, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'anyone?')", 'sc_err_no_user');   // тред удалённого больше не растёт (DJ1)
  // a normal user still cannot clear the author of a message
  fails(A, "update public.messages set sender_id = null where id = " + ma, 'permission denied');
  assert.strictEqual(admin("select sender_id from public.messages where id = " + ma), A, 'author unchanged');
  // the one-off script given to the admin for 04.11 works too (sc.internal path)
  const F = admin("insert into auth.users(email, raw_user_meta_data) values ('del2@gmail.com', '{\"name\":\"F\",\"invite\":\"TEST\"}') returning id");
  const sf = ok(F, rpc('sc_support_open', ''));
  ok(F, "insert into public.messages(chat_id, body) values (" + q(sf) + ", 'x')");
  admin("insert into storage.objects(bucket_id, name, owner) values ('avatars', " + q(F + '/a.jpg') + ", " + q(F) + ")");
  psql(['-d', DB], "begin; set local sc.internal = '1'; update storage.objects set owner = null where owner in (select id from auth.users where email in ('del2@gmail.com')); delete from auth.users where email in ('del2@gmail.com'); commit;");
  assert.strictEqual(admin("select count(*) from auth.users where id = " + q(F)), '0', 'deleted by script');
});
/* ---------- проверка безопасности 28.12 (P1–P25): каждая дыра закрыта ---------- */
let nU = 0;
function newUser(name, raw) { nU++; if (!raw) name = L(name); return admin("insert into auth.users(email, raw_user_meta_data) values ('s28u" + nU + "@x.y', '{\"name\":\"" + name + "\",\"invite\":\"TEST\"}') returning id"); }
function befriend(x, y) { ok(x, rpc('sc_friend_request', q(y))); ok(y, rpc('sc_friend_accept', q(x))); }
const P = {};
step('28.12 setup: fresh users', function () {
  ['p', 'r', 's', 't'].forEach(function (n) { P[n] = newUser('S28 ' + n); });
  befriend(P.p, P.r); befriend(P.p, P.s); befriend(P.r, P.s); befriend(P.p, P.t);
});
step('P1 award: level from the catalog, not from the browser; rate limit', function () {
  admin("insert into public.award_keys(key, lvl) values ('solve:lvl-l:t2', 2), ('solve:lvl-l:t0', 0), ('read:lvl-l', 0) on conflict (key) do update set lvl = excluded.lvl");
  assert.strictEqual(JSON.parse(ok(P.p, "select public.award('solve:lvl-l:t2', 'solve', 0)")).added, 30, '20 + 5*2 from catalog');
  assert.strictEqual(JSON.parse(ok(P.p, "select public.award('solve:lvl-l:t0', 'solve', 3)")).added, 20, 'browser level ignored');
  assert.strictEqual(JSON.parse(ok(P.p, "select public.award('solve:lvl-l:t0', 'solve', 3)")).added, 0, 'second time nothing');
  admin("insert into public.sc_rate(user_id, kind, tokens) values (" + q(P.p) + ", 'award', 0.2) on conflict (user_id, kind) do update set tokens = 0.2, at = now()");
  fails(P.p, "select public.award('read:lvl-l')", 'sc_err_rate');
  admin("delete from public.sc_rate where user_id = " + q(P.p) + " and kind = 'award'");
});
step('P2 profiles: others see only public columns; own row via me_profile(); admin list via admin_people()', function () {
  ok(P.p, "update public.profiles set prefs = '{\"title\":\"newbie\",\"nickStyle\":\"accent\",\"hwRemind\":{\"on\":false}}' where id = " + q(P.p));
  fails(P.r, "select prefs from public.profiles where id = " + q(P.p), 'permission denied');
  fails(P.r, "select last_seen from public.profiles where id = " + q(P.p), 'permission denied');
  fails(P.r, "select banned from public.profiles where id = " + q(P.p), 'permission denied');
  fails(P.r, "select * from public.profiles", 'permission denied');
  assert.strictEqual(ok(P.r, "select pub_prefs::text from public.profiles where id = " + q(P.p)), '{"title": "newbie", "nickStyle": "accent"}');
  const mine = JSON.parse(ok(P.p, "select public.me_profile()"));
  assert.ok(mine.id === P.p && mine.prefs.hwRemind && mine.banned === false && 'last_seen' in mine, JSON.stringify(mine));
  fails(P.r, "select public.admin_people()", 'not_admin');
  const all = JSON.parse(ok(A, "select public.admin_people()"));
  assert.ok(all.length > 3 && all.every(function (x) { return 'banned' in x; }));
  ok(P.p, "update public.profiles set prefs = '{}' where id = " + q(P.p));
});
step('P3 restore only within 10 minutes; later refused (the site then sends a request)', function () {
  ok(P.p, rpc('sc_friend_remove', q(P.t)));
  ok(P.p, rpc('sc_friend_restore', q(P.t)));
  ok(P.p, rpc('sc_friend_remove', q(P.t)));
  admin("update public.user_marks set removed_at = now() - interval '11 minutes' where owner_id = " + q(P.p) + " and target_id = " + q(P.t));
  fails(P.p, rpc('sc_friend_restore', q(P.t)), 'sc_err_restore_late');
  assert.strictEqual(ok(P.p, rpc('sc_friend_request', q(P.t))), 'outgoing');
  ok(P.t, rpc('sc_friend_accept', q(P.p)));
});
step('P4 banned with a still valid token: no chat list, no profile edit, no push subscription', function () {
  const x = newUser('S28 banned'); befriend(P.p, x); ok(P.p, rpc('sc_open_direct', q(x)));
  ok(A, rpc('admin_ban', q(x) + ', true'));
  assert.strictEqual(ok(x, rpc('sc_my_chats', '')), '[]');
  fails(x, "update public.profiles set prefs = '{\"p4\":1}' where id = " + q(x), 'row-level security');   // то же самое — не запись вовсе (BC2)
  fails(x, "insert into public.push_subs(endpoint, user_id, p256dh, auth) values ('https://fcm.googleapis.com/fcm/send/b28', " + q(x) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA')", 'permission denied');
  fails(x, "select public.report_issue_guest('{\"text\":\"x\"}'::jsonb)", 'bad_report');
});
step('P5 daily cap per sender: 1500 messages / ~3 MB of text', function () {
  const g = ok(P.p, rpc('sc_create_group', "'cap', array[" + q(P.r) + "]::uuid[]"));
  admin("insert into public.sc_quota(user_id, kind, n) values (" + q(P.r) + ", 'msgday', 1499) on conflict (user_id, kind) do update set n = 1499, win = now()");
  ok(P.r, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'the 1500th')");
  fails(P.r, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'one more')", 'sc_err_day_limit');
  // CT2: стёртые сообщения (уборка автоудаления, удаление) лимит не возвращают
  admin("delete from public.messages where chat_id = " + q(g) + " and sender_id = " + q(P.r));
  fails(P.r, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'after the purge')", 'sc_err_day_limit');
  // установка заводит счётчик из сообщений за сутки (первый перенос не даёт +1500), низкий старый поднимает (откат и снова
  // установка, CV1), а заведённый не сбрасывает
  const setup = () => execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  const dayN = () => admin("select n from public.sc_quota where user_id = " + q(P.r) + " and kind = 'msgday'");
  admin("delete from public.sc_quota where user_id = " + q(P.r) + " and kind = 'msgday'");
  admin("select set_config('sc.internal', '1', false); insert into public.messages(chat_id, sender_id, kind, body) select " + q(g) + ", " + q(P.r) + ", 'system', 'x' from generate_series(1, 1500)");
  setup();
  assert.strictEqual(dayN(), '1500');
  admin("update public.sc_quota set n = 3, win = now() - interval '1 hour' where user_id = " + q(P.r) + " and kind = 'msgday'");
  setup(); setup();
  assert.strictEqual(dayN(), '1500', 'a stale low counter is raised, twice the same');
  admin("delete from public.messages where chat_id = " + q(g) + " and sender_id = " + q(P.r));
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  fails(P.r, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'after setup')", 'sc_err_day_limit');
  admin("delete from public.sc_quota where user_id = " + q(P.r) + " and kind = 'msgday'");
  // байты — суточным счётчиком: почти полный → короткое ещё можно, длинное уже нет
  admin("insert into public.sc_quota(user_id, kind, n) values (" + q(P.r) + ", 'msg_bytes', 2999990) on conflict (user_id, kind) do update set n = 2999990, win = now()");
  const m = ok(P.r, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'z') returning id");
  fails(P.r, "insert into public.messages(chat_id, body) values (" + q(g) + ", repeat('z', 20))", 'sc_err_day_limit');
  // R5: правка, которая растит текст, идёт в тот же лимит; укоротить можно
  admin("update public.sc_rate set tokens = 10 where user_id = " + q(P.r));
  fails(P.r, "update public.messages set body = repeat('я', 2000) where id = " + m, 'sc_err_day_limit');
  assert.strictEqual(admin("select body from public.messages where id = " + m), 'z');
  ok(P.r, "update public.messages set body = 'y' where id = " + m);
  // окно прошло — снова можно
  admin("update public.sc_quota set win = now() - interval '25 hours' where user_id = " + q(P.r) + " and kind = 'msg_bytes'");
  ok(P.r, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'fine again')");
  P.g = g;
});
step('P6 locked frame, title and group background refused at low level', function () {
  fails(P.p, "update public.profiles set frame = 'celestial' where id = " + q(P.p), 'sc_err_locked');
  ok(P.p, "update public.profiles set frame = 'classic' where id = " + q(P.p));
  fails(P.p, "update public.profiles set prefs = '{\"title\":\"immortal\"}' where id = " + q(P.p), 'sc_err_locked');
  fails(P.p, "update public.profiles set prefs = '{\"title\":\"curious\"}' where id = " + q(P.p), 'sc_err_locked');
  ok(P.p, "update public.profiles set prefs = '{\"title\":\"newbie\"}' where id = " + q(P.p));
  fails(P.p, rpc('sc_group_update', q(P.g) + ", '{\"bg\": \"petals\"}'"), 'sc_err_locked');
  ok(P.p, rpc('sc_group_update', q(P.g) + ", '{\"bg\": \"dots\"}'"));
  ok(P.p, rpc('sc_group_update', q(P.g) + ", '{\"title\": \"cap2\", \"bg\": \"dots\"}'"));   // тот же фон с правкой названия
});
step('P7 avatar only own file in our bucket; frame known; name visible and not an admin look-alike; push ua length', function () {
  const own = 'http://127.0.0.1:54321/storage/v1/object/public/avatars/' + P.p + '/avatar-1.jpg';
  fails(P.p, "update public.profiles set avatar_url = 'https://attacker.example/track.png' where id = " + q(P.p), 'sc_err_generic');
  fails(P.p, "update public.profiles set avatar_url = " + q(own) + " where id = " + q(P.p), 'sc_err_generic');   // файла нет
  admin("insert into storage.objects(bucket_id, name, metadata) values ('avatars', " + q(P.p + '/avatar-1.jpg') + ", '{\"mimetype\":\"image/jpeg\",\"size\":1000}')");
  fails(P.p, "update public.profiles set avatar_url = " + q(own.replace(P.p + '/', P.r + '/')) + " where id = " + q(P.p), 'sc_err_generic');
  fails(P.p, "update public.profiles set avatar_url = 'data:image/png;base64,' || repeat('A', 1000) where id = " + q(P.p), 'sc_err_generic');
  // R4: адреса проекта нет (setup.html не запускали) — аватарку не принимаем вообще
  fails(P.p, "update public.profiles set avatar_url = " + q(own) + " where id = " + q(P.p), 'sc_err_generic');
  admin("insert into public.app_secrets(key, value) values ('api_url', 'http://127.0.0.1:54321') on conflict (key) do update set value = excluded.value");
  ok(P.p, "update public.profiles set avatar_url = " + q(own) + " where id = " + q(P.p));
  admin("insert into public.app_secrets(key, value) values ('api_url', 'https://proj.supabase.co') on conflict (key) do update set value = excluded.value");
  fails(P.p, "update public.profiles set avatar_url = " + q(own + '?x') + " where id = " + q(P.p), 'sc_err_generic');
  fails(P.p, "update public.profiles set avatar_url = " + q(own.replace('avatar-1', 'avatar-1x')) + " where id = " + q(P.p), 'sc_err_generic');
  admin("insert into storage.objects(bucket_id, name, metadata) values ('avatars', " + q(P.p + '/avatar-2.jpg') + ", '{\"mimetype\":\"image/jpeg\",\"size\":1000}')");
  fails(P.p, "update public.profiles set avatar_url = " + q(own.replace('avatar-1', 'avatar-2')) + " where id = " + q(P.p), 'sc_err_generic');   // другой хост
  ok(P.p, "update public.profiles set avatar_url = 'https://proj.supabase.co/storage/v1/object/public/avatars/" + P.p + "/avatar-2.jpg' where id = " + q(P.p));
  admin("delete from public.app_secrets where key = 'api_url'");
  fails(P.p, "update public.profiles set frame = '<img src=x onerror=alert(1)>' where id = " + q(P.p), 'sc_err_locked');
  fails(P.p, "update public.profiles set name = 'A' where id = " + q(P.p), 'sc_err_bad_name');   // имя админа A
  fails(P.p, "update public.profiles set name = ' a ' where id = " + q(P.p), 'sc_err_bad_name');
  fails(P.p, "update public.profiles set name = E'\\u202e\\u200b ' where id = " + q(P.p), 'sc_err_bidi');   // причина — знаки направления (CN1)
  fails(P.p, "update public.profiles set name = '...' where id = " + q(P.p), 'sc_err_');   // с круга 44 — sc_err_name_letters
  ok(P.p, "update public.profiles set name = 'Пётр Лис' where id = " + q(P.p));
  // R3: похожие на имя админа «A»: кириллица, полная ширина, математический шрифт, надстрочный знак, тег-символы;
  // невидимые целиком и «справа налево»
  ["E'\\u0410'", "'Ａ'", "'𝐀'", "E'a\\u0301'", "E'A\\U000E0020'", "E'\\u0391'", "E'\\U000E0041\\U000E0042'", "E'\\u3164\\u2800'",
   "E'\\u202Eabc'", "E'abc\\u2066'", "repeat('x', 200000)"].forEach(function (n) {
    // буквы не из списка письменностей — свой код (круг 28, BC3)
    assert.ok(/sc_err_bad_name|sc_err_name_letters|sc_err_bidi/.test(fails(P.p, "update public.profiles set name = " + n + " where id = " + q(P.p))), n);
  });
  ok(P.p, "update public.profiles set name = 'Анна' where id = " + q(P.p));
  ok(P.p, "update public.profiles set name = E'\\u05E9\\u05C1\\u05B8\\u05DC\\u05D5\\u05B9\\u05DD' where id = " + q(P.p));   // иврит с огласовками
  assert.throws(function () { admin("insert into public.push_subs(endpoint, user_id, p256dh, auth, ua) values ('https://fcm.googleapis.com/fcm/send/ua28', " + q(P.p) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA', repeat('u', 1000))"); }, /push_subs_lang_ok/);
  // регистрация с именем админа или из невидимых символов — отказ bad_name (круг 11, W5; раньше было «имя (2)»)
  for (const nm of ['A', '\\u200b\\u3164'])
    try { newUser(nm, true); assert.fail('allowed: ' + nm); } catch (e) { assert.ok(/bad_name/.test(String(e.stderr || e.message)), String(e.message)); }
});
step('P8 issues: time, resolved and src set by the database; signed-in cannot fake a guest report', function () {
  const id = ok(P.p, "insert into public.issues(info, created_at, resolved, src) values ('{\"type\":\"user\",\"text\":\"t\"}', '2000-01-01', true, 'fake') returning id");
  assert.strictEqual(admin("select (created_at > now() - interval '1 minute') || '|' || resolved || '|' || coalesce(src, '-') from public.issues where id = " + id), 'true|false|-');
  fails(P.p, "insert into public.issues(info) values ('{\"type\":\"guest\",\"text\":\"t\"}')", 'bad_report');
});
step('P9 edit only when the user could send now (restricted, only admins, no text, ex-friend, kicked)', function () {
  const g = ok(P.r, rpc('sc_create_group', "'edit', array[" + q(P.s) + "]::uuid[]"));
  const m1 = ok(P.s, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'mine') returning id");
  admin("update public.sc_rate set tokens = 10 where user_id = " + q(P.s));
  ok(P.r, rpc('sc_member_action', q(g) + ", " + q(P.s) + ", 'restrict', null, '{}'"));
  fails(P.s, "update public.messages set body = 'x' where id = " + m1, 'sc_err_restricted');
  ok(P.r, rpc('sc_member_action', q(g) + ", " + q(P.s) + ", 'unrestrict', null, '{}'"));
  ok(P.r, rpc('sc_group_update', q(g) + ", '{\"only_admins\": true}'"));
  fails(P.s, "update public.messages set body = 'x' where id = " + m1, 'sc_err_only_admins');
  ok(P.r, rpc('sc_group_update', q(g) + ", '{\"only_admins\": false, \"p_text\": false}'"));
  fails(P.s, "update public.messages set body = 'x' where id = " + m1, 'sc_err_no_text');
  ok(P.r, rpc('sc_group_update', q(g) + ", '{\"p_text\": true}'"));
  ok(P.s, "update public.messages set body = 'edited ok' where id = " + m1);
  ok(P.r, rpc('sc_member_action', q(g) + ", " + q(P.s) + ", 'kick', null, '{}'"));
  ok(P.s, "update public.messages set body = 'after kick' where id = " + m1);   // выгнанный строку уже не видит
  assert.strictEqual(admin("select body from public.messages where id = " + m1), 'edited ok');
  const dm = ok(P.r, rpc('sc_open_direct', q(P.s)));
  const m2 = ok(P.s, "insert into public.messages(chat_id, body) values (" + q(dm) + ", 'dm') returning id");
  ok(P.r, rpc('sc_friend_remove', q(P.s)));
  fails(P.s, "update public.messages set body = 'after unfriend' where id = " + m2, 'sc_err_not_friends');
  ok(P.r, rpc('sc_friend_restore', q(P.s)));
});
step('P10 sticker is emoji only: no letters, digits or link parts', function () {
  fails(P.r, "insert into public.messages(chat_id, kind, body) values (" + q(P.g) + ", 'sticker', 'phish.example')", 'sc_err_generic');
  fails(P.r, "insert into public.messages(chat_id, kind, body) values (" + q(P.g) + ", 'sticker', 'привет')", 'sc_err_generic');
  fails(P.r, "insert into public.messages(chat_id, kind, body) values (" + q(P.g) + ", 'sticker', 'a:/')", 'sc_err_generic');
  ok(P.r, "insert into public.messages(chat_id, kind, body) values (" + q(P.g) + ", 'sticker', '🦊')");
});
step('P11 (round 25) blocks between other members do not stop create/add; only my own block skips that person', function () {
  const g = ok(P.p, rpc('sc_create_group', "'blk', array[" + q(P.r) + "]::uuid[]"));
  ok(P.r, rpc('sc_block', q(P.s) + ', true'));
  assert.strictEqual(ok(P.p, rpc('sc_group_add', q(g) + ", array[" + q(P.s) + "]::uuid[]")), '1', 'member↔member block ignored');
  admin("delete from public.sc_rate where kind = 'group'");
  const g2 = ok(P.p, rpc('sc_create_group', "'blk2', array[" + q(P.r) + "," + q(P.s) + "]::uuid[]"));
  assert.strictEqual(admin("select count(*) from public.chat_members where chat_id = " + q(g2)), '3');
  ok(P.r, rpc('sc_block', q(P.s) + ', false'));
});
step('P12 guest report: last X-Forwarded-For hop counts, first one is ignored; signed-in refused', function () {
  const anon = (sql) => { try { return { ok: true, out: psql(['-d', DB], 'set role anon;\n' + sql).trim() }; } catch (e) { return { ok: false, err: String(e.stderr || e.message) }; } };
  const from = (xff, n) => anon("select set_config('request.headers', '{\"x-forwarded-for\":\"" + xff + "\"}', false) \\g /dev/null\nselect public.report_issue_guest('{\"text\":\"xff" + n + "\"}'::jsonb)");
  for (let i = 0; i < 5; i++) assert(from('10.0.0.' + i + ', 9.9.9.9', i).ok);
  const r = from('10.0.0.77, 9.9.9.9', 9);
  assert(!r.ok && /too_many_reports/.test(r.err), 'spoofed first hop does not help');
  fails(P.p, "select public.report_issue_guest('{\"text\":\"x\"}'::jsonb)", 'bad_report');
  admin("delete from public.issues where user_id is null");
});
step('P13 nits: stats hidden from blocked, no TRUNCATE, trigger functions not callable, pg_temp in search_path', function () {
  ok(P.r, rpc('sc_block', q(P.t) + ', true'));
  assert.strictEqual(ok(P.t, "select coalesce(public.sc_public_stats(" + q(P.r) + ")::text, 'none')"), 'none');
  ok(P.r, rpc('sc_block', q(P.t) + ', false'));
  fails(P.p, "truncate public.messages", 'permission denied');
  assert.strictEqual(admin("select count(*) from pg_proc where pronamespace = 'public'::regnamespace and prorettype = 'trigger'::regtype and has_function_privilege('authenticated', oid, 'execute')"), '0');
  assert.strictEqual(admin("select count(*) from pg_proc where pronamespace = 'public'::regnamespace and prosecdef and not (proconfig::text like '%pg_temp%')"), '0');
});
step('P14 own avatar folder is readable (so old files can be deleted), others are not', function () {
  admin("insert into storage.objects(bucket_id, name) values ('avatars', " + q(P.r + '/avatar-1.jpg') + ")");
  assert.strictEqual(ok(P.r, "select count(*) from storage.objects where bucket_id = 'avatars'"), '1');
  ok(P.r, "delete from storage.objects where bucket_id = 'avatars' and name = " + q(P.r + '/avatar-1.jpg'));
  assert.strictEqual(admin("select count(*) from storage.objects where name = " + q(P.r + '/avatar-1.jpg')), '0');
  assert.strictEqual(ok(P.s, "select count(*) from storage.objects where bucket_id = 'avatars' and name like " + q(P.p + '/%')), '0');
});
step('P15 push subscription language must be he/ru/en', function () {
  assert.throws(function () { admin("insert into public.push_subs(endpoint, user_id, p256dh, auth, lang) values ('https://fcm.googleapis.com/fcm/send/l28', " + q(P.p) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA', '__proto__')"); }, /push_subs_lang_ok/);
  admin("insert into public.push_subs(endpoint, user_id, p256dh, auth, lang) values ('https://fcm.googleapis.com/fcm/send/l28', " + q(P.p) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA', 'ru')");
});
step('P16 chat files: author or admin with delete right may delete; orphans listed for the sweep (service only)', function () {
  const g = ok(P.p, rpc('sc_create_group', "'files', array[" + q(P.r) + "," + q(P.s) + "]::uuid[]"));
  const f = g + '/' + P.r + '/1-a.jpg';
  admin("insert into storage.objects(bucket_id, name, created_at) values ('chat', " + q(f) + ", now() - interval '2 hours')");
  ok(P.r, "insert into public.messages(chat_id, kind, media_path) values (" + q(g) + ", 'photo', " + q(f) + ")");
  assert.strictEqual(ok(P.s, "delete from storage.objects where name = " + q(f) + " returning name"), '', 'plain member cannot');
  assert.strictEqual(admin("select count(*) from public.sc_orphan_files(500) n where n = " + q(f)), '0', 'live message → not orphan');
  const mid = admin("select id from public.messages where media_path = " + q(f));
  ok(P.p, rpc('sc_delete_message', mid));
  assert.strictEqual(admin("select count(*) from public.sc_orphan_files(500) n where n = " + q(f)), '1', 'deleted message → orphan');
  assert.strictEqual(ok(P.p, "select set_config('request.method', 'DELETE', false) \\g /dev/null\ndelete from storage.objects where name = " + q(f) + " returning name"), f, 'owner (delete right) can');
  fails(P.p, "select public.sc_orphan_files(10)", 'permission denied');
});
step('P17/R6 uploads are counted in the transaction that writes the file (trigger on storage.objects)', function () {
  assert.strictEqual(admin("select count(*) from pg_trigger where tgrelid = 'storage.objects'::regclass and tgname = 'aac_storage_quota'"), '1');
});
step('P18 + P24 bucket types: no SVG/HTML in chat, only images in avatars', function () {
  admin("insert into storage.buckets(id, name, public) values ('chat', 'chat', false) on conflict do nothing");
  psql(['-d', DB, '-f', path.join(ROOT, 'supabase/schema.sql')]); psql(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]);
  const chat = admin("select array_to_string(allowed_mime_types, ',') from storage.buckets where id = 'chat'");
  assert.ok(/image\/jpeg/.test(chat) && /application\/octet-stream/.test(chat) && !/svg|html|text\/xml|javascript/.test(chat), chat);
  assert.strictEqual(admin("select array_to_string(allowed_mime_types, ',') from storage.buckets where id = 'avatars'"), 'image/jpeg,image/png,image/webp');
});
step('P23 file message: the file must exist; its size comes from Storage and must be 0..10 MB', function () {
  fails(P.r, "insert into public.messages(chat_id, kind, media_path, file_name, file_size) values (" + q(P.g) + ", 'file', " + q(P.g + '/' + P.r + '/none.pdf') + ", 'a.pdf', 5)", 'sc_err_generic');
  admin("insert into storage.objects(bucket_id, name, metadata) values ('chat', " + q(P.g + '/' + P.r + '/real.pdf') + ", '{\"size\": 1234, \"mimetype\": \"application/pdf\"}')");
  // 20 МБ в бакет уже не попадёт (круг 4: лимит бакета для любой записи); проверяем и сообщение — как уже лежащий файл
  admin("set session_replication_role = replica; insert into storage.objects(bucket_id, name, metadata) values ('chat', " + q(P.g + '/' + P.r + '/big.pdf') + ", '{\"size\": 20000000, \"mimetype\": \"application/pdf\"}')");
  const id = ok(P.r, "insert into public.messages(chat_id, kind, media_path, file_name, file_size) values (" + q(P.g) + ", 'file', " + q(P.g + '/' + P.r + '/real.pdf') + ", 'a.pdf', -5) returning id");
  assert.strictEqual(admin("select file_size from public.messages where id = " + id), '1234');
  fails(P.r, "insert into public.messages(chat_id, kind, media_path, file_name) values (" + q(P.g) + ", 'file', " + q(P.g + '/' + P.r + '/big.pdf') + ", 'b.pdf')", 'sc_err_generic');
});
/* ---------- проверка 28.12, круг 2 (R1–R13) ---------- */
// N одновременных подключений, каждое — как вошедший пользователь; возвращает, сколько прошло
function parallel(uid, n, sqlOf) {
  const dir = execFileSync('mktemp', ['-d'], { encoding: 'utf8' }).trim();
  for (let i = 0; i < n; i++) require('fs').writeFileSync(dir + '/' + i + '.sql',
    "set role authenticated; select set_config('request.jwt.claim.sub', '" + uid + "', false) \\g /dev/null\n" + sqlOf(i) + ";\n");
  const out = execFileSync('bash', ['-c', 'for f in ' + dir + '/*.sql; do (psql ' + base.join(' ') + ' -d ' + DB + ' -f "$f" >/dev/null 2>&1 && echo ok) & done; wait'],
    { encoding: 'utf8', env: process.env });
  execFileSync('rm', ['-rf', dir]);
  return (out.match(/ok/g) || []).length;
}
step('R1 award keys: every family has one exact shape (no ":he:1" endless points)', function () {
  const x = newUser('S28 keys');
  assert.strictEqual(JSON.parse(ok(x, "select public.award('download:lvl-l:he')")).added, 5);
  ['download:lvl-l:he:1', 'download:lvl-l:he:', 'download:lvl-l:en', 'download:lvl-l', 'read:lvl-l:x', 'solve:lvl-l:t2:x', 'solve:lvl-l', 'read:lvl-l\n']
    .forEach(function (k) { fails(x, "select public.award(" + q(k) + ")", 'bad_key'); });
});
step('R2 only the site\'s own functions are callable (helpers like sc_has_banned are not)', function () {
  fails(P.p, "select public.sc_has_banned(array['a'], repeat('b', 200000))", 'permission denied');
  fails(P.p, "select public.name_key('x')", 'permission denied');
  fails(P.p, "select public.quota_take(" + q(P.p) + ", 'x', 1, 1, interval '1 hour')", 'permission denied');
  fails(P.p, "select public.sc_level(5)", 'permission denied');
  assert.strictEqual(admin("select string_agg(proname, ',' order by proname) from pg_proc where pronamespace = 'public'::regnamespace and has_function_privilege('anon', oid, 'execute')"), 'api_pre_request,report_issue_guest');   // api_pre_request зовёт PostgREST перед каждым запросом (круг 14)
  // профиль всё ещё сохраняется (вычисляемый столбец pub_prefs)
  ok(P.p, "update public.profiles set prefs = '{\"title\":\"newbie\"}' where id = " + q(P.p));
});
step('R6 limits hold under real concurrency: 40 parallel reports → 10, parallel drafts stop at 15 MB', function () {
  const x = newUser('S28 race');
  const n = parallel(x, 40, function (i) { return "insert into public.issues(info) values ('{\"type\":\"user\",\"text\":\"race " + i + "\"}')"; });
  assert.strictEqual(n, 10, 'reports passed: ' + n);
  assert.strictEqual(admin("select count(*) from public.issues where user_id = " + q(x)), '10');
  const pad = 'y'.repeat(390000);
  const d = parallel(x, 60, function (i) { return "insert into public.drafts(key, data) values ('race-" + i + "', '{\"v\":\"" + pad + "\"}')"; });
  const total = Number(admin("select coalesce(sum(octet_length(data::text)), 0) from public.drafts where user_id = " + q(x)));
  assert.ok(total <= 15000000 && d === Number(admin("select count(*) from public.drafts where user_id = " + q(x))), d + ' drafts, ' + total + ' bytes');
  assert.ok(d >= 38, 'not too strict: ' + d);
});
step('R6/R10 files: 80 parallel chat uploads → 60; avatar uploads counted even when deleted', function () {
  const x = newUser('S28 up'); befriend(P.p, x);
  const dm = ok(P.p, rpc('sc_open_direct', q(x)));
  const n = parallel(x, 80, function (i) { return "insert into storage.objects(bucket_id, name, metadata) values ('chat', '" + dm + "/" + x + "/r" + i + ".bin', '{\"size\": 10, \"mimetype\": \"application/pdf\"}')"; });
  assert.strictEqual(n, 60, 'chat uploads passed: ' + n);
  for (let i = 0; i < 20; i++) {
    ok(x, "insert into storage.objects(bucket_id, name) values ('avatars', " + q(x + '/a' + i + '.jpg') + ")");
    admin("delete from storage.objects where name = " + q(x + '/a' + i + '.jpg'));
  }
  fails(x, "insert into storage.objects(bucket_id, name) values ('avatars', " + q(x + '/a20.jpg') + ")", 'sc_err_upload_rate');
  const y = newUser('S28 ava');
  const a = parallel(y, 20, function (i) { return "insert into storage.objects(bucket_id, name) values ('avatars', '" + y + "/p" + i + ".jpg')"; });
  assert.strictEqual(a, 5, 'parallel avatars passed: ' + a);
});
step('R7 banned with a valid token: no uploads, no marks, no reading friends/notifications/people', function () {
  const x = newUser('S28 ban2'); befriend(P.p, x);
  const dm = ok(P.p, rpc('sc_open_direct', q(x)));
  admin("insert into public.hw_items(id) values ('r7-hw') on conflict do nothing");
  ok(A, rpc('admin_ban', q(x) + ', true'));
  fails(x, "insert into storage.objects(bucket_id, name) values ('avatars', " + q(x + '/a.jpg') + ")", 'sc_err_banned');
  fails(x, "insert into storage.objects(bucket_id, name) values ('chat', " + q(dm + '/' + x + '/a.jpg') + ")", 'sc_err_banned');
  fails(x, "select public.avatar_upload_ok()", 'sc_err_banned'); fails(x, "select public.sc_can_upload(" + q(dm) + ")", 'sc_err_banned');   // проверки политик — тоже, с причиной (K7)
  ok(x, rpc('sc_mute', q(dm) + ', true')); ok(x, rpc('sc_here', q(dm) + ', true'));
  admin("update public.chat_members set last_read_at = '2001-01-01' where chat_id = " + q(dm) + " and user_id = " + q(x));
  ok(x, rpc('sc_mark_read', q(dm)));
  assert.strictEqual(admin("select muted || '|' || (here_at is null) || '|' || (last_read_at < '2002-01-01') from public.chat_members where chat_id = " + q(dm) + " and user_id = " + q(x)), 'false|true|true');
  assert.strictEqual(ok(x, "select (select count(*) from public.friendships) + (select count(*) from public.sc_notifications) + (select count(*) from public.friend_requests) + (select count(*) from public.user_marks)"), '0');
  assert.strictEqual(ok(x, "select string_agg(id::text, ',') from public.profiles"), x, 'only own profile');
  assert.strictEqual(ok(x, "select coalesce(public.sc_public_stats(" + q(P.p) + ")::text, 'none')"), 'none');
  fails(x, "insert into public.hw_done(hw_id) values ('r7-hw')", 'row-level security');
  // как файл записывает сам Storage (без проверки прав) — триггер всё равно не пускает
  try { admin("insert into storage.objects(bucket_id, name) values ('avatars', " + q(x + '/b.jpg') + ")"); assert.fail('trigger let it in'); }
  catch (e) { assert.ok(/sc_err_banned/.test(String(e.stderr || e.message)), String(e.stderr || e.message)); }
});
step('R8 + R9 reactions and stickers only from the site\'s sets', function () {
  const mid = ok(P.r, "insert into public.messages(chat_id, body) values (" + q(P.g) + ", 'react me') returning id");
  admin("delete from public.sc_rate where kind = 'react'");
  ['x', 'evil.com', '🤡', 'ⓔⓥⓘⓛ'].forEach(function (e) { fails(P.p, rpc('sc_react', mid + ', ' + q(e)), 'sc_err_generic'); });
  assert.strictEqual(ok(P.p, rpc('sc_react', mid + ", '❤️'")), 'added');
  admin("update public.sc_rate set tokens = 10 where user_id = " + q(P.r));
  ['ⓔⓥⓘⓛ', '🄴🅅🄸🄻', '①②', '🤡', '🦊🦊'].forEach(function (b) {
    fails(P.r, "insert into public.messages(chat_id, kind, body) values (" + q(P.g) + ", 'sticker', " + q(b) + ")", 'sc_err_generic');
  });
  ok(P.r, "insert into public.messages(chat_id, kind, body) values (" + q(P.g) + ", 'sticker', '🫡')");
});
step('R11 sweep lists avatars nobody uses (changed, removed, deleted account), older than 1 h', function () {
  const x = newUser('S28 sweep');
  admin("insert into public.app_secrets(key, value) values ('api_url', 'http://127.0.0.1:54321') on conflict (key) do update set value = excluded.value");
  const cur = x + '/avatar-2.jpg', old = x + '/avatar-1.jpg', fresh = x + '/avatar-3.jpg', gone = '00000000-0000-0000-0000-00000000dead/avatar-1.jpg';
  admin("insert into storage.objects(bucket_id, name, created_at, metadata) values ('avatars', " + q(cur) + ", now() - interval '2 hours', '{\"mimetype\":\"image/jpeg\",\"size\":1000}'), ('avatars', " + q(old) + ", now() - interval '2 hours', null), ('avatars', " + q(fresh) + ", now(), null), ('avatars', " + q(gone) + ", now() - interval '2 hours', null)");
  admin("update public.profiles set avatar_url = 'http://127.0.0.1:54321/storage/v1/object/public/avatars/" + cur + "' where id = " + q(x));
  const list = admin("select string_agg(n, ',' order by n) from public.sc_orphan_avatars(1000) n where n like " + q(x + '/%') + " or n = " + q(gone)).split(',').sort();
  assert.deepStrictEqual(list, [gone, old].sort());
  fails(x, "select public.sc_orphan_avatars(10)", 'permission denied');
});
step('R12/I1 email change: a not-allowed new address is refused at confirmation (the request itself is left to GoTrue)', function () {
  admin("update public.app_secrets set value = 'gmail.com' where key = 'email_domains'");
  // F4: функция только внутренняя (её зовёт триггер), снаружи закрыта
  assert.strictEqual(admin("select public.email_domain_ok('x@evil.example')"), 'f');
  assert.strictEqual(admin("select public.email_domain_ok('x@gmail.com')"), 't');
  fails(P.p, "select public.email_domain_allowed('x@gmail.com')", 'permission denied');
  fails('', "select public.email_domain_allowed('x@gmail.com')", 'permission denied');
  // круг 5: запрос (email_change) не трогаем — у GoTrue свой частотный лимит; отказ — при подтверждении (смена email)
  admin("update auth.users set email_change = 'x@evil.example' where id = " + q(P.p));
  admin("update auth.users set email_change = null where id = " + q(P.p));
  try { admin("update auth.users set email = 'x@evil.example' where id = " + q(P.p)); assert.fail('allowed'); }
  catch (e) { assert.ok(/bad_email_domain/.test(String(e.stderr || e.message))); }
  assert.strictEqual(admin("select count(*) from pg_trigger where tgname = 'check_email_change_req'"), '0');
  admin("update public.app_secrets set value = '' where key = 'email_domains'");
});
/* ---------- круг 3 (E/F) ---------- */
const R3 = {};
step('R3 setup', function () {
  ['x', 'y', 'z', 'w', 'v'].forEach(function (n) { R3[n] = newUser('R3 ' + n); });
  ['y', 'z', 'w', 'v'].forEach(function (n) { befriend(R3.x, R3[n]); });
  R3.e = admin("select string_agg(id, ',' order by id) from (select id from public.sc_emoji where kind = 'reaction' order by id limit 2) e").split(',');
  assert.strictEqual(R3.e.length, 2);
});
step('E2 avatar file: only jpeg/png/webp up to 200 KB; the profile takes only such a file', function () {
  const x = R3.x, f = function (n) { return q(x + '/' + n); };
  const ins = function (n, meta) { return "insert into storage.objects(bucket_id, name, metadata) values ('avatars', " + f(n) + ", " + (meta ? q(meta) : 'null') + ")"; };
  fails(x, ins('big.jpg', '{"mimetype":"image/jpeg","size":300000}'), 'sc_err_generic');
  fails(x, ins('a.gif', '{"mimetype":"image/gif","size":100}'), 'sc_err_generic');
  fails(x, ins('a.svg', '{"mimetype":"image/svg+xml","size":100}'), 'sc_err_generic');
  ok(x, ins('probe.jpg', null));   // проба прав в Storage идёт без metadata
  try { admin("update storage.objects set metadata = '{\"mimetype\":\"text/html\",\"size\":10}' where name = " + f('probe.jpg')); assert.fail('allowed'); }
  catch (e) { assert.ok(/sc_err_generic/.test(String(e.stderr || e.message)), String(e.message)); }
  admin("insert into public.app_secrets(key, value) values ('api_url', 'http://127.0.0.1:54321') on conflict (key) do update set value = excluded.value");
  const url = function (n) { return q('http://127.0.0.1:54321/storage/v1/object/public/avatars/' + x + '/' + n); };
  fails(x, "update public.profiles set avatar_url = " + url('probe.jpg') + " where id = " + q(x), 'sc_err_generic');   // размер/тип неизвестны
  admin("update storage.objects set metadata = '{\"mimetype\":\"image/webp\",\"size\":204800}' where name = " + f('probe.jpg'));
  ok(x, "update public.profiles set avatar_url = " + url('probe.jpg') + " where id = " + q(x));
  admin("delete from public.app_secrets where key = 'api_url'");
});
step('E4/G1 a restricted member: a promote-only admin cannot promote or lift it; owner (restrict right) promotes and lifts', function () {
  const g = ok(R3.x, rpc('sc_create_group', "'r3e4', array[" + q(R3.y) + ", " + q(R3.z) + "]::uuid[]"));
  ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.z) + ", 'promote', null, '{\"promote\": true}'"));   // z — только «назначать»
  ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.y) + ", 'restrict', null, '{}'"));
  fails(R3.z, rpc('sc_member_action', q(g) + ", " + q(R3.y) + ", 'promote', null, '{}'"), 'sc_err_no_rights');
  fails(R3.y, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'hi')", 'sc_err_restricted');
  ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.y) + ", 'promote', null, '{\"pin\": true}'"));
  assert.strictEqual(admin("select role || ' ' || (restricted_until is null) from public.chat_members where chat_id = " + q(g) + " and user_id = " + q(R3.y)), 'admin true');
  ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.y) + ", 'demote', null, '{}'"));
  ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.z) + ", 'demote', null, '{}'"));
  // старый «ограниченный админ» после setup снова участник
  admin("update public.chat_members set role = 'admin', restricted_until = 'infinity' where chat_id = " + q(g) + " and user_id = " + q(R3.y));
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  assert.strictEqual(admin("select role || ' ' || (restricted_until is not null) from public.chat_members where chat_id = " + q(g) + " and user_id = " + q(R3.y)), 'member true');
  fails(R3.y, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'hi')", 'sc_err_restricted');
  R3.g = g;
});
step('E5 banned words: invisible characters inside the word do not help', function () {
  ok(R3.x, rpc('sc_group_update', q(R3.g) + ", '{\"banned_words\": [\"spoiler\"]}'"));
  ['spo\\u200biler', 'spo\\u00adiler', 's\\u2060poiler', 'spoi\\ufeffler', 'SPO\\u200dILER'].forEach(function (w) {
    refused(R3.z, "insert into public.messages(chat_id, body) values (" + q(R3.g) + ", E'big " + w + " here')");
  });
  ok(R3.z, "insert into public.messages(chat_id, body) values (" + q(R3.g) + ", 'clean text')");
  ok(R3.x, rpc('sc_group_update', q(R3.g) + ", '{\"banned_words\": []}'"));
});
step('E6/E7/F6 direct chat: pin and react only while friends and not blocked; removing own reaction always works', function () {
  const x = R3.x, y = R3.v;
  const dm = ok(x, rpc('sc_open_direct', q(y)));
  const m = ok(y, "insert into public.messages(chat_id, body) values (" + q(dm) + ", 'hey') returning id");
  assert.strictEqual(ok(x, rpc('sc_react', m + ", " + q(R3.e[0]))), 'added');
  ok(x, rpc('sc_pin_message', q(dm) + ", " + m));
  ok(x, rpc('sc_friend_remove', q(y)));
  fails(x, rpc('sc_pin_message', q(dm) + ", null"), 'sc_err_not_friends');
  fails(y, rpc('sc_pin_message', q(dm) + ", " + m), 'sc_err_not_friends');
  fails(x, rpc('sc_react', m + ", " + q(R3.e[1])), 'sc_err_not_friends');
  assert.strictEqual(ok(x, rpc('sc_react', m + ", " + q(R3.e[0]))), 'removed');
  // старая нестандартная реакция (до набора сайта) — снять можно
  admin("insert into public.reactions(message_id, user_id, emoji) values (" + m + ", " + q(y) + ", 'old!')");
  assert.strictEqual(ok(y, rpc('sc_react', m + ", 'old!'")), 'removed');
  fails(y, rpc('sc_react', m + ", 'old!'"), 'sc_err_generic');
  ok(x, rpc('sc_friend_restore', q(y)));
  ok(x, rpc('sc_pin_message', q(dm) + ", " + m));
  ok(y, rpc('sc_block', q(x) + ', true'));
  fails(x, rpc('sc_pin_message', q(dm) + ", null"), 'sc_err_');
  fails(x, rpc('sc_react', m + ", " + q(R3.e[0])), 'sc_err_');
  ok(y, rpc('sc_block', q(x) + ', false'));
});
step('E9 unconfirmed sign-up: profile hidden from others; at confirmation visible, name from the sign-up data', function () {
  const u = admin("insert into auth.users(email, raw_user_meta_data, email_confirmed_at) values ('r3unc@x.y', '{\"name\":\"Rd Early\",\"invite\":\"TEST\"}', null) returning id");
  assert.strictEqual(admin("select confirmed from public.profiles where id = " + q(u)), 'f');
  assert.strictEqual(ok(R3.x, "select count(*) from public.profiles where id = " + q(u)), '0');
  assert.strictEqual(ok(u, "select count(*) from public.profiles where id = " + q(u)), '1', 'own row');
  fails(R3.x, rpc('sc_friend_request', q(u)), 'sc_err_generic');
  assert.strictEqual(ok(R3.x, "select count(*) from public.sc_presence(array[" + q(u) + "]::uuid[])"), '0');
  admin("update auth.users set raw_user_meta_data = '{\"name\":\"A\",\"invite\":\"TEST\"}', email_confirmed_at = now() where id = " + q(u));   // A — имя админа
  assert.strictEqual(admin("select confirmed::text || ' ' || name from public.profiles where id = " + q(u)), 'true A (2)');
  assert.strictEqual(ok(R3.x, "select count(*) from public.profiles where id = " + q(u)), '1');
  admin("update auth.users set email_confirmed_at = now() where id = " + q(u));   // повторно — имя не трогаем
  assert.strictEqual(admin("select name from public.profiles where id = " + q(u)), 'A (2)');
  assert.strictEqual(admin("select count(*) from public.profiles where not confirmed"), '0');
});
step('E10 admin issue list without heavy fields; one issue in full; admin may delete', function () {
  const id = admin("insert into public.issues(user_id, info) values (" + q(R3.x) + ", '{\"type\":\"user\",\"text\":\"t\",\"html\":\"<b>t</b>\",\"images\":[\"data:image/png;base64,AA\",\"data:image/png;base64,BB\"]}') returning id");
  const id2 = admin("insert into public.issues(user_id, info) values (null, '\"just a string\"') returning id");
  const id3 = admin("insert into public.issues(user_id, info) values (null, jsonb_build_object('type', 'guest', 'text', 'pad', 'pad', repeat('p', 3000))) returning id");
  const list = JSON.parse(ok(A, "select public.admin_issues()"));
  const it3 = list.find(function (r) { return String(r.id) === id3; });
  assert.ok(it3.heavy === true && !('pad' in it3.info) && it3.info.text === 'pad' && it3.img_n === null, JSON.stringify(it3));
  const it = list.find(function (r) { return String(r.id) === id; });
  assert.ok(it && it.heavy === true && it.img_n === 2 && !('html' in it.info) && !('images' in it.info) && it.info.text === 't' && it.who === L('R3 x'), JSON.stringify(it));
  assert.ok(list.some(function (r) { return String(r.id) === id2 && r.info === 'just a string' && r.heavy === false; }));
  const full = JSON.parse(ok(A, "select public.admin_issues(" + id + ")"));
  assert.ok(full.info.html === '<b>t</b>' && full.info.images.length === 2, JSON.stringify(full));
  fails(R3.x, "select public.admin_issues()", 'not_admin');
  fails(R3.x, "select public.admin_issues(" + id + ")", 'not_admin');
  assert.strictEqual(ok(R3.x, "delete from public.issues where id = " + id + " returning id"), '');
  assert.strictEqual(ok(A, "delete from public.issues where id in (" + id + ", " + id2 + ", " + id3 + ") returning id").split('\n').length, 3);
});
step('E11 password: 24 h cooldown, but not after a reset by the e-mail link', function () {
  admin("create table if not exists auth.sessions (id uuid primary key default gen_random_uuid(), user_id uuid)");
  admin("create table if not exists auth.mfa_amr_claims (id uuid primary key default gen_random_uuid(), session_id uuid, authentication_method text, created_at timestamptz default now())");
  const u = R3.w;
  upw("update auth.users set encrypted_password = 'h1' where id = " + q(u));
  upw("update auth.users set encrypted_password = 'h2' where id = " + q(u));   // первая замена
  try { upw("update auth.users set encrypted_password = 'h3' where id = " + q(u)); assert.fail('allowed'); }
  catch (e) { assert.ok(/pass_cooldown/.test(String(e.stderr || e.message)), String(e.message)); }
  const sid = admin("insert into auth.sessions(user_id) values (" + q(u) + ") returning id");
  admin("insert into auth.mfa_amr_claims(session_id, authentication_method) values (" + q(sid) + ", 'password')");
  try { upw("update auth.users set encrypted_password = 'h3' where id = " + q(u)); assert.fail('allowed'); }
  catch (e) { assert.ok(/pass_cooldown/.test(String(e.stderr || e.message)), String(e.message)); }
  const cool = function (what) {
    try { upw("update auth.users set encrypted_password = 'h3', recovery_sent_at = null, recovery_token = '' where id = " + q(u)); assert.fail(what + ' allowed'); }
    catch (e) { assert.ok(/pass_cooldown/.test(String(e.stderr || e.message)), String(e.message)); }
  };
  // письмо «Забыл пароль?» ушло (может и чужой нажать), ссылку ещё не открыли — правило обычное
  admin("update auth.users set recovery_sent_at = now() - interval '1 minute', recovery_token = 'tok' where id = " + q(u));
  admin("insert into auth.mfa_amr_claims(session_id, authentication_method) values (" + q(sid) + ", 'otp')");
  cool('unused link');
  // вход по ссылке был раньше письма — не то
  admin("update auth.users set recovery_token = '' where id = " + q(u));
  admin("update auth.mfa_amr_claims set created_at = now() - interval '2 minutes' where session_id = " + q(sid));
  cool('older login');
  // письмо больше часа назад
  admin("update auth.users set recovery_sent_at = now() - interval '2 hours' where id = " + q(u));
  admin("update auth.mfa_amr_claims set created_at = now() - interval '1 hour' where session_id = " + q(sid));
  cool('old mail');
  // как в настоящем Supabase: письмо, ссылку открыли (токен стёрт), вход 'otp' после письма
  admin("update auth.users set recovery_sent_at = now() - interval '1 minute' where id = " + q(u));
  admin("insert into auth.mfa_amr_claims(session_id, authentication_method) values (" + q(sid) + ", 'otp')");
  upw("update auth.users set encrypted_password = 'h3', recovery_sent_at = null where id = " + q(u));   // Supabase стирает его тем же UPDATE
  assert.strictEqual(admin("select changed_at > now() - interval '1 minute' from public.pass_changes where user_id = " + q(u)), 't');
});
step('E13 messages/reactions: members see them; banned, kicked and left members see nothing', function () {
  const g = ok(R3.x, rpc('sc_create_group', "'r3e13', array[" + q(R3.y) + ", " + q(R3.z) + ", " + q(R3.w) + "]::uuid[]"));
  const m = ok(R3.x, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'secret') returning id");
  ok(R3.x, rpc('sc_react', m + ", " + q(R3.e[0])));
  const see = function (u) { return ok(u, "select (select count(*) from public.messages where id = " + m + ") || '/' || (select count(*) from public.reactions where message_id = " + m + ")"); };
  [R3.y, R3.z, R3.w].forEach(function (u) { assert.strictEqual(see(u), '1/1'); });
  assert.strictEqual(see(P.t), '0/0', 'outsider');
  ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.y) + ", 'kick', null, '{}'"));
  ok(R3.z, rpc('sc_leave', q(g)));
  admin("update public.profiles set banned = true where id = " + q(R3.w));
  [R3.y, R3.z, R3.w].forEach(function (u) { assert.strictEqual(see(u), '0/0', u); });
  fails(R3.y, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'back?')", 'sc_err_not_member');
  admin("update public.profiles set banned = false where id = " + q(R3.w));
  assert.strictEqual(see(R3.w), '1/1');
  admin("select set_config('sc.internal', '1', false); update public.messages set expires_at = now() - interval '1 minute' where id = " + m);
  assert.strictEqual(see(R3.w), '0/0', 'expired');
  // политики — в виде «chat_id in (мои чаты)», без функции на каждую строку
  const pol = admin("select string_agg(qual, ' ') from pg_policies where tablename in ('messages', 'reactions') and cmd = 'SELECT'");
  assert.ok(/chat_members/.test(pol) && !/sc_is_member/.test(pol), pol);
});
step('F1 deleting a message someone replied to works (FK sets reply_to null): by script and by group delete', function () {
  const g = ok(R3.x, rpc('sc_create_group', "'r3f1', array[" + q(R3.w) + "]::uuid[]"));
  const m1 = ok(R3.x, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'first') returning id");
  const m2 = ok(R3.w, "insert into public.messages(chat_id, body, reply_to) values (" + q(g) + ", 'reply', " + m1 + ") returning id");
  admin("delete from public.messages where id = " + m1);   // как автоудаление по расписанию / Dashboard
  assert.strictEqual(admin("select coalesce(reply_to::text, 'null') || ' ' || body from public.messages where id = " + m2), 'null reply');
  ok(R3.w, "insert into public.messages(chat_id, body, reply_to) values (" + q(g) + ", 'again', " + m2 + ") returning id");
  ok(R3.x, rpc('sc_group_delete', q(g)));
  assert.strictEqual(admin("select count(*) from public.messages where chat_id = " + q(g)), '0');
});
/* ---------- круг 4 (G/H) ---------- */
step('G2 every write into a bucket follows the bucket type/size list: copy, move, metadata change', function () {
  const x = R3.x, g = R3.g, f = function (n) { return q(g + '/' + x + '/' + n); };
  const ins = function (n, meta) { return "insert into storage.objects(bucket_id, name, metadata) values ('chat', " + f(n) + ", " + q(meta) + ")"; };
  fails(x, ins('a.html', '{"mimetype":"text/html","size":10}'), 'sc_err_generic');   // как копия с чужим типом
  fails(x, ins('a.svg', '{"mimetype":"image/svg+xml","size":10}'), 'sc_err_generic');
  fails(x, ins('big.pdf', '{"mimetype":"application/pdf","size":10485761}'), 'sc_err_generic');
  fails(x, ins('none.bin', '{"size":10}'), 'sc_err_generic');   // без типа
  ok(x, ins('ok.txt', '{"mimetype":"text/plain; charset=utf-8","size":10}'));
  ok(x, ins('ok.pdf', '{"mimetype":"application/pdf","size":1000}'));
  const upd = function (set) { try { admin("update storage.objects set " + set + " where name = " + f('ok.pdf')); return 'ok'; } catch (e) { return String(e.stderr || e.message); } };
  assert.ok(/sc_err_generic/.test(upd("metadata = '{\"mimetype\":\"text/html\",\"size\":10}'")), 'metadata → html');
  assert.ok(/sc_err_generic/.test(upd("bucket_id = 'avatars', name = " + q(x + '/moved.png'))), 'move pdf into avatars');
  assert.strictEqual(upd("name = " + f('renamed.pdf')), 'ok', 'rename inside chat');
  // список с «image/*» и свой лимит — как настроит владелец в Dashboard
  admin("insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types) values ('r4', 'r4', false, 100, array['image/*']) on conflict (id) do nothing");
  admin("insert into storage.objects(bucket_id, name, metadata) values ('r4', 'a.gif', '{\"mimetype\":\"image/gif\",\"size\":100}')");
  assert.ok(/sc_err_generic/.test((function () { try { admin("insert into storage.objects(bucket_id, name, metadata) values ('r4', 'b.gif', '{\"mimetype\":\"image/gif\",\"size\":101}')"); return 'ok'; } catch (e) { return String(e.stderr || e.message); } })()));
  assert.ok(/sc_err_generic/.test((function () { try { admin("insert into storage.objects(bucket_id, name, metadata) values ('r4', 'c.txt', '{\"mimetype\":\"text/plain\",\"size\":1}')"); return 'ok'; } catch (e) { return String(e.stderr || e.message); } })()));
  admin("delete from storage.objects where bucket_id = 'r4'; delete from storage.buckets where id = 'r4'");
});
step('H1 Dashboard/SQL (no user) can edit messages and profiles; a browser role without a user still cannot', function () {
  const g = R3.g, m = ok(R3.x, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'orig') returning id");
  admin("update public.messages set body = 'fixed by admin' where id = " + m);
  assert.strictEqual(admin("select body from public.messages where id = " + m), 'fixed by admin');
  admin("insert into public.messages(chat_id, sender_id, body) values (" + q(g) + ", " + q(R3.x) + ", 'from SQL editor')");
  admin("update public.profiles set frame = 'celestial' where id = " + q(R3.z));   // закрытая рамка — владелец может выдать
  admin("update public.profiles set frame = 'none' where id = " + q(R3.z));
  admin("grant select, update on public.messages to service_role");   // в Supabase у service_role все права
  admin("set role service_role; update public.messages set body = 'by service' where id = " + m);
  assert.strictEqual(admin("select body from public.messages where id = " + m), 'by service');
  const iss = admin("insert into public.issues(user_id, info, resolved) values (null, '{\"type\":\"error\",\"text\":\"x\"}', true) returning id");
  assert.strictEqual(admin("select resolved from public.issues where id = " + iss), 't');
  admin("delete from public.issues where id = " + iss);
  // роль браузера без пользователя — не «служебная»
  ['authenticated', 'anon'].forEach(function (role) {
    const r = as('', "set role " + role + "; select public.is_service()");
    assert.ok(!r.ok && /permission denied/.test(r.err), r.err || r.out);
  });
  const r = as('', "update public.messages set body = 'x' where id = " + m + " returning id");
  assert.ok(!r.ok || r.out === '', r.out);
  assert.strictEqual(admin("select public.is_service()"), 't');
  assert.strictEqual(admin("set role authenticated; select (select auth.uid()) is null and coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')"), 'f');
});
step('H2 is_admin() is not callable from outside; sc_msg_chat() gives nothing for a stranger', function () {
  fails(R3.x, "select public.is_admin()", 'permission denied');
  fails(A, "select public.is_admin()", 'permission denied');
  assert.strictEqual(ok(R3.x, "select coalesce(public.sc_msg_chat(1)::text, 'null')"), 'null');
});
/* ---------- круг 5 (I/J) ---------- */
step('I2 whoever edits an admin\'s rights becomes the one who appointed him', function () {
  admin("delete from public.sc_rate where user_id = " + q(R3.x) + " and kind = 'group'");
  const g = ok(R3.x, rpc('sc_create_group', "'r5i2', array[" + q(R3.y) + ", " + q(R3.z) + "]::uuid[]"));
  ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.y) + ", 'promote', null, '{\"promote\": true}'"));
  ok(R3.y, rpc('sc_member_action', q(g) + ", " + q(R3.z) + ", 'promote', null, '{}'"));   // y назначил z
  ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.z) + ", 'promote', null, '{\"pin\": true}'"));   // владелец правит права z
  assert.strictEqual(admin("select promoted_by from public.chat_members where chat_id = " + q(g) + " and user_id = " + q(R3.z)), R3.x);
  fails(R3.y, rpc('sc_member_action', q(g) + ", " + q(R3.z) + ", 'demote', null, '{}'"), 'sc_err_no_rights');
  fails(R3.y, rpc('sc_member_action', q(g) + ", " + q(R3.z) + ", 'promote', null, '{}'"), 'sc_err_no_rights');
  R3.g5 = g;
});
step('I3 huge id lists are refused before any work; presence has a light rate limit', function () {
  const big = "(select array_agg(gen_random_uuid()) from generate_series(1, 5000))";
  const t0 = Date.now();
  fails(R3.x, rpc('sc_group_add', q(R3.g5) + ", " + big), 'sc_err_group_full');
  assert.strictEqual(ok(R3.x, "select count(*) from public.sc_presence(" + big + ")"), '0');
  assert.ok(Date.now() - t0 < 3000, 'fast');
  admin("delete from public.sc_rate where user_id = " + q(R3.x) + " and kind = 'presence'");
  assert.strictEqual(ok(R3.x, "select count(*) from public.sc_presence(array[" + q(R3.y) + "]::uuid[])"), '1');
  admin("update public.sc_rate set tokens = 0, at = now() where user_id = " + q(R3.x) + " and kind = 'presence'");
  fails(R3.x, "select count(*) from public.sc_presence(array[" + q(R3.y) + "]::uuid[])", 'sc_err_rate');
  admin("delete from public.sc_rate where user_id = " + q(R3.x) + " and kind = 'presence'");
});
step('I6 pin only a live normal message: not deleted, not system, not expired', function () {
  const g = R3.g5;
  const sys = admin("select id from public.messages where chat_id = " + q(g) + " and kind = 'system' limit 1");
  fails(R3.x, rpc('sc_pin_message', q(g) + ", " + sys), 'sc_err_generic');
  const m = ok(R3.x, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'pin me') returning id");
  ok(R3.x, rpc('sc_pin_message', q(g) + ", " + m));
  admin("select set_config('sc.internal', '1', false); update public.messages set expires_at = now() - interval '1 minute' where id = " + m);
  fails(R3.x, rpc('sc_pin_message', q(g) + ", " + m), 'sc_err_generic');
  const d = ok(R3.x, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'gone') returning id");
  ok(R3.x, rpc('sc_delete_message', d));
  fails(R3.x, rpc('sc_pin_message', q(g) + ", " + d), 'sc_err_generic');
  ok(R3.x, rpc('sc_pin_message', q(g) + ", null"));
});
step('J1 an old row with a 3.9 KB media_path does not stop setup; new media_path over 1024 chars refused', function () {
  const g = R3.g5, long = g + '/' + R3.x + '/' + 'a'.repeat(3900);
  admin("set session_replication_role = replica; insert into public.messages(chat_id, sender_id, kind, media_path) values (" + q(g) + ", " + q(R3.x) + ", 'file', " + q(long) + ")");
  admin("drop index if exists public.messages_media; create index messages_media on public.messages(chat_id) where false");   // как старый btree
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  assert.ok(/USING hash/.test(admin("select indexdef from pg_indexes where indexname = 'messages_media'")));
  fails(R3.x, "insert into public.messages(chat_id, kind, media_path) values (" + q(g) + ", 'file', " + q(g + '/' + R3.x + '/' + 'b'.repeat(1100)) + ")", 'sc_err_generic');
});
step('J3 no MAINTAIN for site roles; anon has no sequence rights', function () {
  // PostgreSQL до 17 права MAINTAIN не знает — там и проверять нечего, как в setup (DB3)
  if (+admin("select current_setting('server_version_num')") >= 170000)
    assert.strictEqual(admin("select count(*) from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p') and has_table_privilege('authenticated', c.oid, 'MAINTAIN')"), '0');
  assert.strictEqual(admin("select count(*) from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'S' and (has_sequence_privilege('anon', c.oid, 'USAGE') or has_sequence_privilege('anon', c.oid, 'SELECT') or has_sequence_privilege('anon', c.oid, 'UPDATE'))"), '0');
});
step('M1 support chats follow the site role: demoted admin leaves them (keeps his own), new admin joins all; setup fixes old state', function () {
  const st = newUser('M1 st'), ex = newUser('M1 ex'), old = newUser('M1 old');
  const sid = ok(st, rpc('sc_support_open', '')), own = ok(ex, rpc('sc_support_open', ''));
  const mem = (c, u) => admin("select count(*) from public.chat_members where chat_id = " + q(c) + " and user_id = " + q(u));
  admin("update public.profiles set role = 'admin' where id = " + q(ex));
  assert.strictEqual(mem(sid, ex), '1', 'new admin is in an existing support chat');
  ok(st, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'help')");
  admin("update public.profiles set role = 'student' where id = " + q(ex));
  assert.strictEqual(mem(sid, ex), '0', 'demoted: out of others\' support');
  assert.strictEqual(mem(own, ex), '1', 'but keeps his own support chat');
  assert.strictEqual(ok(ex, "select count(*) from public.messages where chat_id = " + q(sid)), '0', 'cannot read it');
  fails(ex, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'still here')");
  // как на живой базе до круга 6: бывший админ остался в чужом чате поддержки
  admin("insert into public.chat_members(chat_id, user_id) values (" + q(sid) + ", " + q(old) + ")");
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  assert.strictEqual(mem(sid, old), '0', 'setup removed the leftover');
  assert.strictEqual(mem(sid, st) + mem(sid, A), '11', 'owner and the real admin stay');
});
step('M2 add/kick loop: one "added" notification per person and group', function () {
  const g = ok(R3.x, rpc('sc_create_group', "'m2', array[" + q(R3.z) + "]::uuid[]"));
  for (let i = 0; i < 3; i++) {
    ok(R3.x, rpc('sc_group_add', q(g) + ", array[" + q(R3.w) + "]::uuid[]"));
    ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.w) + ", 'kick', null, '{}'"));
  }
  assert.strictEqual(admin("select count(*) from public.sc_notifications where user_id = " + q(R3.w) + " and kind = 'added' and chat_id = " + q(g)), '1');
});
step('N1 setup removes values outside the site sets (reaction "constructor", title "__proto__", frame, chat bg); the rest stays', function () {
  const u = newUser('N1 u'), g = R3.g5;
  const m = ok(R3.x, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'n1') returning id");
  ok(R3.y, rpc('sc_react', m + ", '👍'"));
  admin("insert into public.reactions(message_id, user_id, emoji) values (" + m + ", " + q(R3.x) + ", 'constructor'), (" + m + ", " + q(R3.z) + ", '__proto__')");
  admin("update public.profiles set frame = 'constructor', prefs = '{\"title\":\"__proto__\",\"nickStyle\":\"constructor\",\"bubbleStyle\":\"soft\",\"chatBg\":{\"x\":1},\"lang\":\"ru\",\"hwRemind\":{\"on\":false}}' where id = " + q(u));
  admin("update public.profiles set xp = 1000, prefs = '{\"title\":\"newbie\",\"nickStyle\":\"ocean\"}', frame = 'classic' where id = " + q(R3.w));   // уровень 7: ocean (2) открыт
  admin("update public.chats set bg = 'toString' where id = " + q(g));
  const before = admin("select md5(string_agg(t::text, '' order by id)) from public.messages t");
  for (let i = 0; i < 2; i++) execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  assert.strictEqual(admin("select string_agg(emoji, ',') from public.reactions where message_id = " + m), '👍');
  assert.strictEqual(admin("select frame || '|' || prefs::text from public.profiles where id = " + q(u)), 'none|{"lang": "ru", "hwRemind": {"on": false}, "bubbleStyle": "soft"}');
  assert.strictEqual(admin("select frame || '|' || prefs::text from public.profiles where id = " + q(R3.w)), 'classic|{"title": "newbie", "nickStyle": "ocean"}', 'valid choices untouched');
  assert.strictEqual(admin("select coalesce(bg, 'null') from public.chats where id = " + q(g)), 'null');
  assert.strictEqual(admin("select md5(string_agg(t::text, '' order by id)) from public.messages t"), before, 'messages untouched');
});
const setup = () => require('child_process').spawnSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/schema.sql'), '-f', path.join(ROOT, 'supabase/social.sql')]),
  { encoding: 'utf8', env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=notice' }) });
step('O3 app_secrets: no table rights for site roles at all', function () {
  assert.strictEqual(admin("select count(*) from (values ('anon'), ('authenticated')) r(x), (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')) p(y) where has_table_privilege(r.x, 'public.app_secrets', p.y)"), '0');
  fails(A, "select count(*) from public.app_secrets", 'permission denied');
});
step('O4 rights / group patch must be a JSON object with the right value types', function () {
  const g = R3.g5;
  for (const bad of ["'5'", "'[true]'", "'\"x\"'", "'{\"info\": \"true\"}'", "'{\"pin\": 1}'"]) fails(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.z) + ", 'promote', null, " + bad), 'sc_err_generic');
  ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.z) + ", 'promote', null, '{\"pin\": true, \"info\": null}'"));
  for (const bad of ["'5'", "'[1]'", "'{\"slow_sec\": \"5\"}'", "'{\"banned_words\": [1]}'", "'{\"banned_words\": \"x\"}'", "'{\"title\": {\"a\": 1}}'", "'{\"p_text\": \"no\"}'"])
    fails(R3.x, rpc('sc_group_update', q(g) + ", " + bad), 'sc_err_generic');
  ok(R3.x, rpc('sc_group_update', q(g) + ", '{\"slow_sec\": 0, \"banned_words\": [\"a\"], \"about\": null, \"p_text\": true}'"));
});
step('P2/P5/R1/R3 setup cleanup never fails and skips no row: >8 KB prefs trimmed until they fit; locked items above the level reset; group bg only if unknown', function () {
  const big = newUser('P2 big'), huge = newUser('P2 huge'), huge2 = newUser('R3 huge2'), low = newUser('P5 low'), high = newUser('P5 high');
  admin("alter table public.profiles drop constraint profiles_prefs_size");
  admin("update public.profiles set frame = 'bogus', prefs = jsonb_build_object('title', '__proto__', 'hintOpen', false, 'junk', repeat('x', 9000)) where id = " + q(big));
  admin("update public.profiles set frame = 'bogus', prefs = jsonb_build_object('title', '__proto__', 'pushTopics', jsonb_build_object('x', repeat('y', 9000))) where id = " + q(huge));
  admin("update public.profiles set prefs = jsonb_build_object('title', 'newbie', 'hwRemind', jsonb_build_object('tz', repeat('z', 1500)), 'pushTopics', jsonb_build_object('a', repeat('p', 900)), " +
    "'hintOpen', repeat('h', 900), 'demoUnlock', repeat('d', 900), 'nickStyle', 'plain', 'bubbleStyle', repeat('b', 900), 'chatBg', repeat('c', 900), 'x', repeat('w', 9000)) where id = " + q(huge2));
  admin("update public.profiles set xp = 0, frame = 'golden', prefs = '{\"title\":\"legend\",\"nickStyle\":\"celestial\",\"bubbleStyle\":\"classic\",\"chatBg\":\"petals\",\"lang\":\"ru\"}' where id = " + q(low));
  admin("update public.profiles set xp = 1000000, frame = 'golden', prefs = '{\"title\":\"legend\",\"nickStyle\":\"celestial\"}' where id = " + q(high));
  admin("alter table public.profiles add constraint profiles_prefs_size check (octet_length(prefs::text) <= 8000) not valid");
  const gl = ok(R3.x, rpc('sc_create_group', "'p5 low', array[" + q(R3.y) + "]::uuid[]"));
  admin("update public.profiles set xp = 0 where id = " + q(R3.x));
  admin("update public.chats set bg = 'petals' where id = " + q(gl));
  admin("update public.chats set bg = 'petals' where id = " + q(R3.g5));
  admin("update public.chat_members set role = 'admin' where chat_id = " + q(R3.g5) + " and user_id = " + q(high));
  admin("insert into public.chat_members(chat_id, user_id, role) values (" + q(R3.g5) + ", " + q(high) + ", 'admin') on conflict do nothing");
  for (let i = 0; i < 2; i++) {
    const r = setup();
    assert.strictEqual(r.status, 0, 'setup run ' + (i + 1) + ' failed: ' + (r.stderr || '').split('\n').filter((l) => /ERROR/.test(l)).join(' '));
    assert.ok(!/пропустила профили/.test(r.stderr), 'no row skipped');
  }
  assert.strictEqual(admin("select frame || '|' || prefs::text from public.profiles where id = " + q(big)), 'none|{"hintOpen": false}', 'trimmed to the keys the site uses');
  assert.strictEqual(admin("select frame || '|' || prefs::text from public.profiles where id = " + q(huge)), 'none|{}', 'big value inside a known key dropped');
  assert.strictEqual(admin("select frame || '|' || prefs::text from public.profiles where id = " + q(low)), 'none|{"lang": "ru", "bubbleStyle": "classic"}', 'locked items reset, open ones kept');
  assert.strictEqual(admin("select frame || '|' || prefs::text from public.profiles where id = " + q(high)), 'golden|{"title": "legend", "nickStyle": "celestial"}', 'honest high level keeps everything');
  assert.strictEqual(admin("select string_agg(k, ',' order by k) from public.profiles, jsonb_object_keys(prefs) k where id = " + q(huge2)), 'demoUnlock,hintOpen,nickStyle,pushTopics,title',
    'unknown key, big hwRemind and invalid styles dropped; small known values kept');
  assert.strictEqual(admin("select count(*) from public.profiles where octet_length(prefs::text) > 8000"), '0', 'every row fits');
  admin("update public.profiles set xp = xp + 1 where id in (" + q(big) + ", " + q(huge) + ", " + q(huge2) + ")");   // как award: строка правится
  assert.strictEqual(admin("select bg from public.chats where id = " + q(gl)), 'petals', 'R1: known bg kept even above the owner level');
  assert.strictEqual(admin("select bg from public.chats where id = " + q(R3.g5)), 'petals', 'a high-level admin could set it: kept');
  admin("update public.chats set bg = 'no-such-bg' where id = " + q(gl)); setup();
  assert.strictEqual(admin("select coalesce(bg, 'null') from public.chats where id = " + q(gl)), 'null', 'unknown bg id removed');
});
step('Q1 numbers and dates: out-of-range, fractional and bad dates answer sc_err_generic, not a raw database error', function () {
  const g = R3.g5;
  for (const bad of ["'{\"slow_sec\": 99999999999999}'", "'{\"slow_sec\": 1.5}'", "'{\"slow_sec\": -1}'", "'{\"autodel_sec\": 31622401}'", "'{\"autodel_sec\": 1e400}'"])
    fails(R3.x, rpc('sc_group_update', q(g) + ", " + bad), 'sc_err_generic');
  ok(R3.x, rpc('sc_group_update', q(g) + ", '{\"slow_sec\": 30, \"autodel_sec\": 0}'"));
  fails(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.z) + ", 'restrict', 'not-a-date', '{}'"), 'sc_err_generic');
  ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.z) + ", 'restrict', '2099-01-01T00:00:00Z', '{}'"));
  ok(R3.x, rpc('sc_member_action', q(g) + ", " + q(R3.z) + ", 'unrestrict', null, '{}'"));
  ok(R3.x, rpc('sc_group_update', q(g) + ", '{\"slow_sec\": 0}'"));
});
step('R4 legacy issue over 4.5 MB and legacy push subscriptions: setup trims or removes them, admin can resolve, ban and award', function () {
  const u = newUser('R4 u');
  admin("alter table public.issues drop constraint issues_info_size; alter table public.push_subs drop constraint push_subs_endpoint_ok; alter table public.push_subs drop constraint push_subs_lang_ok");
  const iss = admin("insert into public.issues(user_id, info) values (" + q(u) + ", jsonb_build_object('type', 'user', 'text', 'help', 'images', jsonb_build_array(repeat('i', 4600000)))) returning id");
  admin("insert into public.push_subs(user_id, endpoint, p256dh, auth, lang, ua) values (" + q(u) + ", 'https://evil.example/x', 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA', 'ru', 'x'), (" + q(u) + ", 'https://fcm.googleapis.com/fcm/send/r4', 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA', 'xx', " + "repeat('u', 400))");
  admin("alter table public.profiles drop constraint profiles_prefs_size; update public.profiles set prefs = to_jsonb(repeat('s', 9000)) where id = " + q(u));
  const r = setup(); assert.strictEqual(r.status, 0, (r.stderr || '').split('\n').filter((l) => /ERROR/.test(l)).join(' '));
  assert.strictEqual(admin("select prefs::text from public.profiles where id = " + q(u)), '{}', 'R3: 9 KB prefs that are not an object → {}');
  assert.strictEqual(admin("select info::text from public.issues where id = " + iss), '{"keys": ["images", "text", "type"], "text": "help", "type": "user", "trimmed": true}');
  assert.strictEqual(admin("select string_agg(endpoint || ' ' || lang || ' ' || char_length(ua), ',') from public.push_subs where user_id = " + q(u)), 'https://fcm.googleapis.com/fcm/send/r4 he 300');
  admin("update public.issues set resolved = true where id = " + iss);
  ok(A, "select public.admin_ban(" + q(u) + ", true)"); ok(A, "select public.admin_ban(" + q(u) + ", false)");
});
step('S1 uploads in parts (TUS, S3 multipart) are refused for site users: unfinished ones were not counted in the limits', function () {
  const x = newUser('S1 x'); befriend(P.p, x); const dm = ok(P.p, rpc('sc_open_direct', q(x)));
  const ctx = function (op, pth) { return "select set_config('request.jwt.claim.role', 'authenticated', false), set_config('storage.operation', '" + op + "', false), set_config('request.path', '" + pth + "', false) \\g /dev/null\n"; };
  const ins = function (b, n) { return "insert into storage.objects(bucket_id, name, metadata) values ('" + b + "', " + q(n) + ", '{\"size\": 10, \"mimetype\": \"image/jpeg\"}')"; };
  fails(x, ctx('storage.tus.upload.create', '/upload/resumable') + ins('chat', dm + '/' + x + '/t.jpg'), 'sc_err_generic');
  fails(x, ctx('storage.tus.upload.create', '/upload/resumable') + ins('avatars', x + '/t.jpg'), 'sc_err_generic');
  fails(x, ctx('', '/upload/resumable/abc') + ins('avatars', x + '/t2.jpg'), 'sc_err_generic');   // старый Storage без storage.operation
  fails(x, ctx('storage.s3.multipart.create', '/s3/chat/x') + ins('chat', dm + '/' + x + '/t3.jpg'), 'sc_err_generic');
  assert.strictEqual(ok(x, ctx('storage.tus.upload.create', '/upload/resumable') + "select public.avatar_upload_ok()::text || public.sc_can_upload(" + q(dm) + ")::text"), 'falsefalse', 'policy pre-checks refuse too');
  assert.strictEqual(ok(x, ctx('storage.object.upload', '/object/chat/' + dm + '/' + x + '/ok.jpg') + "select public.avatar_upload_ok()::text || public.sc_can_upload(" + q(dm) + ")::text"), 'truetrue', 'a plain upload is fine');
  ok(x, ctx('storage.object.upload', '/object/chat/' + dm + '/' + x + '/ok.jpg') + ins('chat', dm + '/' + x + '/ok.jpg'));
  psql(['-d', DB], "select set_config('request.jwt.claim.role', 'service_role', false), set_config('storage.operation', 'storage.tus.upload.create', false) \\g /dev/null\n" + ins('avatars', x + '/svc.jpg'));   // панель (service_role) — можно
});
step('S3 second password change within 24 h: error code PT429 (Auth answers 429 with the text, not 500)', function () {
  const u = newUser('S3 pw');
  upw("update auth.users set encrypted_password = 'h1' where id = " + q(u)); upw("update auth.users set encrypted_password = 'h2' where id = " + q(u));
  let err = '';
  try { upw("update auth.users set encrypted_password = 'h3' where id = " + q(u), true); } catch (e) { err = String(e.stderr || e.message); }
  assert.ok(/PT429/.test(err) && /pass_cooldown/.test(err), err || 'allowed');
});
step('S12 direct chat: no file uploads after block (either way) or unfriend, like messages; support chat unchanged', function () {
  const x = newUser('S12 x'), y = newUser('S12 y'); befriend(x, y); const dm = ok(x, rpc('sc_open_direct', q(y)));
  // отказ — с причиной (K7)
  const can = function (u, c) { const r = as(u, "select public.sc_can_upload(" + q(c) + ")::text"); return r.ok ? r.out : (r.err.match(/sc_err_[a-z_]+/) || [r.err])[0]; };
  assert.strictEqual(can(x, dm), 'true');
  ok(y, rpc('sc_block', q(x) + ', true'));
  assert.strictEqual(can(x, dm) + can(y, dm), 'sc_err_blockedsc_err_blocked', 'blocked either way');
  fails(x, "insert into storage.objects(bucket_id, name) values ('chat', " + q(dm + '/' + x + '/b.jpg') + ")", 'sc_err_blocked');
  ok(y, rpc('sc_block', q(x) + ', false'));
  assert.strictEqual(can(x, dm), 'true', 'unblocked, still friends');
  ok(x, rpc('sc_friend_remove', q(y)));
  assert.strictEqual(can(x, dm) + can(y, dm), 'sc_err_not_friendssc_err_not_friends', 'unfriended');
  const sup = ok(x, rpc('sc_support_open', ''));
  assert.strictEqual(can(x, sup), 'true', 'support chat unchanged');
});
step('W1/W2 on confirmation the password typed before it is always wiped (marker for the site); a new password removes push devices', function () {
  const mk = function (em) { return admin("insert into auth.users(email, raw_user_meta_data, encrypted_password, email_confirmed_at, confirmation_sent_at) values ('" + em + "', '{\"name\":\"Wa " + L(em.slice(0, 3)).replace(/[^a-z]/g, '') + "\",\"invite\":\"TEST\"}', 'hashA', null, now()) returning id"); };
  const st = function (id) { return admin("select coalesce(encrypted_password, 'NULL') || '|' || coalesce(raw_app_meta_data ->> 'aac_set_pass', '-') from auth.users where id = " + q(id)); };
  const u = mk('w1one@x.y');
  admin("insert into public.push_subs(user_id, endpoint, p256dh, auth, lang) values (" + q(u) + ", 'https://fcm.googleapis.com/fcm/send/w1a', 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA', 'ru')");
  admin("update auth.users set email_confirmed_at = now() where id = " + q(u));
  assert.strictEqual(st(u), '|true', 'single sign-up, single mail: wiped anyway');
  assert.strictEqual(admin("select count(*) from public.push_subs where user_id = " + q(u)), '0');
  admin("update auth.users set raw_app_meta_data = '{\"provider\":\"email\"}' where id = " + q(u));
  assert.strictEqual(admin("select raw_app_meta_data ->> 'aac_set_pass' from auth.users where id = " + q(u)), 'true', 'marker survives the app_metadata rewrite');
  admin("insert into public.push_subs(user_id, endpoint, p256dh, auth, lang) values (" + q(u) + ", 'https://fcm.googleapis.com/fcm/send/w1b', 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA', 'ru')");
  admin("update auth.users set encrypted_password = 'hashV' where id = " + q(u));   // первый свой пароль: без 24 ч ожидания
  assert.strictEqual(st(u), 'hashV|-');
  assert.strictEqual(admin("select count(*) from public.push_subs where user_id = " + q(u)), '0', 'password set: push devices removed');
  admin("update auth.users set email = 'w1two@x.y' where id = " + q(u));
  assert.strictEqual(st(u), 'hashV|-', 'other updates (here: e-mail) keep the password');
});
step('W5 sign-up name: over 64 characters, empty or admin look-alike → refused (PT400 bad_name), no account', function () {
  for (const nm of ['x'.repeat(65), '', ' ', 'A'])   // A — имя админа (первый пользователь)
    try { psql(['-d', DB], "\\set VERBOSITY verbose\ninsert into auth.users(email, raw_user_meta_data) values ('w5@x.y', '{\"name\":" + JSON.stringify(nm) + ",\"invite\":\"TEST\"}')"); assert.fail('allowed: ' + JSON.stringify(nm)); }
    catch (e) { assert.ok(/PT400/.test(String(e.stderr || e.message)) && /bad_name/.test(String(e.stderr || e.message)), String(e.stderr || e.message)); }
  assert.strictEqual(admin("select count(*) from auth.users where email = 'w5@x.y'"), '0');
  assert.strictEqual(admin("select to_regclass('public.signup_repeat') is null"), 't', 'W7: table dropped');
});
step('U4 a normal upload whose path has a folder named s3 or upload/resumable is allowed; the routes are still refused', function () {
  const x = newUser('U4 x');
  const ctx = function (op, pth) { return "select set_config('request.jwt.claim.role', 'authenticated', false), set_config('storage.operation', '" + op + "', false), set_config('request.path', '" + pth + "', false) \\g /dev/null\n"; };
  const ins = function (n) { return "insert into storage.objects(bucket_id, name, metadata) values ('avatars', " + q(n) + ", '{\"size\": 10, \"mimetype\": \"image/jpeg\"}')"; };
  ok(x, ctx('storage.object.upload', '/object/avatars/' + x + '/s3/a.jpg') + ins(x + '/s3/a.jpg'));
  ok(x, ctx('', '/object/avatars/' + x + '/upload/resumable/b.jpg') + ins(x + '/upload/resumable/b.jpg'));
  fails(x, ctx('', '/upload/resumable/abc') + ins(x + '/c.jpg'), 'sc_err_generic');
  fails(x, ctx('', '/storage/v1/s3/avatars/x') + ins(x + '/d.jpg'), 'sc_err_generic');
});
step('AA1 no MFA factors; AA3 admin-created confirmed user keeps password; AA2 closed session = no access; AA4 no signed chat URLs', function () {
  const x = newUser('AA x'), y = newUser('AA y'); befriend(x, y); const dm = ok(x, rpc('sc_open_direct', q(y)));
  let err = ''; try { psql(['-d', DB], "\\set VERBOSITY verbose\ninsert into auth.mfa_factors(user_id) values (" + q(x) + ")"); } catch (e) { err = String(e.stderr || e.message); }
  assert.ok(/PT403/.test(err) && /mfa_disabled/.test(err), err || 'factor allowed');
  const z = admin("insert into auth.users(email, raw_user_meta_data, encrypted_password, email_confirmed_at) values ('aa3@x.y', '{\"name\":\"AAd z\",\"invite\":\"TEST\"}', 'hashZ', null) returning id");
  admin("update auth.users set email_confirmed_at = now() where id = " + q(z));   // как админ: подтверждён без письма
  assert.strictEqual(admin("select encrypted_password || '|' || coalesce(raw_app_meta_data ->> 'aac_set_pass', '-') from auth.users where id = " + q(z)), 'hashZ|-');
  ok(x, "insert into public.messages(chat_id, sender_id, body) values (" + q(dm) + ", " + q(x) + ", 'aa2')");
  const live = admin("insert into auth.sessions(user_id) values (" + q(x) + ") returning id"), gone = '11111111-2222-4333-8444-555555555555';
  const sess = function (sid) { return "select set_config('request.jwt.claims', '{\"session_id\":\"" + sid + "\"}', false) \\g /dev/null\n"; };
  assert.strictEqual(ok(x, sess(live) + "select count(*) from public.messages where chat_id = " + q(dm)), '1', 'live session reads');
  assert.strictEqual(ok(x, "select count(*) from public.messages where chat_id = " + q(dm)), '1', 'no session_id (service JWT): unchanged');
  assert.strictEqual(ok(x, sess(gone) + "select count(*) from public.messages where chat_id = " + q(dm)), '0', 'closed session reads nothing');
  fails(x, sess(gone) + "insert into public.messages(chat_id, sender_id, body) values (" + q(dm) + ", " + q(x) + ", 'old')", 'row-level security');
  fails(x, sess(gone) + rpc('sc_open_direct', q(y)), 'sc_err_auth');
  assert.strictEqual(ok(x, sess(gone) + "select count(*) from public.chats"), '0');
  fails(x, "insert into public.push_subs(endpoint, user_id, p256dh, auth) values ('https://fcm.googleapis.com/fcm/send/aa2', " + q(x) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA')", 'permission denied');
  admin("insert into storage.objects(bucket_id, name) values ('chat', " + q(dm + '/' + x + '/aa4.jpg') + ")");
  admin("insert into public.messages(chat_id, sender_id, kind, media_path) values (" + q(dm) + ", " + q(x) + ", 'photo', " + q(dm + '/' + x + '/aa4.jpg') + ")");
  const path = function (pth) { return "select set_config('request.path', '" + pth + "', false) \\g /dev/null\n"; };
  const n = function (pth) { return ok(y, path(pth) + "select count(*) from storage.objects where bucket_id = 'chat' and name = " + q(dm + '/' + x + '/aa4.jpg')); };
  assert.strictEqual(n('/object/authenticated/chat/' + dm + '/' + x + '/aa4.jpg') + n('/object/list/chat') + n('/storage/v1/object/list-v2/chat'), '100', 'member reads; the bucket list is empty (CT1)');
  assert.strictEqual(n('/object/sign/chat/' + dm + '/' + x + '/aa4.jpg') + n('/storage/v1/object/sign/chat'), '00', 'sign refused');
  assert.strictEqual(n('/object/authenticated/chat/' + dm + '/object/sign/x.jpg'), '1', 'only the route start counts');
});
step('AC1/AC2 closed session: no admin issues, no own avatars; AC3 admin password reset not limited; AC4 invite confirmation = sign-up', function () {
  const x = newUser('AC x'), gone = '21111111-2222-4333-8444-555555555555';
  const live = admin("insert into auth.sessions(user_id) values (" + q(x) + ") returning id");
  const sess = function (sid) { return "select set_config('request.jwt.claims', '{\"session_id\":\"" + sid + "\"}', false) \\g /dev/null\n"; };
  admin("update public.profiles set role = 'admin' where id = " + q(x));
  admin("insert into public.issues(user_id, info) values (" + q(A) + ", '{\"t\":\"ac1\"}')");
  assert.notStrictEqual(ok(x, sess(live) + "select count(*) from public.issues"), '0', 'live admin reads issues');
  assert.strictEqual(ok(x, sess(gone) + "select count(*) from public.issues"), '0', 'closed admin session reads nothing');
  assert.strictEqual(ok(x, sess(gone) + "delete from public.issues returning id"), '', 'and deletes nothing');
  admin("insert into storage.objects(bucket_id, name) values ('avatars', " + q(x + '/ac.jpg') + ")");
  assert.strictEqual(ok(x, sess(live) + "select count(*) from storage.objects where bucket_id = 'avatars'"), '1');
  assert.strictEqual(ok(x, sess(gone) + "select count(*) from storage.objects where bucket_id = 'avatars'"), '0');
  assert.strictEqual(ok(x, sess(gone) + "delete from storage.objects where bucket_id = 'avatars' returning id"), '');
  assert.ok(/PT401/.test(fails(x, sess(gone) + "\\set VERBOSITY verbose\nselect public.api_pre_request()")), 'pre-request refuses a closed session');
  ok(x, sess(live) + "select public.api_pre_request()"); ok(x, "select public.api_pre_request()");
  // AC3: журнал Auth в той же транзакции: админ — только user_modified, человек — ещё и user_updated_password
  const pw = function (h, acts) {
    return psql(['-d', DB], "\\set VERBOSITY verbose\nbegin;\n" + acts.map(function (a) { return "insert into auth.audit_log_entries(payload) values ('{\"action\":\"" + a + "\"}');\n"; }).join('') +
      "update auth.users set encrypted_password = '" + h + "' where id = " + q(x) + ";\ncommit;");
  };
  pw('c1', []); pw('c2', ['user_updated_password']);   // первый пароль и одна смена человеком
  pw('c3', ['user_modified']); pw('c4', ['user_modified']);   // два сброса админом подряд
  assert.throws(function () { pw('c5', ['user_updated_password', 'user_modified']); }, /PT429/);
  pw('c6', []);   // в журнале транзакции ничего (SQL, уборка, чужой триггер) — не смена человеком: не ждёт и не считается
  assert.throws(function () { pw('c7', ['user_updated_password']); }, /PT429/, 'a real change still waits');
  assert.strictEqual(admin("select encrypted_password from auth.users where id = " + q(x)), 'c6');
  // DD1: журнал в базе выключен — смена через Supabase Auth: человек остаётся в своём входе (ждёт 24 ч), админ выводит отовсюду (не считается)
  if (admin("select count(*) from pg_roles where rolname = 'supabase_auth_admin' and rolcanlogin") === '1') {
    const y = newUser('DDa y');
    admin("grant usage on schema auth to supabase_auth_admin; grant select, update on auth.users to supabase_auth_admin; update auth.users set email_confirmed_at = now(), encrypted_password = 'd0' where id = " + q(y));
    const viaAuth = (h) => execFileSync('psql', ['-U', 'supabase_auth_admin', '-d', DB, '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', "update auth.users set encrypted_password = '" + h + "' where id = '" + y + "'"], { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
    viaAuth('d1');   // нет сессии — как у админа: не считается
    viaAuth('d2');
    admin("insert into auth.sessions(user_id) values (" + q(y) + ")");
    viaAuth('d3');   // своя сессия осталась — смена человеком
    assert.throws(function () { viaAuth('d4'); }, /pass_cooldown/, 'second change by the person within 24 h waits');
    admin("delete from auth.sessions where user_id = " + q(y)); viaAuth('d5');   // админ выводит отовсюду — не ждёт
    assert.strictEqual(admin("select encrypted_password from auth.users where id = " + q(y)), 'd5');
  } else console.log('       (no supabase_auth_admin role: DD1 no-journal path not checked)');
  // AC4: приглашение из Dashboard
  const v = admin("insert into auth.users(email, raw_user_meta_data, encrypted_password, email_confirmed_at, invited_at) values ('ac4@x.y', '{\"name\":\"ACe v\",\"invite\":\"TEST\"}', 'hashI', null, now()) returning id");
  admin("update auth.users set email_confirmed_at = now() where id = " + q(v));
  assert.strictEqual(admin("select encrypted_password || '|' || coalesce(raw_app_meta_data ->> 'aac_set_pass', '-') from auth.users where id = " + q(v)), '|true');
});
step('AF2 one switch: session_check off → closed session allowed; a blind check (no rows visible) never refuses; AE3 one Gmail inbox = one account', function () {
  const x = newUser('AF x'), gone = '31111111-2222-4333-8444-555555555555';
  admin("insert into auth.sessions(user_id) values (" + q(x) + ")");
  const sess = "select set_config('request.jwt.claims', '{\"session_id\":\"" + gone + "\"}', false) \\g /dev/null\n";
  assert.strictEqual(ok(x, sess + "select public.sess_ok()::text || public.me_ok()::text"), 'falsefalse');
  admin("update public.app_secrets set value = 'off' where key = 'session_check'");
  assert.strictEqual(ok(x, sess + "select public.sess_ok()::text || public.me_ok()::text"), 'truetrue', 'switch off');
  ok(x, sess + "select public.api_pre_request()");
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/schema.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  assert.strictEqual(admin("select value from public.app_secrets where key = 'session_check'"), 'off', 'setup keeps the owner\'s choice');
  admin("update public.app_secrets set value = 'on' where key = 'session_check'");
  // как на Supabase, если у владельца sess_ok нет BYPASSRLS: RLS на auth.sessions прячет все строки
  admin("drop role if exists sctest_blind; create role sctest_blind; grant sctest_blind to current_user; grant usage on schema auth to sctest_blind; grant usage, create on schema public to sctest_blind; grant select on auth.sessions to sctest_blind; alter function public.sess_ok() owner to sctest_blind; alter table auth.sessions enable row level security");
  try { assert.strictEqual(ok(x, sess + "select public.sess_ok()::text || public.me_ok()::text"), 'truetrue', 'blind: allow');
    const out = execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/schema.sql')]), { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
    assert.ok(/^off \(self-test [0-9-]+: sctest_blind sees none of/.test(admin("select value from public.app_secrets where key = 'session_check'")), 'setup self-test turns it off, reason in the value');
  } finally { admin("alter table auth.sessions disable row level security; alter function public.sess_ok() owner to current_user; revoke all on auth.sessions from sctest_blind; revoke usage on schema auth from sctest_blind; revoke usage, create on schema public from sctest_blind; drop role sctest_blind"); }
  admin("update public.app_secrets set value = 'on' where key = 'session_check'");
  // AE3
  const g = function (em, conf) { return admin("insert into auth.users(email, raw_user_meta_data, email_confirmed_at) values ('" + em + "', '{\"name\":\"G " + L(em.slice(0, 6)).replace(/[^a-z]/g, '') + "\",\"invite\":\"TEST\"}', " + (conf ? 'now()' : 'null') + ") returning id"); };
  admin("update public.app_secrets set value = '' where key = 'email_domains'");
  g('a.b.c@gmail.com', true);
  for (const em of ['abc+x@gmail.com', 'A.B.C@GMAIL.COM', 'abc@googlemail.com'])
    assert.throws(function () { g(em, false); }, /email_already_registered/, em);
  g('abc@mail.ru', true); g('abc+x@mail.ru', false);   // другие домены — как раньше
  const p2 = g('ab.c+p@gmail.com'.replace('ab.c+p', 'zz+p'), false), p3 = g('z.z+q@gmail.com', false);   // две «+метки» до подтверждения
  admin("update auth.users set email_confirmed_at = now(), confirmation_sent_at = now() - interval '1 minute' where id = " + q(p2));
  assert.throws(function () { admin("update auth.users set confirmation_sent_at = now() where id = " + q(p3) + "; update auth.users set email_confirmed_at = now() where id = " + q(p3)); }, /email_already_registered/);
});
step('AH5 switch text; AH4 self-test counts rows, not stats; AH1 policy helpers stay executable; AG1 email change onto a taken Gmail', function () {
  const x = newUser('AH x'), gone = '41111111-2222-4333-8444-555555555555';
  admin("insert into auth.sessions(user_id) values (" + q(x) + "), (" + q(x) + ")");
  const sess = "select set_config('request.jwt.claims', '{\"session_id\":\"" + gone + "\"}', false) \\g /dev/null\n";
  for (const v of [" OFF ", "OFF\\n", "\\toff\\r\\n", "O F F", "off (self-test 2026-01-01: x)"]) {
    admin("update public.app_secrets set value = E'" + v + "' where key = 'session_check'");
    assert.strictEqual(ok(x, sess + "select public.sess_ok()::text"), 'true', v + ' = off');
  }
  for (const v of ["on", "offline", ""]) {
    admin("update public.app_secrets set value = E'" + v + "' where key = 'session_check'");
    assert.strictEqual(ok(x, sess + "select public.sess_ok()::text"), 'false', v + ' = on');
  }
  assert.ok(!as(x, "select value from public.app_secrets").ok, 'switch value not readable by users');
  admin("update public.app_secrets set value = 'on' where key = 'session_check'");
  const setup = function () { const r = require('child_process').spawnSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/schema.sql')]), { encoding: 'utf8' });
    assert.strictEqual(r.status, 0, r.stderr); return (r.stderr.match(/NOTICE:\s+session check.*/g) || []).join('\n'); };
  assert.strictEqual(setup(), '', 'owner sees everything: no notice');
  admin("drop role if exists sctest_blind; create role sctest_blind; grant sctest_blind to current_user; grant usage on schema auth to sctest_blind; grant usage, create on schema public to sctest_blind; grant select on auth.sessions to sctest_blind; alter function public.sess_ok() owner to sctest_blind; alter table auth.sessions enable row level security");
  try {
    let n = setup();   // всё скрыто: решает подсчёт, не статистика
    assert.ok(/turned OFF: sctest_blind sees none of \d+ rows/.test(n) && !/On:/.test(n), n);
    admin("update public.app_secrets set value = 'on' where key = 'session_check'; create policy sctest_part on auth.sessions for select to sctest_blind using (user_id = " + q(x) + ")");
    n = setup();       // видит часть строк — живые входы отказали бы
    assert.ok(/turned OFF: sctest_blind sees 2 of \d+ rows/.test(n) && !/On:/.test(n), n);
    assert.ok(/^off \(self-test .*sees 2 of/.test(admin("select value from public.app_secrets where key = 'session_check'")));
    admin("update public.app_secrets set value = 'off' where key = 'session_check'");   // хозяин выключил сам: следующий запуск пишет причину, но не включает
    setup(); assert.ok(/^off \(self-test .*sees 2 of/.test(admin("select value from public.app_secrets where key = 'session_check'")));
  } finally { admin("drop policy if exists sctest_part on auth.sessions; alter table auth.sessions disable row level security; alter function public.sess_ok() owner to current_user; revoke all on auth.sessions from sctest_blind; revoke usage on schema auth from sctest_blind; revoke usage, create on schema public from sctest_blind; drop role sctest_blind"); }
  assert.ok(!/On: update/.test(setup()), 'off by the self-test: no hint to turn on');
  admin("update public.app_secrets set value = 'off' where key = 'session_check'");
  assert.ok(/On: update/.test(setup()), 'off by choice: hint how to turn on');
  admin("update public.app_secrets set value = 'on' where key = 'session_check'");
  // AH1: функции из политик (и sc_msg_chat из политики прошлой версии) доступны authenticated
  assert.strictEqual(admin("select count(*) from pg_policy pol join pg_depend d on d.classid = 'pg_policy'::regclass and d.objid = pol.oid and d.refclassid = 'pg_proc'::regclass join pg_proc p on p.oid = d.refobjid and p.pronamespace = 'public'::regnamespace where not has_function_privilege('authenticated', p.oid, 'execute')"), '0');
  assert.strictEqual(admin("select has_function_privilege('authenticated', 'public.sc_msg_chat(bigint)', 'execute')"), 't');
  // AG1: смена почты (запрос пользователя, админ) на чужой Gmail
  admin("update public.app_secrets set value = '' where key = 'email_domains'");
  const g = function (em) { return admin("insert into auth.users(email, raw_user_meta_data, email_confirmed_at) values ('" + em + "', '{\"name\":\"H " + L(em.slice(0, 6)).replace(/[^a-z]/g, '') + "\",\"invite\":\"TEST\"}', now()) returning id"); };
  const v = g('vi.ct.im@gmail.com'), m = g('agmover@mail.ru'), w = g('wvw.self@gmail.com');
  for (const em of ['victim+b@gmail.com', 'V.I.C.T.I.M@googlemail.com'])
    assert.throws(function () { admin("update auth.users set email = '" + em + "' where id = " + q(m)); }, /email_already_registered/, em);
  admin("update auth.users set email = 'wvwself@gmail.com' where id = " + q(w));   // свой же ящик — можно
  admin("update auth.users set email = 'agfree.one@gmail.com' where id = " + q(m));
  assert.strictEqual(admin("select email from auth.users where id = " + q(m)), 'agfree.one@gmail.com');
  assert.ok(v);
});
step('AL3 setup result row: each outcome ✓/✗, any ✗ → «напиши Claude»; not callable by users', function () {
  const r = admin("select public.setup_report()");
  assert.ok(/^Готово! База настроена\. Напоминания: [✓✗] Аватарки: [✓✗] Файлы чата: [✓✗] Правила файлов: [✓✗] Лимит файлов: [✓✗] Без 2FA: [✓✗] Выход сразу: [✓✗] Функции: [✓✗] Таблицы: [✓✗] Секреты: [✓✗] Оформление: ✓ Проверка входа: /.test(r), r);
  assert.strictEqual(/✗/.test(r), / — есть ✗: напиши Claude$/.test(r), r);
  const sk = psql(['-d', DB], "select set_config('aac.setup_cleanup', 'skipped', false) \\g /dev/null\nselect public.setup_report();").trim();
  assert.ok(/Оформление: ✗ Проверка входа: .* — есть ✗: напиши Claude$/.test(sk), sk);
  assert.ok(!as(newUser('AL r'), "select public.setup_report()").ok, 'users cannot call it');
});
step('AM2 banned words seen "as it looks"; AM3 no bidi controls in file name, group title, about; AM4 no link in file name; AM5 sc_react: missing = not yours', function () {
  const o = newUser('AM own'), m = newUser('AM mem'), x = newUser('AM out');
  befriend(o, m);
  const g = ok(o, "select public.sc_create_group('AM group', array[" + q(m) + "]::uuid[])");
  ok(o, rpc('sc_group_update', q(g) + ", '{\"banned_words\": [\"плохое\", \"bad\"], \"p_links\": false}'"));
  const send = function (body) { return as(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", " + q(body) + ") returning id"); };
  for (const t of ['п\u0336л\u0336о\u0336х\u0336о\u0336е\u0336', 'это пло·хое', 'плoхoe', 'ｂａｄ idea', 'b\u0301ad', 'п\u0301лохое', 'ПЛО-ХОЕ', 'B.A.D']) {
    admin('delete from public.sc_rate');
    const r = send(t); assert.ok(r.ok && r.out === '', 'banned: ' + t + ' ' + JSON.stringify(r));
  }
  for (const t of ['хорошее слово', 'пло хое дело', 'Привет, как дела?', 'שלום לכולם', 'b a d'])
    assert.ok(send(t).out, 'allowed: ' + t);
  const file = function (name) {
    const path = g + '/' + m + '/am' + (++nU) + '.pdf';
    admin("insert into storage.objects(bucket_id, name, metadata) values ('chat', " + q(path) + ", '{\"size\": 10, \"mimetype\": \"application/pdf\"}')");
    const r = as(m, "insert into public.messages(chat_id, kind, media_path, file_name) values (" + q(g) + ", 'file', " + q(path) + ", " + q(name) + ") returning id"); r.path = path; return r;
  };
  admin('delete from public.sc_rate');   // много отправок подряд — не про частотный лимит
  assert.ok(file('report.pdf').ok, 'plain file name');
  for (const n of ['Урок 3.ru.pdf', 'ASP.NET заметки.txt', 'notes.me.txt', 'Задание (вариант 2).co.docx'])   // в имени файла — не ссылки (круг 20, AP3)
    assert.ok(file(n).ok, 'file name is not a link: ' + n);
  // имя файла не кликается — ссылкой не считается (решение владельца, круг 45, CM7)
  assert.ok(file('join https://x.com now.pdf').ok, 'link-looking file name is fine');
  assert.ok(file('www.evil.ru.txt').ok, 'www file name is fine');
  const bw = file('плохое.pdf');
  assert.ok(bw.ok && bw.out === '', 'banned word in file name: ' + JSON.stringify(bw));
  assert.strictEqual(admin("select count(*) from public.chat_paths where path = " + q(bw.path)), '0', 'refused: the file is free again');
  assert.ok(/sc_err_bidi/.test(file('report\u202Efdp.exe').err || ''), 'RLO in file name');
  assert.ok(/sc_err_bidi/.test(file('a\u2067b.pdf').err || ''), 'isolate in file name');
  fails(o, "select public.sc_create_group(" + q('Gr\u202Aoup') + ", array[" + q(m) + "]::uuid[])", 'sc_err_bidi');
  fails(o, rpc('sc_group_update', q(g) + ", " + q(JSON.stringify({ title: 'T\u202Dx' }))), 'sc_err_bidi');
  fails(o, rpc('sc_group_update', q(g) + ", " + q(JSON.stringify({ about: 'about \u2066x' }))), 'sc_err_bidi');
  fails(o, rpc('sc_group_update', q(g) + ", " + q(JSON.stringify({ title: ' ' }))), 'sc_err_title');
  // AO7/AP2: старое значение с такими символами (до круга 19) не мешает сохранить другое поле; установка их убирает
  admin("update public.chats set about = " + q('old \u2068about\u2069') + " where id = " + q(g));
  ok(o, rpc('sc_group_update', q(g) + ", " + q(JSON.stringify({ title: 'AM renamed', about: 'old \u2068about\u2069' }))));
  const fm = admin("insert into public.messages(chat_id, sender_id, body) values (" + q(g) + ", " + q(m) + ", 'x') returning id");
  admin("update public.messages set file_name = " + q('a\u202Efdp.exe') + " where id = " + fm);
  psql(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]);
  assert.strictEqual(admin("select about || '|' || title from public.chats where id = " + q(g)), 'old about|AM renamed');
  assert.strictEqual(admin("select file_name from public.messages where id = " + fm), 'afdp.exe');
  ok(o, rpc('sc_group_update', q(g) + ", " + q(JSON.stringify({ title: 'קבוצה \u200F2', about: 'обычное описание' }))));
  const mid = ok(o, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'live') returning id");
  fails(x, "select public.sc_react(" + mid + ", '👍')", 'sc_err_not_member');
  fails(x, "select public.sc_react(999999999, '👍')", 'sc_err_not_member');
  assert.strictEqual(ok(m, "select public.sc_react(" + mid + ", '👍')"), 'added');
});
step('AQ1 chat file path is single-use (no swap under a sent message); AQ2 re-request after decline is quiet for 7 days', function () {
  const o = newUser('AQ own'), m = newUser('AQ mem');
  befriend(o, m);
  const g = ok(o, "select public.sc_create_group('AQ group', array[" + q(m) + "]::uuid[])");
  const p = g + '/' + m + '/1-aq.pdf', ins = (path) => as(m, "insert into storage.objects(bucket_id, name) values ('chat', " + q(path) + ")");
  admin('delete from public.sc_rate');
  assert.ok(ins(p).ok, 'fresh path uploads');
  ok(m, "insert into public.messages(chat_id, kind, media_path, file_name) values (" + q(g) + ", 'file', " + q(p) + ", 'a.pdf')");
  ok(m, "delete from storage.objects where bucket_id = 'chat' and name = " + q(p));
  assert.ok(/row-level security|sc_err_generic/.test(ins(p).err || ''), 'same path refused after delete');   // теперь раньше — триггер (круг 30, BG1)
  assert.ok(ins(g + '/' + m + '/2-aq.pdf').ok, 'new path still fine');
  assert.strictEqual(ok(o, rpc('sc_chat_path_free', q(g + '/' + m + '/3-aq.pdf'))), 'f', 'not own folder = false');
  // AQ2
  const x = newUser('AQ x'), y = newUser('AQ y'), z = newUser('AQ z');
  const unseen = (u, a) => admin("select count(*) from public.sc_notifications where user_id = " + q(u) + " and actor_id = " + q(a) + " and kind = 'request' and not seen");
  ok(x, rpc('sc_friend_request', q(y))); assert.strictEqual(unseen(y, x), '1');
  ok(y, rpc('sc_friend_decline', q(x))); assert.strictEqual(unseen(y, x), '0');
  assert.strictEqual(ok(x, rpc('sc_friend_request', q(y))), 'outgoing', 're-request still works');
  assert.strictEqual(unseen(y, x), '0', 'no new unseen bell item');
  assert.strictEqual(admin("select count(*) from public.friend_requests where from_id = " + q(x) + " and to_id = " + q(y)), '1');
  ok(x, rpc('sc_friend_cancel', q(y))); ok(x, rpc('sc_friend_request', q(y)));
  assert.strictEqual(unseen(y, x), '0', 'cancel + request again is quiet too');
  assert.strictEqual(ok(y, rpc('sc_friend_accept', q(x))), 'friend', 'accept still works');
  ok(x, rpc('sc_friend_request', q(z))); assert.strictEqual(unseen(z, x), '1', 'no decline = normal');
  ok(z, rpc('sc_friend_decline', q(x)));
  admin("update public.user_marks set declined_at = now() - interval '8 days' where owner_id = " + q(z) + " and target_id = " + q(x));
  ok(x, rpc('sc_friend_request', q(z))); assert.strictEqual(unseen(z, x), '1', 'after 7 days a new bell item again');
  assert.strictEqual(ok(z, "select pinned || '|' || blocked || '|' || removed from public.user_marks where target_id = " + q(x)), 'false|false|false', 'decline mark changes nothing else');
});
step('AS1 friendship clears "declined": a later real request rings again (accept, mutual request, restore; both directions)', function () {
  const unseen = (u, a) => admin("select count(*) from public.sc_notifications where user_id = " + q(u) + " and actor_id = " + q(a) + " and kind = 'request' and not seen");
  const marks = (a, b) => admin("select count(*) from public.user_marks where declined_at is not null and ((owner_id = " + q(a) + " and target_id = " + q(b) + ") or (owner_id = " + q(b) + " and target_id = " + q(a) + "))");
  const unfriend = (a, b) => { ok(a, rpc('sc_friend_remove', q(b))); admin("update public.user_marks set removed_at = now() - interval '1 hour' where removed_at is not null"); };
  for (const mode of ['accept', 'mutual']) {
    const x = newUser('AS x ' + mode), y = newUser('AS y ' + mode);
    admin('delete from public.sc_rate');
    ok(x, rpc('sc_friend_request', q(y))); ok(y, rpc('sc_friend_decline', q(x)));
    ok(x, rpc('sc_friend_request', q(y))); assert.strictEqual(unseen(y, x), '0', mode + ': quiet inside 7 days');
    if (mode === 'accept') assert.strictEqual(ok(y, rpc('sc_friend_accept', q(x))), 'friend');
    else assert.strictEqual(ok(y, rpc('sc_friend_request', q(x))), 'friend', 'mutual request');
    assert.strictEqual(marks(x, y), '0', mode + ': declined cleared');
    unfriend(y, x);
    ok(x, rpc('sc_friend_request', q(y))); assert.strictEqual(unseen(y, x), '1', mode + ': x→y rings again');
    ok(x, rpc('sc_friend_cancel', q(y)));
    ok(y, rpc('sc_friend_request', q(x))); assert.strictEqual(unseen(x, y), '1', mode + ': y→x rings too');
  }
  // restore within 10 minutes also clears an old mark (rows from round 21)
  const x = newUser('AS x restore'), y = newUser('AS y restore');
  befriend(x, y); ok(y, rpc('sc_friend_remove', q(x)));
  admin("insert into public.user_marks(owner_id, target_id, declined_at) values (" + q(y) + ", " + q(x) + ", now()) on conflict (owner_id, target_id) do update set declined_at = now()");
  assert.strictEqual(ok(y, rpc('sc_friend_restore', q(x))), 'friend');
  assert.strictEqual(marks(x, y), '0', 'restore clears');
  admin("update public.user_marks set declined_at = now() where owner_id = " + q(y) + " and target_id = " + q(x));
  psql(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]);
  assert.strictEqual(marks(x, y), '0', 'setup clears marks of current friends');
});
step('AV1 client_id: one message per (sender, id); only a uuid; others may use the same id; not editable', function () {
  const o = newUser('AV own'), m = newUser('AV mem');
  befriend(o, m);
  const g = ok(o, "select public.sc_create_group('AV group', array[" + q(m) + "]::uuid[])");
  const id = '6f1c2d3e-4b5a-4c6d-8e9f-0a1b2c3d4e5f';
  admin('delete from public.sc_rate');
  ok(m, "insert into public.messages(chat_id, body, client_id) values (" + q(g) + ", 'one', " + q(id) + ")");
  fails(m, "insert into public.messages(chat_id, body, client_id) values (" + q(g) + ", 'one', " + q(id) + ")", 'sc_err_sent');   // повтор: «уже сохранено» (CQ1)
  fails(m, "insert into public.messages(chat_id, body, client_id) values (" + q(g) + ", 'one again', " + q(id) + ")", 'sc_err_generic');   // другое под тем же id
  assert.strictEqual(ok(m, "select count(*) from public.messages where client_id = " + q(id)), '1');
  ok(o, "insert into public.messages(chat_id, body, client_id) values (" + q(g) + ", 'other sender', " + q(id) + ")");
  fails(m, "insert into public.messages(chat_id, body, client_id) values (" + q(g) + ", 'junk', 'not-a-uuid <script>')", 'invalid input syntax for type uuid');
  ok(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'no id')");
  ok(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'no id')");
  fails(m, "update public.messages set client_id = gen_random_uuid() where client_id = " + q(id) + " and sender_id = auth.uid()", 'permission denied');
});
step('CQ1 retry after a lost reply: same message = 23505 before limits and slow mode; another text/reply/kind under the id is refused', function () {
  const o = newUser('CQ own'), m = newUser('CQ mem');
  befriend(o, m);
  const g = ok(o, "select public.sc_create_group('CQ group', array[" + q(m) + "]::uuid[])");
  admin('delete from public.sc_rate');
  const a = ok(o, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'A') returning id").split('\n')[0];
  const id = '7a1c2d3e-4b5a-4c6d-8e9f-0a1b2c3d4e5f', ins = (body, rep, kind) => "insert into public.messages(chat_id, kind, body, reply_to, client_id) values (" + q(g) + ", '" + (kind || 'text') + "', " + (body == null ? 'null' : q(body)) + ", " + (rep || 'null') + ", " + q(id) + ")";
  ok(m, ins('hi', a));
  admin("update public.chats set slow_sec = 600 where id = " + q(g));
  const code = (sql) => { try { ok(m, "do $d$ begin " + sql + "; exception when others then raise exception '%|%', sqlstate, sqlerrm; end $d$"); return 'ok'; } catch (e) { return (String(e.message).match(/(\w{5})\|(\w+)/) || [])[0] || String(e.message); } };
  assert.strictEqual(code(ins('hi', a)), '23505|sc_err_sent', 'slow mode on: the retry still reads as sent');
  admin("update public.sc_rate set tokens = 0, at = now() where user_id = " + q(m) + " and kind = 'msg'");
  assert.strictEqual(code(ins('hi', a)), '23505|sc_err_sent', 'limits do not apply to an already saved message');
  assert.strictEqual(code(ins('hi', null)), 'P0001|sc_err_generic', 'another reply under the same id');
  assert.strictEqual(code(ins('hi!', a)), 'P0001|sc_err_generic', 'another text under the same id');
  assert.strictEqual(code(ins('hi', a, 'sticker')), 'P0001|sc_err_generic', 'another kind under the same id');
  assert.strictEqual(ok(m, "select count(*) from public.messages where client_id = " + q(id)), '1');
  // ответ на удалённое (его уже нет) — сохранено без ответа, повтор с тем же ответом всё равно «уже сохранено»
  const id2 = '7a1c2d3e-4b5a-4c6d-8e9f-0a1b2c3d4e60';
  admin("update public.chats set slow_sec = 0 where id = " + q(g)); admin('delete from public.sc_rate');
  ok(m, "insert into public.messages(chat_id, body, reply_to, client_id) values (" + q(g) + ", 'x', 999999999, " + q(id2) + ")");
  assert.strictEqual(code("insert into public.messages(chat_id, body, reply_to, client_id) values (" + q(g) + ", 'x', 999999999, " + q(id2) + ")"), '23505|sc_err_sent');
  // правленое потом сообщение: повтор со старым текстом — тоже «уже сохранено»
  ok(m, "update public.messages set body = 'x edited' where client_id = " + q(id2) + " and sender_id = auth.uid()");
  assert.strictEqual(code("insert into public.messages(chat_id, body, reply_to, client_id) values (" + q(g) + ", 'x', 999999999, " + q(id2) + ")"), '23505|sc_err_sent');
});
step('AY1/AZ1 create/add: my own block skips that person silently, the rest are added; nobody left = null; attempts count', function () {
  const o = newUser('AY own'), f1 = newUser('AY f1'), f2 = newUser('AY f2'), f3 = newUser('AY f3'), nf = newUser('AY nf');
  befriend(o, f1); befriend(o, f2); befriend(o, f3);
  ok(f2, rpc('sc_block', q(o) + ', true'));          // f2 заблокировал создателя
  ok(f1, rpc('sc_block', q(f3) + ', true'));         // блок между двумя другими — не мешает
  admin("delete from public.sc_rate where kind in ('group', 'gmod')");
  const g = ok(o, rpc('sc_create_group', "'AY class', array[" + q(f1) + "," + q(f2) + "," + q(f3) + "]::uuid[]"));
  assert.strictEqual(admin("select string_agg(user_id::text, ',' order by user_id) from public.chat_members where chat_id = " + q(g)),
    [o, f1, f3].sort().join(','), 'f2 skipped, f1 and f3 added despite their block');
  assert.strictEqual(ok(o, rpc('sc_group_add', q(g) + ", array[" + q(f2) + "]::uuid[]")), '0', 'add: skipped, no error');
  fails(o, rpc('sc_group_add', q(g) + ", array[" + q(nf) + "]::uuid[]"), 'sc_err_not_friends');
  assert.strictEqual(ok(o, rpc('sc_create_group', "'AY solo', array[" + q(f2) + "]::uuid[]")), '', 'nobody valid: null');
  assert.strictEqual(admin("select count(*) from public.chats where title = 'AY solo'"), '0');
  // попытки «никого нельзя» — в лимите групп (3 подряд), не бесконечно
  admin("delete from public.sc_rate where kind = 'group'");
  for (let i = 0; i < 3; i++) ok(o, rpc('sc_create_group', "'AY probe', array[" + q(f2) + "]::uuid[]"));
  fails(o, rpc('sc_create_group', "'AY probe', array[" + q(f2) + "]::uuid[]"), 'sc_err_rate');
  // и в группу добавления (общий с «выгнать/бан» лимит, BD6): 20 подряд
  admin("delete from public.sc_rate where kind = 'gmod'");
  for (let i = 0; i < 20; i++) ok(o, rpc('sc_group_add', q(g) + ", array[" + q(f2) + "]::uuid[]"));
  fails(o, rpc('sc_group_add', q(g) + ", array[" + q(f2) + "]::uuid[]"), 'sc_err_rate');
  admin("delete from public.sc_rate where kind in ('group', 'gmod')");
});
step('AY2 demote (and restrict/kick) of an admin also demotes the admins they appointed, down the chain; owner unaffected', function () {
  const o = newUser('AY2 own'), a = newUser('AY2 a'), b = newUser('AY2 b'), c = newUser('AY2 c'), x = newUser('AY2 x');
  [a, b, c, x].forEach((u) => befriend(o, u));
  admin("delete from public.sc_rate where kind = 'group'");
  const g = ok(o, rpc('sc_create_group', "'AY2', array[" + q(a) + "," + q(b) + "," + q(c) + "," + q(x) + "]::uuid[]"));
  const all = '{"info":true,"delete":true,"ban":true,"add":true,"pin":true,"promote":true}';
  const act = (who, t, what, r) => ok(who, "select public.sc_member_action(" + q(g) + ", " + q(t) + ", " + q(what) + ", null, " + q(r || '{}') + "::jsonb)");
  const role = (u) => admin("select role from public.chat_members where chat_id = " + q(g) + " and user_id = " + q(u));
  act(o, a, 'promote', all); act(a, b, 'promote', all); act(b, c, 'promote', all); act(o, x, 'promote', all);
  act(o, a, 'demote');
  assert.deepStrictEqual([role(a), role(b), role(c), role(x), role(o)], ['member', 'member', 'member', 'admin', 'owner']);
  fails(b, "select public.sc_member_action(" + q(g) + ", " + q(a) + ", 'promote', null, " + q(all) + "::jsonb)", 'sc_err_no_rights');
  act(o, a, 'promote', all); act(a, b, 'promote', all);
  act(o, a, 'restrict');
  assert.deepStrictEqual([role(a), role(b)], ['member', 'member'], 'restrict cascades too');
  act(o, a, 'unrestrict'); act(o, a, 'promote', all); act(a, b, 'promote', all);
  act(o, a, 'kick');
  assert.deepStrictEqual([role(a), role(b), role(x)], ['', 'member', 'admin'], 'kick cascades; other admins stay');
  act(o, x, 'unrestrict');
  assert.strictEqual(role(x), 'admin', 'unrestrict does not demote');
});
step('AZ2 restricted member reaction → sc_err_restricted (not "reactions off")', function () {
  const o = newUser('AZ own'), m = newUser('AZ mem'); befriend(o, m);
  admin("delete from public.sc_rate where kind = 'group'");
  const g = ok(o, rpc('sc_create_group', "'AZ', array[" + q(m) + "]::uuid[]"));
  const mid = ok(o, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'x') returning id");
  ok(o, "select public.sc_member_action(" + q(g) + ", " + q(m) + ", 'restrict')");
  fails(m, "select public.sc_react(" + mid + ", '👍')", 'sc_err_restricted');
});
step('K1 «Поддержка/Support/תמיכה» (look-alikes, with digits/signs) reserved for names and group titles', function () {
  const u = newUser('K1 user'), f = newUser('K1 f'); befriend(u, f);
  const setName = (n) => (admin("delete from public.sc_rate where kind = 'name'"), as(u, "update public.profiles set name = " + q(n) + " where id = auth.uid()"));   // смен имени много — лимит K22 не мешает
  for (const n of ['Поддержка', 'SUPPORT', 'S u p p o r t', '\u0405upport', 'תמיכה', '🛟 Поддержка 2', 'support!!', 'Пoддepжкa'])
    assert.ok(/sc_err_bad_name|sc_err_name_letters/.test(setName(n).err || ''), 'reserved: ' + n);   // Ѕ — не из списка письменностей (BC3)
  // круг 27 (BA4): цифры вместо букв, армянская ս, ™, внутри другого слова или фразы
  for (const n of ['П0ддержка', 'Supp0rt', 'S\u057Dpport', 'Support™', 'Тех. поддержка', 'Техподдержка', 'Служба поддержки', 'Support Team', 'Поддержка · Тест', 'Миша 🛟'])
    assert.ok(/sc_err_bad_name|sc_err_name_letters/.test(setName(n).err || ''), 'reserved (round 27): ' + n);
  for (const n of ['Миша', 'Supper Club', 'Подержанный', 'Анна Ли']) assert.ok(setName(n).ok, 'allowed: ' + n);
  admin("delete from public.sc_rate where kind = 'group'");
  fails(u, rpc('sc_create_group', "'Support', array[" + q(f) + "]::uuid[]"), 'sc_err_title_taken');
  const g = ok(u, rpc('sc_create_group', "'Study', array[" + q(f) + "]::uuid[]"));
  fails(u, rpc('sc_group_update', q(g) + ", " + q(JSON.stringify({ title: 'תמיכה' }))), 'sc_err_title_taken');
  fails(u, rpc('sc_group_update', q(g) + ", " + q(JSON.stringify({ title: 'Техподдержка 24/7' }))), 'sc_err_title_taken');
  // имя админа со знаками — тоже похоже (A — админ этой базы)
  const an = admin("select name from public.profiles where id = " + q(A));
  for (const n of [an + '!', an + '.', '-' + an + '-', an + ' …']) assert.ok(/sc_err_bad_name|sc_err_name_letters/.test(setName(n).err || ''), 'admin look-alike: ' + n);   // знаки — с круга 44 уже по буквам
  // старые имена и названия (до запрета) setup делает нейтральными; админа не трогает (BA5)
  const v = newUser('K1 old');
  admin("set session_replication_role = replica; update public.profiles set name = 'Тех. поддержка' where id = " + q(v) + "; update public.chats set title = 'Support Team' where id = " + q(g));
  admin("update public.profiles set name = 'Поддержка сайта' where id = " + q(A));
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  assert.strictEqual(admin("select name from public.profiles where id = " + q(v)), 'User ' + v.slice(0, 4));
  assert.strictEqual(admin("select title from public.chats where id = " + q(g)), 'Group');
  assert.strictEqual(admin("select name from public.profiles where id = " + q(A)), 'Поддержка сайта', 'site admin kept');
  admin("update public.profiles set name = " + q(an) + " where id = " + q(A));
  assert.strictEqual(admin("select public.profile_name('{\"name\":\"Поддержка\"}'::jsonb, 'x@y.z', " + q(u) + ") like 'User %'"), 't', 'sign-up fallback');
});
step('K2 award: at most 1000 points per user per day; refused award is not stored; next day works', function () {
  const u = newUser('K2 user');
  admin("insert into public.award_keys(key) select 'read:k2-' || g from generate_series(1, 120) g on conflict do nothing");
  admin("delete from public.sc_rate where user_id = " + q(u));
  let got = 0, refused = 0;
  for (let i = 1; i <= 120; i++) {
    if (i % 25 === 0) admin("delete from public.sc_rate where user_id = " + q(u));   // частотный лимит — не про это
    const r = as(u, "select public.award('read:k2-" + i + "')");
    if (r.ok) got++; else { assert.ok(/xp_day_limit/.test(r.err), r.err); refused++; }
  }
  assert.strictEqual(got, 100); assert.strictEqual(refused, 20);
  assert.strictEqual(admin("select xp || '|' || (select count(*) from public.progress where user_id = " + q(u) + ") from public.profiles where id = " + q(u)), '1000|100');
  admin("update public.sc_quota set win = now() - interval '25 hours' where user_id = " + q(u) + " and kind = 'xp_day'");
  ok(u, "select public.award('read:k2-101')");
  assert.strictEqual(admin("select xp from public.profiles where id = " + q(u)), '1010');
});
step('K4 block / pin / member action: empty or unknown person → sc_err_no_user, nothing stored', function () {
  const u = newUser('K4 u'), f = newUser('K4 f'); befriend(u, f);
  admin("delete from public.sc_rate where kind = 'group'");
  const g = ok(u, rpc('sc_create_group', "'K4', array[" + q(f) + "]::uuid[]"));
  const ghost = '6f1c2d3e-4b5a-4c6d-8e9f-0a1b2c3d4e5f';
  for (const x of ['null', q(ghost)]) {
    fails(u, rpc('sc_block', x + ', true'), 'sc_err_no_user');
    fails(u, rpc('sc_pin_user', x + ', true'), 'sc_err_no_user');
    for (const a of ['ban', 'kick', 'promote', 'restrict']) fails(u, "select public.sc_member_action(" + q(g) + ", " + x + ", " + q(a) + ")", 'sc_err_no_user');
  }
  assert.strictEqual(admin("select count(*) from public.user_marks where owner_id = " + q(u)) + admin("select count(*) from public.chat_bans where chat_id = " + q(g)), '00');
});
step('K5 group restriction survives leave/rejoin, kick/re-add, ban/unban/re-add, demote; only unrestrict or a promote by someone allowed lifts it', function () {
  const o = newUser('K5 own'), m = newUser('K5 mem'), a = newUser('K5 adm'); befriend(o, m); befriend(o, a); befriend(a, m);
  admin("delete from public.sc_rate where kind in ('group', 'gadd')");
  const g = ok(o, rpc('sc_create_group', "'K5', array[" + q(m) + "," + q(a) + "]::uuid[]"));
  const act = (who, t, what, r) => as(who, "select public.sc_member_action(" + q(g) + ", " + q(t) + ", " + q(what) + ", null, " + q(r || '{}') + "::jsonb)");
  const send = () => as(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'hi')");
  const add = (who) => { admin("delete from public.sc_rate where kind = 'gadd'"); return as(who, rpc('sc_group_add', q(g) + ", array[" + q(m) + "]::uuid[]")); };
  const restricted = (why) => { admin("delete from public.sc_rate where kind = 'msg'"); assert.ok(/sc_err_restricted/.test(send().err || ''), 'still restricted after ' + why); };
  assert.ok(act(o, a, 'promote', '{"add":true,"promote":true}').ok);
  assert.ok(act(o, m, 'restrict').ok); restricted('restrict');
  assert.ok(as(m, rpc('sc_leave', q(g))).ok); assert.ok(add(o).ok); restricted('leave + re-add');
  assert.ok(act(o, m, 'kick').ok); assert.ok(add(a).ok); restricted('kick + re-add by an admin');
  assert.ok(act(o, m, 'ban').ok); assert.ok(act(o, m, 'unban').ok); assert.ok(add(o).ok); restricted('ban + unban + re-add');
  assert.ok(act(o, m, 'demote').ok); restricted('demote');
  assert.ok(/sc_err_no_rights/.test(act(a, m, 'promote', '{"add":true}').err || ''), 'admin without "ban" cannot promote a restricted member');
  restricted('refused promote');
  assert.ok(act(o, m, 'unrestrict').ok); admin("delete from public.sc_rate where kind = 'msg'"); assert.ok(send().ok, 'unrestrict lifts');
  assert.ok(act(o, m, 'restrict').ok); assert.ok(act(o, m, 'promote', '{}').ok); admin("delete from public.sc_rate where kind = 'msg'"); assert.ok(send().ok, 'owner promote lifts');
  assert.strictEqual(admin("select count(*) from public.chat_restrictions where chat_id = " + q(g)), '0');
  // время вышло — снова можно, и после выхода тоже
  assert.ok(act(o, m, 'demote').ok); assert.ok(as(o, "select public.sc_member_action(" + q(g) + ", " + q(m) + ", 'restrict', " + q(new Date(Date.now() + 3600e3).toISOString()) + ")").ok);
  admin("update public.chat_restrictions set until = now() - interval '1 minute' where chat_id = " + q(g));
  assert.ok(as(m, rpc('sc_leave', q(g))).ok); assert.ok(add(o).ok); admin("delete from public.sc_rate where kind = 'msg'"); assert.ok(send().ok, 'expired restriction is gone');
  fails(m, "update public.chat_members set restricted_until = null where chat_id = " + q(g), 'permission denied');
});
step('K6 one storage budget per person, daily write budget, sign-up data cap, admin DB size', function () {
  const u = newUser('K6 u'), f = newUser('K6 f'); befriend(u, f);
  const store = () => admin("select coalesce((select n from public.sc_quota where user_id = " + q(u) + " and kind = 'store'), 0)");
  const real = () => admin("select coalesce(sum(b), 0) from (select octet_length(to_jsonb(m)::text) b from public.messages m where sender_id = " + q(u) +
    " union all select octet_length(to_jsonb(d)::text) from public.drafts d where user_id = " + q(u) +
    " union all select octet_length((to_jsonb(p) - 'pub_prefs')::text) from public.profiles p where id = " + q(u) +
    " union all select octet_length(to_jsonb(c)::text) from public.chats c where owner_id = " + q(u) + ") x");
  admin("delete from public.sc_rate where kind = 'group'");
  const g = ok(u, rpc('sc_create_group', "'K6', array[" + q(f) + "]::uuid[]"));
  const big = "jsonb_build_object('text', repeat('x', 20000))";
  ok(u, "insert into public.drafts(key, data) values ('k6', " + big + ")");
  for (let i = 0; i < 3; i++) ok(u, "insert into public.drafts(key, data) values ('k6', " + big + ") on conflict (user_id, key) do update set data = excluded.data");
  admin("delete from public.sc_rate where user_id = " + q(u)); ok(u, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'hello')");
  // служебные столбцы (last_msg_at…) не считаем: время бывает на байт короче (нули в конце) — допуск в несколько байт
  assert.ok(Math.abs(store() - real()) <= 8, 'counter follows real size (upsert counted once): ' + store() + ' vs ' + real());
  // полно: новое не пишется, удалить можно, служба/Dashboard не упирается
  admin("update public.sc_quota set n = 50000000 - 100 where user_id = " + q(u) + " and kind = 'store'");
  fails(u, "insert into public.drafts(key, data) values ('k6b', " + big + ")", 'sc_err_store_full');
  admin("delete from public.sc_rate where user_id = " + q(u)); fails(u, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'more')", 'sc_err_store_full');
  fails(u, "update public.drafts set data = jsonb_build_object('text', repeat('y', 40000)) where key = 'k6'", 'sc_err_store_full');
  assert.strictEqual(admin("select count(*) from public.drafts where user_id = " + q(u)), '1');
  const before = +store(); ok(u, "delete from public.drafts where key = 'k6'"); assert.ok(+store() < before - 20000, 'delete frees space');
  admin("insert into public.drafts(user_id, key, data) values (" + q(u) + ", 'dash', " + big + ")");
  admin("delete from public.drafts where user_id = " + q(u) + " and key = 'dash'");
  // перезапись по кругу: 1 ГБ в сутки
  ok(u, "insert into public.drafts(key, data) values ('k6', '{}')");
  admin("update public.sc_quota set n = 1000000000 - 10 where user_id = " + q(u) + " and kind = 'write_day'");
  fails(u, "update public.drafts set data = '{\"a\":1}' where key = 'k6'", 'sc_err_write_budget');
  fails(u, rpc('sc_group_update', q(g) + ", '{\"about\":\"x\"}'"), 'sc_err_write_budget');
  admin("update public.sc_quota set win = now() - interval '25 hours' where user_id = " + q(u) + " and kind = 'write_day'");
  ok(u, "update public.drafts set data = '{\"a\":1}' where key = 'k6'");
  // каждый запуск setup пересчитывает по факту
  admin("update public.sc_quota set n = 123 where user_id = " + q(u) + " and kind = 'store'");
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  assert.strictEqual(+store(), +real(), 'setup recounts');
  // данные регистрации — до 4 КБ
  assert.throws(() => admin("insert into auth.users(email, raw_user_meta_data) values ('k6big@x.y', jsonb_build_object('name', 'Big', 'invite', 'TEST', 'junk', repeat('z', 5000)))"), /bad_signup_data/);
  assert.throws(() => admin("update auth.users set raw_user_meta_data = jsonb_build_object('junk', repeat('z', 5000)) where id = " + q(u)), /bad_signup_data/);
  admin("update auth.users set email = email where id = " + q(u));
  // размер базы — только админу
  fails(u, rpc('admin_db_size', ''), 'not_admin');
  assert.ok(+ok(A, rpc('admin_db_size', '')) > 1000000);
});
step('K8/K9 confirm by link: neutral name from the email start; another letter for a taken Gmail variant is refused', function () {
  const u = admin("insert into auth.users(email, raw_user_meta_data, email_confirmed_at, confirmation_sent_at) values ('k8.neutral@x.y', '{\"name\":\"Evil Name\",\"invite\":\"TEST\"}', null, now()) returning id");
  admin("update auth.users set email_confirmed_at = now() where id = " + q(u));
  assert.strictEqual(admin("select name from public.profiles where id = " + q(u)), 'User ' + u.slice(0, 4), 'neutral, not from the address (round 27)');
  admin("update public.app_secrets set value = 'gmail.com,x.y' where key = 'email_domains'");
  try {
    const g = (em) => admin("insert into auth.users(email, raw_user_meta_data, email_confirmed_at, confirmation_sent_at) values ('" + em + "', '{\"name\":\"Kj g\",\"invite\":\"TEST\"}', null, now() - interval '1 hour') returning id");
    const v1 = g('k9.dup@gmail.com'), v2 = g('k9dup+b@gmail.com');
    admin("update auth.users set confirmation_sent_at = now() where id = " + q(v2));   // ящик ещё свободен — письмо можно
    admin("update auth.users set email_confirmed_at = now() where id = " + q(v1));
    assert.throws(() => admin("update auth.users set confirmation_sent_at = now() where id = " + q(v2)), /email_already_registered/);
    admin("update auth.users set email = email where id = " + q(v2));   // остальное не трогаем
  } finally { admin("update public.app_secrets set value = '' where key = 'email_domains'"); }
});
step('round 27: the rewrite budget is paid only by the writer (member pins/sends never block the owner); insert counts; pin/group edits rate-limited; odd group patch', function () {
  const o = newUser('R27 own'), m = newUser('R27 mem'); befriend(o, m);
  admin("delete from public.sc_rate where kind = 'group'");
  const g = ok(o, rpc('sc_create_group', "'R27', array[" + q(m) + "]::uuid[]"));
  const wd = (u) => admin("select coalesce((select n from public.sc_quota where user_id = " + q(u) + " and kind = 'write_day'), 0)");
  const w0 = wd(o);
  const mid = ok(o, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'x') returning id");
  for (let i = 0; i < 5; i++) { admin("delete from public.sc_rate where user_id = " + q(m)); ok(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'hi')"); ok(m, rpc('sc_pin_message', q(g) + ", " + (i % 2 ? 'null' : mid))); }
  assert.strictEqual(wd(o), w0, 'owner pays nothing for the member');
  assert.ok(+wd(m) > 0, 'the member pays for own pins');
  // владелец «полон», участник всё равно пишет и закрепляет
  admin("update public.sc_quota set n = 1000000000 where user_id = " + q(o) + " and kind = 'write_day'");
  admin("update public.sc_quota set n = 50000000 where user_id = " + q(o) + " and kind = 'store'");
  admin("delete from public.sc_rate where user_id = " + q(m));
  ok(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'still')"); ok(m, rpc('sc_pin_message', q(g) + ", " + mid));
  // закреп по кругу — лимит
  admin("delete from public.sc_rate where user_id = " + q(m));
  let refused = 0; for (let i = 0; i < 25; i++) if (!as(m, rpc('sc_pin_message', q(g) + ", null")).ok) refused++;
  assert.ok(refused >= 4, 'pin loop limited: ' + refused);
  admin("update public.sc_quota set n = 0 where user_id = " + q(o));
  admin("delete from public.sc_rate where user_id = " + q(o));
  let gr = 0; for (let i = 0; i < 25; i++) if (!as(o, rpc('sc_group_update', q(g) + ", '{\"about\":\"a" + i + "\"}'")).ok) gr++;
  assert.ok(gr >= 4, 'group edit loop limited: ' + gr);
  // удалить и вставить черновик — тоже запись
  const before = +wd(o);
  for (let i = 0; i < 3; i++) { ok(o, "delete from public.drafts where key = 'r27'"); ok(o, "insert into public.drafts(key, data) values ('r27', jsonb_build_object('t', repeat('x', 5000)))"); }
  assert.ok(+wd(o) - before > 15000, 'delete + insert counted');
  // странные значения в правке группы — понятный отказ, не сырая ошибка
  admin("delete from public.sc_rate where user_id = " + q(o));
  fails(o, rpc('sc_group_update', q(g) + ", '{\"autodel_scope\":\"x\"}'"), 'sc_err_generic');
  ok(o, rpc('sc_group_update', q(g) + ", '{\"banned_words\":null}'"));
  assert.strictEqual(admin("select banned_words::text from public.chats where id = " + q(g)), '{}');
  // отчёты о проблемах в общий бюджет не входят (у них свой предел)
  const s0 = admin("select n from public.sc_quota where user_id = " + q(o) + " and kind = 'store'");
  ok(o, "insert into public.issues(info) values (jsonb_build_object('text', repeat('z', 3000)))");
  assert.strictEqual(admin("select n from public.sc_quota where user_id = " + q(o) + " and kind = 'store'"), s0);
  // аккаунт удалён — его счётчики тоже
  admin("delete from auth.users where id = " + q(m));
  assert.strictEqual(admin("select count(*) from public.sc_quota where user_id = " + q(m)), '0');
});
step('round 28: letters only from the site scripts (BC3/BD5), titles ≠ admin name (BC4), same data is not written (BC2), support with full space (BC6), blocked do not see read times (BD4), kick/add loop (BD6)', function () {
  const lit = (x) => "'" + String(x).replace(/'/g, "''") + "'";
  const u = newUser('R28 u'), f = newUser('R28 f'), o = newUser('R28 o');
  befriend(u, f); befriend(o, f); befriend(o, u);
  const setName = (n) => (admin("delete from public.sc_rate where kind = 'name'"), as(u, "update public.profiles set name = " + lit(n) + " where id = auth.uid()"));   // смен имени много — лимит K22 не мешает
  // похожие буквы из других письменностей, смесь письменностей в слове, форматные знаки — понятный отказ
  const looks = ['ꜱᴜᴘᴘᴏʀᴛ', 'Supp\u1D0Frt', 'Suppo\u0433t', 'Поддер\u0497ка', 'Поддерж\u049Bа', '\u13DAupport', '\u13A2ест \u13AAдмин', '\uA4E2upport',
    '\u054Fupport', 'Под\u146Fержка', 'Те\u03F2т Админ', 'Тест Ад\u1D0Dи\u029C', 'Te\u{13430}st'];
  for (const n of looks) assert.ok(/sc_err_name_letters/.test(setName(n).err || ''), 'look-alike: ' + n);
  // честные имена на всех языках сайта
  for (const n of ['Анна Ёлкина', 'Йосиф', 'Олена Ґудзь', 'Їжак Євген', 'Ўладзімір', 'דני כהן', 'שָׁלוֹם', 'محمد علي', 'مُحَمَّد', 'አበበ በቀለ',
                   'José Zoë', "O'Brien", 'Анна-Мария', 'Миша', 'Sam'])
    assert.ok(setName(n).ok, 'honest name: ' + n + ' ' + (setName(n).err || ''));
  // регистрация: тот же список, свой код (сайт говорит, какие буквы можно)
  let err = '';
  try { admin("insert into auth.users(email, raw_user_meta_data) values ('r28x@x.y', '{\"name\":\"\u13A2ест\",\"invite\":\"TEST\"}')"); } catch (e) { err = String(e.stderr || e.message); }
  assert.ok(/bad_name_letters/.test(err), 'sign-up: ' + err);
  // название группы: те же буквы; и не имя админа сайта (BC4)
  admin("delete from public.sc_rate where user_id = " + q(u));
  fails(u, rpc('sc_create_group', lit('\uA4E2upport') + ", array[" + q(f) + "]::uuid[]"), 'sc_err_name_letters');
  const an = admin("select name from public.profiles where id = " + q(A));
  fails(u, rpc('sc_create_group', lit(an) + ", array[" + q(f) + "]::uuid[]"), 'sc_err_title_taken');
  fails(u, rpc('sc_create_group', lit(an + '!') + ", array[" + q(f) + "]::uuid[]"), 'sc_err_title_taken');
  const g = ok(u, rpc('sc_create_group', lit('Группа 8А 👍 (2026)') + ", array[" + q(f) + "," + q(o) + "]::uuid[]"));
  fails(u, rpc('sc_group_update', q(g) + ", " + lit(JSON.stringify({ title: 'Те\u03F2т' }))), 'sc_err_name_letters');
  fails(u, rpc('sc_group_update', q(g) + ", " + lit(JSON.stringify({ title: '-' + an + '-' }))), 'sc_err_title_taken');
  ok(u, rpc('sc_group_update', q(g) + ", " + lit(JSON.stringify({ title: 'שיעורי בית 2' }))));
  // старое: название = имя админа — setup делает «Group»; имя с необычными буквами (не «поддержка») не трогает
  admin("set session_replication_role = replica; update public.chats set title = " + lit(an) + " where id = " + q(g) + "; update public.profiles set name = 'Ꭺнна' where id = " + q(f));
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  assert.strictEqual(admin("select title from public.chats where id = " + q(g)), 'Group');
  assert.strictEqual(admin("select name from public.profiles where id = " + q(f)), 'Ꭺнна');
  // то же самое ещё раз — строка не пишется вовсе (ни WAL, ни бюджета); сайт получает обычный ответ
  const big = "jsonb_build_object('t', repeat('x', 300000))";
  ok(u, "insert into public.drafts(key, data, updated_at) values ('r28', " + big + ", '2026-01-01') on conflict (user_id, key) do update set data = excluded.data, updated_at = excluded.updated_at");
  const ver = () => admin("select xmin from public.drafts where user_id = " + q(u) + " and key = 'r28'");
  const wd = () => admin("select coalesce((select n from public.sc_quota where user_id = " + q(u) + " and kind = 'write_day'), 0)");
  const v0 = ver(), w0 = wd();
  for (let i = 0; i < 5; i++) ok(u, "insert into public.drafts(key, data, updated_at) values ('r28', " + big + ", '2026-01-01') on conflict (user_id, key) do update set data = excluded.data, updated_at = excluded.updated_at");
  assert.strictEqual(ver(), v0, 'same draft: no new row version'); assert.strictEqual(wd(), w0, 'same draft: no write');
  const pv = admin("select xmin from public.profiles where id = " + q(u));
  ok(u, "update public.profiles set name = 'Sam' where id = auth.uid()"); ok(u, "update public.profiles set name = 'Sam' where id = auth.uid()");
  assert.strictEqual(admin("select xmin from public.profiles where id = " + q(u)), pv, 'same name: not written');
  ok(A, rpc('admin_ban', q(o) + ', false'));   // повторный «не забанен» — без ошибки
  // место 50 МБ кончилось — написать в поддержку всё равно можно (BC6)
  admin("update public.sc_quota set n = 50000000 where user_id = " + q(u) + " and kind = 'store'");
  admin("delete from public.sc_rate where user_id = " + q(u));
  fails(u, "insert into public.drafts(key, data) values ('r28b', '{\"t\":1}')", 'sc_err_store_full');
  const sup = ok(u, rpc('sc_support_open', ''));
  ok(u, "insert into public.messages(chat_id, body) values (" + q(sup) + ", 'help, my space is full')");
  admin("update public.sc_quota set n = 0 where user_id = " + q(u) + " and kind = 'store'");
  // «прочитал» и «я в чате» в строке участника не двигаются ни у кого — с блоком и без одинаково (её читают все в чате);
  // sc_read_state отдаёт настоящее, кроме тех, с кем блок (BD4, круг 29 BE3)
  admin("delete from public.sc_rate");
  const g2 = ok(o, rpc('sc_create_group', "'R28 read', array[" + q(u) + "," + q(f) + "]::uuid[]"));
  const t0 = admin("select last_read_at from public.chat_members where chat_id = " + q(g2) + " and user_id = " + q(o));
  ok(o, rpc('sc_block', q(u) + ', true'));
  ok(f, "insert into public.messages(chat_id, body) values (" + q(g2) + ", 'news')");
  ok(o, rpc('sc_mark_read', q(g2))); ok(o, rpc('sc_here', q(g2) + ', true'));
  ok(u, rpc('sc_mark_read', q(g2))); ok(f, rpc('sc_mark_read', q(g2))); ok(f, rpc('sc_here', q(g2) + ', true'));
  // у всех троих строка как при вступлении: по ней не отличить, у кого блок
  assert.strictEqual(ok(f, "select count(*) from public.chat_members where chat_id = " + q(g2) + " and last_read_at = joined_at and here_at is null"), '3', 'rows: same pattern for all');
  // через блок: не настоящее, а его последнее сообщение — o ещё ничего не писал (круг 30, BG2/BH2)
  assert.strictEqual(ok(u, "select coalesce(last_read_at::text, 'none') from public.sc_read_state(" + q(g2) + ") where user_id = " + q(o)), 'none', 'blocked: not the real time');
  assert.ok(ok(f, "select last_read_at from public.sc_read_state(" + q(g2) + ") where user_id = " + q(o)) > t0, 'others: real time');
  assert.strictEqual(ok(o, "select (x->>'unread') from json_array_elements(public.sc_my_chats()) x where x->>'id' = " + q(g2)), '0', 'own unread uses the real time');
  ok(o, rpc('sc_block', q(u) + ', false'));
  ok(o, rpc('sc_mark_read', q(g2)));
  assert.ok(ok(u, "select last_read_at from public.sc_read_state(" + q(g2) + ") where user_id = " + q(o)) > t0, 'unblocked: real time again');
  assert.strictEqual(ok(f, "select count(*) from public.chat_members where chat_id = " + q(g2) + " and last_read_at = joined_at and here_at is null"), '3', 'rows: same without a block');
  // выгнать/добавить по кругу: общий лимит, «добавил» — не чаще раза в час, служебные строки — в суточный предел (BD6)
  admin("delete from public.sc_rate where user_id = " + q(o));
  let refused = 0;
  for (let i = 0; i < 15; i++) {
    if (!as(o, "select public.sc_member_action(" + q(g2) + ", " + q(f) + ", 'kick')").ok) refused++;
    if (!as(o, rpc('sc_group_add', q(g2) + ", array[" + q(f) + "]::uuid[]")).ok) refused++;
  }
  assert.ok(refused >= 8, 'kick/add loop limited: ' + refused);
  assert.strictEqual(admin("select count(*) from public.sc_notifications where user_id = " + q(f) + " and kind = 'added' and chat_id = " + q(g2)), '1');
  assert.strictEqual(admin("select count(*) from public.sc_notifications where user_id = " + q(f) + " and kind = 'added' and chat_id = " + q(g2) + " and created_at > now() - interval '5 seconds' and created_at < (select min(created_at) + interval '1 second' from public.sc_notifications where user_id = " + q(f) + " and chat_id = " + q(g2) + ")"), '1');
  admin("insert into public.sc_quota(user_id, kind, n) values (" + q(o) + ", 'msgday', 1500) on conflict (user_id, kind) do update set n = 1500, win = now()");
  admin("delete from public.sc_rate where user_id = " + q(o));
  const sys = () => admin("select count(*) from public.messages where chat_id = " + q(g2) + " and kind = 'system'");
  const s1 = sys();
  ok(o, "select public.sc_member_action(" + q(g2) + ", " + q(f) + ", 'kick')"); ok(o, rpc('sc_group_add', q(g2) + ", array[" + q(f) + "]::uuid[]"));
  assert.strictEqual(+sys(), +s1 + 2, 'over the day cap: system lines still written (gmod limit bounds them, BE7)');
  // название группы из одних невидимых знаков — нельзя (BE6)
  admin("delete from public.sc_rate where user_id = " + q(o));
  for (const t of ['\u200D', '\u00AD\u00AD', '\uFE0F', ' \u200B ']) {
    fails(o, rpc('sc_create_group', "E'" + t + "', array[" + q(f) + "]::uuid[]"), 'sc_err_title');
    fails(o, rpc('sc_group_update', q(g2) + ", jsonb_build_object('title', E'" + t + "')"), 'sc_err_title');
  }
  ok(o, rpc('sc_group_update', q(g2) + ", '{\"title\":\"🎉\"}'"));
});
step('round 30: read ticks not from join time (BH2), not before own message across a block (BG2), muted/sent/bans closed (BH1), titles (BG3), 5.0 (BH4), Storage write rights (BG1)', function () {
  const o = newUser('R30 o'), u = newUser('R30 u'), f = newUser('R30 f'), n = newUser('R30 n');
  [u, f, n].forEach(function (x) { befriend(o, x); });
  admin("delete from public.sc_rate");
  const g = ok(o, rpc('sc_create_group', "'R30', array[" + q(u) + "," + q(f) + "]::uuid[]"));
  const rs = (viewer, who) => ok(viewer, "select coalesce(last_read_at::text, 'none') from public.sc_read_state(" + q(g) + ") where user_id = " + q(who));
  ok(f, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'before n')");
  // добавили n: старое у него не «новое», но и «Прочитано» его вступление не ставит (BH2)
  ok(o, rpc('sc_group_add', q(g) + ", array[" + q(n) + "]::uuid[]"));
  assert.strictEqual(rs(f, n), 'none', 'join is not a read for others');
  assert.notStrictEqual(rs(n, n), 'none', 'own: join time');
  assert.strictEqual(ok(n, "select (x->>'unread') from json_array_elements(public.sc_my_chats()) x where x->>'id' = " + q(g)), '0', 'old messages not unread for the new member');
  // через блок — не раньше его же последнего сообщения, третьему — как было (BG2)
  admin("update public.chat_reads set last_read_at = now() + interval '1 minute' where chat_id = " + q(g) + " and user_id = " + q(f));   // f прочитал позже, чем писал
  const sentF = admin("select max(created_at) from public.messages where chat_id = " + q(g) + " and sender_id = " + q(f));
  const thirdBefore = rs(o, f);
  ok(f, rpc('sc_block', q(u) + ', true'));
  assert.strictEqual(ok(u, "select (last_read_at >= " + q(sentF) + ")::text from public.sc_read_state(" + q(g) + ") where user_id = " + q(f)), 'true', 'blocked: not before own last message');
  assert.strictEqual(rs(o, f), thirdBefore, 'third party: same with a block');
  ok(f, rpc('sc_block', q(u) + ', false'));
  // «без звука» и «когда писал» — не в строке участника; muted — только себе (BH1)
  ok(u, rpc('sc_mute', q(g) + ', true'));
  ok(u, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'u here')");
  assert.strictEqual(ok(f, "select count(*) from public.chat_members where chat_id = " + q(g) + " and (muted or last_sent_at is not null)"), '0', 'rows show nothing');
  assert.strictEqual(ok(u, rpc('sc_muted', q(g))), 't'); assert.strictEqual(ok(f, rpc('sc_muted', q(g))), 'f', 'own only');
  assert.strictEqual(ok(u, "select (x->>'muted') from json_array_elements(public.sc_my_chats()) x where x->>'id' = " + q(g)), 'true');
  ok(u, rpc('sc_mute', q(g) + ', false'));
  assert.strictEqual(ok(u, rpc('sc_muted', q(g))), 'f');
  ok(o, rpc('sc_group_update', q(g) + ", '{\"slow_sec\": 30}'"));
  fails(u, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'too fast')", 'sc_err_slow');   // медленный режим — по закрытому времени
  ok(o, rpc('sc_group_update', q(g) + ", '{\"slow_sec\": 0}'"));
  // баны — только тем, кто может банить
  ok(o, "select public.sc_member_action(" + q(g) + ", " + q(n) + ", 'ban')");
  assert.strictEqual(ok(o, "select count(*) from public.chat_bans where chat_id = " + q(g)), '1', 'owner sees bans');
  assert.strictEqual(ok(u, "select count(*) from public.chat_bans where chat_id = " + q(g)), '0', 'member does not');
  ok(o, "select public.sc_member_action(" + q(g) + ", " + q(u) + ", 'promote', null, '{\"ban\": true}')");
  assert.strictEqual(ok(u, "select count(*) from public.chat_bans where chat_id = " + q(g)), '1', 'admin with the ban right sees them');
  // названия из видимых знаков — можно, из невидимых — нет (BG3)
  for (const t of [':)', '???', '!!!', '$$$', '…', '-']) {
    admin("delete from public.sc_rate");
    ok(o, rpc('sc_group_update', q(g) + ", jsonb_build_object('title', " + q(t) + ")"));
  }
  admin("delete from public.sc_rate");
  ok(o, rpc('sc_create_group', "'!!!', array[" + q(f) + "]::uuid[]"));
  fails(o, rpc('sc_group_update', q(g) + ", jsonb_build_object('title', E'\u200B')"), 'sc_err_title');
  // 5.0 и 1e1 — целые; «5» строкой и 1e400 — свой отказ, не сырая ошибка (BH4)
  for (const [j, want] of [['{"slow_sec": 5.0}', '5'], ['{"autodel_sec": 3600.0}', '3600'], ['{"slow_sec": 1e1}', '10'], ['{"slow_sec": -0}', '0']]) {
    admin("delete from public.sc_rate");
    ok(o, rpc('sc_group_update', q(g) + ", " + q(j)));
    assert.strictEqual(admin("select " + (j.indexOf('autodel') > 0 ? 'autodel_sec' : 'slow_sec') + " from public.chats where id = " + q(g)), want, j);
  }
  for (const j of ['{"slow_sec": 1e400}', '{"slow_sec": "5"}', '{"autodel_sec": 1.5}']) { admin("delete from public.sc_rate"); fails(o, rpc('sc_group_update', q(g) + ", " + q(j)), 'sc_err_generic'); }
  ok(o, rpc('sc_group_update', q(g) + ", '{\"slow_sec\": 0, \"autodel_sec\": 0}'"));
  // запись самого Storage (без пользователя): по подписанной ссылке — нет; после «выгнали» — нет; на файл с сообщением — нет (BG1)
  const adminFails = (sql, code) => { try { admin(sql); } catch (e) { if (String(e.stderr || e.message).indexOf(code) >= 0) return; throw e; } throw new Error('expected ' + code + ': ' + sql); };
  const put = (who, name, op) => "select set_config('storage.operation', " + q(op || 'storage.object.upload') + ", false); insert into storage.objects(bucket_id, name, metadata) values ('chat', " + q(g + '/' + who + '/' + name) + ", '{\"size\": 10, \"mimetype\": \"image/png\"}')";
  adminFails(put(f, 'sig.png', 'storage.object.upload_signed'), 'sc_err_generic');
  admin(put(f, 'ok.png'));
  admin("delete from public.sc_rate");
  ok(f, "insert into public.messages(chat_id, kind, media_path) values (" + q(g) + ", 'photo', " + q(g + '/' + f + '/ok.png') + ")");
  adminFails("update storage.objects set metadata = '{\"size\": 99, \"mimetype\": \"image/png\"}' where name = " + q(g + '/' + f + '/ok.png'), 'sc_err_generic');
  adminFails("update storage.objects set name = " + q(g + '/' + f + '/moved.png') + " where name = " + q(g + '/' + f + '/ok.png'), 'sc_err_generic');
  ok(o, "select public.sc_member_action(" + q(g) + ", " + q(f) + ", 'kick')");
  adminFails(put(f, 'late.png'), 'sc_err_not_member');
});
step('round 31: titles need a visible sign (BI4), banned person not revealed on add (BI5), setup clears here_at (BI6) and planted push copies (BI3)', function () {
  const o = newUser('R31 o'), f = newUser('R31 f'), x = newUser('R31 x');
  befriend(o, f); befriend(o, x); befriend(f, x);
  admin("delete from public.sc_rate");
  const g = ok(o, rpc('sc_create_group', "'R31', array[" + q(f) + "," + q(x) + "]::uuid[]"));
  // одни соединяемые значки разных письменностей — нельзя; с буквой, цифрой, знаком или эмодзи — можно
  for (const t of ['\\u135D\\u135D\\u135D', '\\u0301\\u0308', '\\u05B0\\u05B4\\u05BC', '\\u0E31\\u0E34', '\\u093C\\u094D', '\\u064B\\u0670', '\\u20DD\\u20E3', '\\u3164\\u2800', '\\u200B\\uFEFF\\u2060', '\\U000E0041\\uFE0F']) {
    admin("delete from public.sc_rate");
    fails(o, rpc('sc_group_update', q(g) + ", jsonb_build_object('title', E'" + t + "')"), 'sc_err_title');
    fails(o, rpc('sc_create_group', "E'" + t + "', array[" + q(f) + "]::uuid[]"), 'sc_err_title');
  }
  for (const t of ['ሀ\\u135D', 'ש\\u05B8', '٣', '…', '🎉', ':)']) { admin("delete from public.sc_rate"); ok(o, rpc('sc_group_update', q(g) + ", jsonb_build_object('title', E'" + t + "')")); }
  // бан: участник без права банить слышит «не всех добавили», а не «забанен»; владелец снимает бан добавлением
  admin("delete from public.sc_rate");
  ok(o, "select public.sc_member_action(" + q(g) + ", " + q(x) + ", 'ban')");
  ok(o, rpc('sc_group_update', q(g) + ", '{\"p_add\": true}'"));
  assert.strictEqual(ok(f, rpc('sc_group_add', q(g) + ", array[" + q(x) + "]::uuid[]")), '0', 'member: quietly not added');
  assert.strictEqual(ok(o, rpc('sc_group_add', q(g) + ", array[" + q(x) + "]::uuid[]")), '1', 'owner: added');
  // setup: старые here_at обнуляются; подложенные варианты чужого адреса удаляются, свои — сливаются
  admin("update public.chat_members set here_at = now() where chat_id = " + q(g));
  const E = 'https://fcm.googleapis.com/fcm/send/r31tok';
  admin("delete from public.push_subs where endpoint like '%r31tok%'");
  admin("insert into public.push_subs(endpoint, user_id, p256dh, auth) values ('" + E + "', " + q(f) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA'), ('" + E + "?x=1', " + q(x) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA'), ('" + E + "/', " + q(x) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA'), ('https://FCM.googleapis.com/fcm/send/r31tok#', " + q(f) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA'), ('https://fcm.googleapis.com/fcm//send/r31tok2', " + q(x) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA')");
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/schema.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  assert.strictEqual(admin("select count(*) from public.chat_members where here_at is not null"), '0', 'here_at cleared');
  assert.strictEqual(admin("select string_agg(endpoint || '=' || (user_id = " + q(f) + "), ',' order by endpoint) from public.push_subs where endpoint like '%r31tok%'"),
    E + '=true,https://fcm.googleapis.com/fcm/send/r31tok2=false', 'copies removed, own merged, lone variant renamed');
  admin("delete from public.push_subs where endpoint like '%r31tok%'");
});
step('round 32/33: admin list per sender, manual reports never hidden (BM1, BO1, BO2), expired messages purged (BM4), files only via a live message (BN1), member first (BN3), raw DB errors (K4)', function () {
  const o = newUser('R32 o'), f = newUser('R32 f'), x = newUser('R32 x');
  befriend(o, f);
  admin("delete from public.sc_rate");
  // BM1: 12 авто-ошибок одного, одна ручная другого, 7 гостевых с одного адреса, решённая — после нерешённых.
  // Круг 33: ручная нерешённая заявка не прячется за 5 новыми ошибками того же человека (BO1); гость — адрес + email,
  // без человека и адреса (удалённый аккаунт) — каждая заявка сама по себе (BO2)
  admin("delete from public.issues");
  const R = "set session_replication_role = replica; ";
  const oman = admin(R + "insert into public.issues(user_id, info, created_at) values (" + q(o) + ", '{\"type\":\"user\",\"text\":\"help\"}', now() - interval '2 days') returning id");
  admin(R + "insert into public.issues(user_id, info, created_at) select " + q(o) + ", '{\"error\":\"spam\"}', now() - g * interval '1 minute' from generate_series(1, 12) g");
  const fid = admin(R + "insert into public.issues(user_id, info, created_at) values (" + q(f) + ", '{\"type\":\"user\",\"text\":\"real\"}', now() - interval '1 day') returning id");
  admin(R + "insert into public.issues(user_id, info, src) select null, '{\"type\":\"guest\",\"text\":\"g\"}', 'ipx' from generate_series(1, 7)");
  admin(R + "insert into public.issues(user_id, info, src) select null, jsonb_build_object('type', 'guest', 'email', 'g' || g || '@x.y'), 'ipx' from generate_series(1, 3) g");
  admin(R + "insert into public.issues(user_id, info) select null, '{\"error\":\"gone\"}' from generate_series(1, 6)");
  const rid = admin(R + "insert into public.issues(user_id, info, resolved) values (" + q(x) + ", '{\"type\":\"user\",\"text\":\"done\"}', true) returning id");
  const list = JSON.parse(ok(A, "select public.admin_issues()"));
  const man = (r) => !r.resolved && (r.info.type === 'user' || r.info.type === 'guest');
  const firstAuto = list.findIndex((r) => !man(r));
  assert.ok(firstAuto === 12 && list.slice(0, 12).every(man), 'unresolved manual reports first (2 users + 10 guests): ' + firstAuto);
  assert.ok([fid, oman].every((id) => list.some((r) => String(r.id) === id)));
  const mine = list.filter((r) => r.who === L('R32 o') && r.info.error);
  assert.strictEqual(mine.length, 5, 'at most 5 automatic errors from one sender');
  assert.strictEqual(mine[0].hidden, 7, 'newest error row says how many are hidden: ' + JSON.stringify(mine[0]));
  assert.ok(list.filter((r) => r.who === L('R32 o')).every((r) => r === mine[0] || r.hidden == null));
  assert.strictEqual(list.filter((r) => r.info.type === 'guest' && !r.info.email).length, 7, 'guest reports are manual: all 7 shown (BQ1)');
  assert.strictEqual(list.filter((r) => r.info.type === 'guest' && r.info.email).length, 3, 'same address, other emails: each shown');
  assert.strictEqual(list.filter((r) => r.info.error === 'gone').length, 6, 'no person, no address: never grouped');
  assert.ok(list.every((r) => r.hidden == null || r.hidden === 7), JSON.stringify(list.map((r) => r.hidden)));
  assert.strictEqual(String(list[list.length - 1].id), rid, 'resolved after the unresolved');
  assert.ok(!('ord' in list[0]), 'no helper fields');
  admin("delete from public.issues");
  // BM4: истёкшие сообщения стираются, вместе с реакцией и закрепом; живые — нет
  const g = ok(o, rpc('sc_create_group', "'R32', array[" + q(f) + "]::uuid[]"));
  admin("insert into storage.objects(bucket_id, name) values ('chat', " + q(g + '/' + o + '/live.jpg') + "), ('chat', " + q(g + '/' + o + '/exp.jpg') + "), ('chat', " + q(g + '/' + o + '/unsent.jpg') + ")");
  const live = admin("insert into public.messages(chat_id, sender_id, body, media_path) values (" + q(g) + ", " + q(o) + ", 'live', " + q(g + '/' + o + '/live.jpg') + ") returning id");
  const dead = admin("insert into public.messages(chat_id, sender_id, body, media_path, expires_at) values (" + q(g) + ", " + q(o) + ", 'old', " + q(g + '/' + o + '/exp.jpg') + ", now() - interval '2 minutes') returning id");
  admin("insert into public.reactions(message_id, user_id, emoji) values (" + dead + ", " + q(f) + ", '👍')");
  admin("update public.chats set pinned_msg_id = " + dead + " where id = " + q(g));
  // BN1: участник видит только файл живого сообщения; автор — и свои неотправленные
  const vis = (u) => ok(u, "select coalesce(string_agg(split_part(name, '/', 3), ',' order by name), '') from storage.objects where bucket_id = 'chat' and name like " + q(g + '/%'));
  assert.strictEqual(vis(f), 'live.jpg', 'member: only the file of a live message');
  assert.strictEqual(vis(o), 'exp.jpg,live.jpg,unsent.jpg', 'uploader: own files');
  assert.strictEqual(vis(x), '', 'not a member: nothing');
  fails(o, "select public.sc_expired_purge(10)", 'permission denied');
  assert.strictEqual(admin("select public.sc_expired_purge(500)") >= '1', true);
  assert.strictEqual(admin("select count(*) from public.messages where id in (" + live + ", " + dead + ")"), '1');
  assert.strictEqual(admin("select count(*) from public.reactions where message_id = " + dead), '0');
  assert.strictEqual(admin("select coalesce(pinned_msg_id::text, 'none') from public.chats where id = " + q(g)), 'none');
  // BN3: не участник — «не участник» и для настоящей группы, и для случайного id
  const rnd = '00000000-0000-4000-8000-000000000032';
  for (const c of [g, rnd]) {
    fails(x, rpc('sc_group_delete', q(c)), 'sc_err_not_member');
    fails(x, rpc('sc_pin_message', q(c) + ', null'), 'sc_err_not_member');
    fails(x, rpc('sc_group_update', q(c) + ", '{\"only_admins\": true}'"), 'sc_err_not_member');
    fails(x, rpc('sc_group_add', q(c) + ", array[" + q(f) + "]::uuid[]"), 'sc_err_not_member');
    fails(x, "insert into public.messages(chat_id, kind, body) values (" + q(c) + ", 'system', '{}')", 'sc_err_not_member');
  }
  // K4: 250 запрещённых слов — первые 200 по порядку; прямая запись с пустым/null — свой код, без сырого 23502/23514
  admin("delete from public.sc_rate");
  ok(o, rpc('sc_group_update', q(g) + ", jsonb_build_object('banned_words', (select jsonb_agg('w' || n order by n) from generate_series(1, 250) n))"));
  assert.strictEqual(admin("select cardinality(banned_words) || ' ' || banned_words[1] || ' ' || banned_words[200] from public.chats where id = " + q(g)), '200 w1 w200');
  for (const bad of ["insert into public.drafts(key, data) values ('', '{}')", "insert into public.drafts(key, data) values (null, '{}')",
    "insert into public.issues(info) values (null)", "update public.profiles set prefs = null where id = " + q(o)]) {
    const e = fails(o, bad, 'sc_err_generic');
    assert.ok(!/2350[0-9]|23514|Failing row/.test(e), e);
  }
  // свои коды проходят как есть, с подсказкой (сколько ждать)
  admin("delete from public.sc_rate");
  let e = '';
  for (let i = 0; i < 25 && !/sc_err_rate/.test(e); i++) { const r = as(o, rpc('sc_group_update', q(g) + ", '{\"slow_sec\": 0}'")); e = r.ok ? '' : r.err; }
  assert.ok(/sc_err_rate/.test(e) && /HINT:\s+\d+/.test(e), 'rate code and hint kept: ' + e);
  assert.ok(Number(admin("select count(*) from pg_proc where position('aac_k4_guard' in prosrc) > 0")) >= 30, 'site functions guarded');
  assert.strictEqual(admin("select count(*) from pg_proc where prosrc like '%aac_k4_guard%aac_k4_guard%aac_k4_guard%'"), '0', 'not wrapped twice');
});
step('round 34: guest reports are manual too (BQ1); a kicked member cannot delete the file of his live message (BR2)', function () {
  const R = "set session_replication_role = replica; ";
  admin("delete from public.issues");
  // 7 гостевых ручных с одного адреса и email — все видны, впереди 12 новых авто-ошибок; hidden — только нерешённые
  admin(R + "insert into public.issues(user_id, info, src, created_at) select null, '{\"type\":\"guest\",\"text\":\"g\",\"email\":\"z@x.y\"}', 'ip34', now() - interval '3 days' - g * interval '1 minute' from generate_series(1, 7) g");
  admin(R + "insert into public.issues(user_id, info, src) select null, '{\"error\":\"auto\",\"email\":\"z@x.y\"}', 'ip34' from generate_series(1, 300)");
  admin(R + "insert into public.issues(user_id, info, src, resolved) select null, '{\"error\":\"old\",\"email\":\"z@x.y\"}', 'ip34', true from generate_series(1, 4)");
  const list = JSON.parse(ok(A, "select public.admin_issues()"));
  assert.deepStrictEqual(list.slice(0, 7).map((r) => r.info.type), Array(7).fill('guest'), 'guest manual reports first, all 7');
  const autos = list.filter((r) => r.info.error === 'auto');
  assert.strictEqual(autos.length, 5);
  assert.strictEqual(autos[0].hidden, 295, 'only unresolved autos counted: ' + autos[0].hidden);
  assert.strictEqual(list.filter((r) => r.info.error === 'old').length, 0, 'resolved autos behind the unresolved ones of the same person');
  assert.strictEqual(admin("select public.issue_manual('{\"type\":\"user\"}') and public.issue_manual('{\"type\":\"guest\"}') and not public.issue_manual('{\"type\":\"checker_unparsed\"}') and not public.issue_manual('\"x\"')"), 't');
  admin("delete from public.issues");
  // BR2: файл живого сообщения — права как у sc_delete_message; файл без сообщения — автор может
  const o = newUser('R34 o'), k = newUser('R34 k');
  befriend(o, k); admin("delete from public.sc_rate");
  const g = ok(o, rpc('sc_create_group', "'R34', array[" + q(k) + "]::uuid[]"));
  const live = g + '/' + k + '/live.jpg', lone = g + '/' + k + '/lone.jpg';
  admin("insert into storage.objects(bucket_id, name) values ('chat', " + q(live) + "), ('chat', " + q(lone) + ")");
  ok(k, "insert into public.messages(chat_id, kind, media_path) values (" + q(g) + ", 'photo', " + q(live) + ")");
  const del = (u, n) => ok(u, "select set_config('request.method', 'DELETE', false) \\g /dev/null\ndelete from storage.objects where name = " + q(n) + " returning name");
  ok(o, rpc('sc_member_action', q(g) + ", " + q(k) + ", 'kick', null, '{}'"));
  assert.strictEqual(del(k, live), '', 'kicked: cannot delete the file of his live message');
  assert.strictEqual(del(k, lone), lone, 'own file with no message: still deletable');
  assert.strictEqual(del(o, live), live, 'owner (delete right): can');
});
step('round 37: slow mode timer survives leave + re-add and kick + re-add (BX2)', function () {
  const o = newUser('R37 o'), m = newUser('R37 m'); befriend(o, m);
  admin("delete from public.sc_rate where kind in ('group', 'gadd', 'msg')");
  const g = ok(o, rpc('sc_create_group', "'R37', array[" + q(m) + "]::uuid[]"));
  const add = () => { admin("delete from public.sc_rate where kind in ('gadd', 'msg')"); ok(o, rpc('sc_group_add', q(g) + ", array[" + q(m) + "]::uuid[]")); };
  const send = (t) => as(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", " + q(t) + ")");
  ok(o, rpc('sc_group_update', q(g) + ", '{\"slow_sec\": 600}'"));
  assert.ok(send('one').ok);
  ok(m, rpc('sc_leave', q(g))); add();
  assert.ok(/sc_err_slow/.test(send('after leave').err || ''), 'leave + re-add: still waits');
  ok(o, "select public.sc_member_action(" + q(g) + ", " + q(m) + ", 'kick', null, '{}')"); add();
  assert.ok(/sc_err_slow/.test(send('after kick').err || ''), 'kick + re-add: still waits');
  admin("update public.chat_sent set at = now() - interval '11 minutes' where chat_id = " + q(g));
  assert.ok(send('later').ok, 'after the wait: can');
  // своё время видно себе (обратный отсчёт на сайте), чужое — нет; только группы (BZ1)
  assert.strictEqual(ok(m, "select count(*) from public.chat_sent where chat_id = " + q(g)), '1', 'own row visible');
  assert.strictEqual(ok(o, "select count(*) from public.chat_sent where user_id = " + q(m)), '0', 'not someone else\'s');
  fails(m, "update public.chat_sent set at = now() - interval '1 day' where chat_id = " + q(g), 'permission denied');
  fails(m, "delete from public.chat_sent where chat_id = " + q(g), 'permission denied');
  assert.strictEqual(admin("select count(*) from public.chat_sent x join public.chats c on c.id = x.chat_id where c.kind <> 'group'"), '0', 'groups only');
  ok(o, "select public.sc_member_action(" + q(g) + ", " + q(m) + ", 'kick', null, '{}')");
  assert.strictEqual(ok(m, "select count(*) from public.chat_sent where chat_id = " + q(g)), '0', 'kicked: sees none (CA3)');
  add(); ok(m, rpc('sc_leave', q(g)));
  assert.strictEqual(ok(m, "select count(*) from public.chat_sent where chat_id = " + q(g)), '0', 'left: sees none');
  assert.strictEqual(admin("select count(*) from public.chat_sent where chat_id = " + q(g) + " and user_id = " + q(m)), '1', 'the row itself stays (BX2)');
});
step('round 37: drafts — 1000 keys (more than the site has) still save, 3000 is the limit (BX3)', function () {
  const u = newUser('R37 d');
  admin("insert into public.drafts(user_id, key, data) select " + q(u) + ", 'k' || g, '{}' from generate_series(1, 1000) g");
  ok(u, "insert into public.drafts(user_id, key, data) values (" + q(u) + ", 'more', '{}')");
  admin("insert into public.drafts(user_id, key, data) select " + q(u) + ", 'm' || g, '{}' from generate_series(1, 1999) g");
  fails(u, "insert into public.drafts(user_id, key, data) values (" + q(u) + ", 'over', '{}')", 'too_many_drafts');
  ok(u, "update public.drafts set data = '{\"t\":1}' where user_id = " + q(u) + " and key = 'more'");
  admin("delete from public.drafts where user_id = " + q(u));
});
step('round 44: links — only what the chat makes clickable is refused; SQL == site filter == chat links on lists and random strings (CK1)', function () {
  const honest = ['this.name = name;', 'В Main.java: this.name = name;', 'select s.id, u.email from users u', 'print(user.name)', 'app.run()', 'Stack.top()',
    'import java.io.*;', 'java.net.URL', 'ASP.NET', 'Socket.IO', 'button.click()', 'Open main.py and README.md', 'т.е. нужно решить задачу 3.14',
    'Встреча в 12.30', 'Version 2.0.1 is out', 'שלום, מה שלומך?', 'המבחן ב-29.12.2026', 'Mr. Smith and Dr. Brown', 'console.log(arr.length)',
    'example.com', 'shop.de', 'смотри shop.de/x', 'сайт.рф', 't.me/channel', 'bit.ly/3ab', 'me@mail.ru', 'ip 192.168.0.1', 'xn--p1ai', 'EXAMPLE.COM',
    'Awww...', 'awww so cute', 'Awww.', 'awww.nice', 'www', 'www.', 'www..', 'www.,', 'www.)', 'http:/x', 'http//x', 'https:// x', 'http://', 'https://.',
    '\uff48\uff54\uff54\uff50\uff53\uff1a\uff0f\uff0fexample.com', 'ｗｗｗ．example.com', 'h\u200bttps://x', 'ww\u200bw.x', 'www\u3002x', 'ftp://x', 'hxxp://x',
    'mailto:a@b.c', 'x_www.y', '1www.y', 'http://"x'];
  const links = ['http://x', 'https://a.b', 'HTTPS://A.B', 'HtTp://x', 'www.x', 'WWW.X', 'go www.x now', 'visit https://example.org.', '(https://x)', 'see www.a,www.b',
    'https://\u00b4@example.org', 'https://´@example.org', 'https://x\u0085y', 'www.\u0085x', 'http://\u200bx', 'https://xn--p1ai', 'https://1.2.3.4',
    'привет,www.x', 'x:www.y', 'xhttps://y', 'ахах https://t.me/x', 'https://a', 'www.я', 'https://ש', 'www.-', 'http://a?b=c&d', 'http://%41', 'https://\u3002',
    '\u05e9www.x', 'Ёwww.x'];   // перед www. — не латинская буква или цифра: ссылка, как в чате
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'social.js'), 'utf8');
  const rule = src.slice(src.indexOf('/* link-rule'), src.indexOf('/* /link-rule */'));
  const R = new Function(rule + '\nreturn { has: function (t) { return !!t && LINK_RE.test(String(t)); }, links: links };')();
  const has = R.has, clickable = (t) => R.links(t).length > 0;
  const lit = (t) => "'" + t.replace(/'/g, "''") + "'";
  const sqlAll = (list) => {
    let out = '';
    for (let i = 0; i < list.length; i += 400) {
      out += psql(['-d', DB], "select string_agg(case when public.sc_has_link(x) then '1' else '0' end, '' order by i) from unnest(array[" +
        list.slice(i, i + 400).map(lit).join(',') + "]::text[]) with ordinality t(x, i)").trim();
    }
    return out;
  };
  const hs = sqlAll(honest), ls = sqlAll(links);
  honest.forEach((t, i) => { assert.strictEqual(hs[i], '0', 'SQL: refused: ' + JSON.stringify(t)); assert.ok(!has(t) && !clickable(t), 'site: refused or linked: ' + JSON.stringify(t)); });
  links.forEach((t, i) => { assert.strictEqual(ls[i], '1', 'SQL: passed: ' + JSON.stringify(t)); assert.ok(has(t) && clickable(t), 'site: passed or not linked: ' + JSON.stringify(t)); });
  assert.deepStrictEqual(R.links('visit https://example.org. and (www.a.b), Awww.c'), [{ i: 6, url: 'https://example.org' }, { i: 32, url: 'www.a.b' }]);
  // один и тот же шаблон: в JS только \/ и ' (в SQL — '')
  const sqlPat = admin("select prosrc from pg_proc where proname = 'sc_has_link'").match(/~ '(.*)', false\)/)[1];
  assert.strictEqual(src.match(/var LINK_RE = \/(.*)\/;/)[1].replace(/\\\//g, '/').replace(/'/g, "''"), sqlPat, 'same pattern');
  assert.strictEqual(admin("select count(*) from pg_proc where proname = 'sc_link_norm'"), '0', 'old normaliser gone');
  // случайные строки из «опасных» кусков: база, фильтр сайта и ссылки чата отвечают одинаково
  const parts = ['a', 'b', 'x', 'W', 'w', 'ww', 'www', '.', '.', ',', ')', ']', '/', ':', '//', ' ', 'www.', 'WwW.', 'http://', 'https://', 'HTTP://', 'http', 's',
    '1', '_', '-', 'т', 'ש', '\u200b', '\uff0e', '\u3002', '\u0085', '\u00a0', '\u2028', '\ufeff', '\u00ad', '<', '>', '"', "'", '´', '@', '\t', '\n', 'Ё'];
  let seed = 44; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  const fz = Array.from({ length: 4000 }, () => Array.from({ length: 1 + rnd(12) }, () => parts[rnd(parts.length)]).join(''));
  const fs = sqlAll(fz); const diff = [];
  fz.forEach((t, i) => { if ((fs[i] === '1') !== has(t) || has(t) !== clickable(t)) diff.push(JSON.stringify(t) + ' sql=' + fs[i] + ' site=' + has(t) + ' link=' + clickable(t)); });
  assert.deepStrictEqual(diff.slice(0, 10), [], 'disagree on ' + diff.length + ' of ' + fz.length);
  assert.ok(fs.indexOf('1') >= 0 && fs.indexOf('0') >= 0, 'fuzz hits both answers');
  const t0 = Date.now(); has('www.' + '.'.repeat(3990)); has(('www.,').repeat(800)); assert.ok(Date.now() - t0 < 200, 'fast on long odd text');
  // в группе без ссылок: и новое сообщение, и правка
  const o = newUser('R42 l'), m = newUser('R42 lm'); befriend(o, m); admin("delete from public.sc_rate where kind in ('group', 'msg')");
  const g = ok(o, rpc('sc_create_group', "'R42l', array[" + q(m) + "]::uuid[]"));
  ok(o, rpc('sc_group_update', q(g) + ", '{\"p_links\": false}'"));
  fails(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'go https://youtu.be/x')", 'sc_err_no_links');
  const id = ok(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'т.е. 3.14 и youtu.be/x') returning id");
  fails(m, "update public.messages set body = 'www.vk.cc/abc' where id = " + id, 'sc_err_no_links');
});
step('round 44: banned words — whole words, «as it looks», starred and emoji entries; SQL == site; fast; refused sends count (CM1)', function () {
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'social.js'), 'utf8');
  const rule = src.slice(src.indexOf('/* ban-rule'), src.indexOf('/* /ban-rule */'));
  const has = new Function(rule + '\nreturn hasBanned;')();
  const lit = (t) => "'" + String(t).replace(/'/g, "''") + "'";
  const arr = (w) => 'array[' + w.map(lit).join(',') + ']::text[]';
  const sqlAll = (cases) => {   // cases: [[words, text]] → '1'/'0' строкой
    let out = '';
    for (let i = 0; i < cases.length; i += 300) {
      out += psql(['-d', DB], "select string_agg(case when public.sc_has_banned(w, x) then '1' else '0' end, '' order by i) from (values " +
        cases.slice(i, i + 300).map((c, k) => '(' + k + ', ' + arr(c[0]) + ', ' + lit(c[1]) + ')').join(',') + ") v(i, w, x)").trim();
    }
    return out;
  };
  const W = ['плохое', 'дурак', 'ass', 'spoiler', 'קללה', 'п***р', '🖕', 'f*ck', 'плохое слово', 'idiot'];
  const yes = ['Это плохое!', 'ты ДУРАК', 'kick ass', 'big SPOILER here', 'זו קללה', 'זו קללה!', 'не п***р!', 'п***р', 'ok 🖕 ok', '🖕', 'what the f*ck',
    'плохое, слово', '(дурак)', '«дурак»', 'пло-хое', 'пло·хое', 'пл\u200bохое', 'ПЛОХОЕ', 'плoxoe', 'п\u0301лохое', 'д\u0336у\u0336р\u0336а\u0336к\u0336',
    'Ｓｐｏｉｌｅｒ', 'ѕрoіlеr', 'ıdıot', 'ass.', 'a-s-s', 'a.s.s', 'idiot!!!', 'קלל\u05b8ה', 'дурак…',
    'ok 🖕🏽 ok', '🖕🏿', 'what the f∗ck', 'f✱ck', 'f＊ck', 'f﹡ck', 'f⁎ck', 'не п✳✳✳р', 'a\u0640ss', 'дур\u0640ак'];   // CM5
  const no = ['class', 'passage', 'assassin', 'Привет, как дела?', 'хорошее слово', 'плохоеслово', 'Анна-Мария', 'шлем', 'שלום לכולם', 'הקללות',
    'дураки', 'spoilers', 'пло хое', 'д у р а к', 'п**р', 'п***ра', '🖕🖕', 'f*cking', 'idiotic', 'Awww...', 'Mr. Smith and Dr. Brown', 'console.log(arr.length)',
    'Встреча в 12.30', 'The class is at 9', 'שיעור בכיתה', 'п***', '***'];
  const ys = sqlAll(yes.map((t) => [W, t])), ns = sqlAll(no.map((t) => [W, t]));
  yes.forEach((t, i) => { assert.strictEqual(ys[i], '1', 'SQL passed: ' + JSON.stringify(t)); assert.ok(has(W, t), 'site passed: ' + JSON.stringify(t)); });
  no.forEach((t, i) => { assert.strictEqual(ns[i], '0', 'SQL refused: ' + JSON.stringify(t)); assert.ok(!has(W, t), 'site refused: ' + JSON.stringify(t)); });
  // одни и те же таблицы в базе и на сайте
  const fold = admin("select prosrc from pg_proc where proname = 'sc_ban_fold'");
  const consts = new Function(rule + '\nreturn [BAN_MARKS, BAN_FROM, BAN_TO];')();
  const unesc = (x) => x.replace(/\\u([0-9a-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  const sk = '\\U0001F3FB-\\U0001F3FF', sqlMarks = fold.match(/'\[([^\]]*)\]', '', 'g'/)[1];
  assert.ok(sqlMarks.indexOf(sk) >= 0 && rule.indexOf('\\uD83C[\\uDFFB-\\uDFFF]') >= 0, 'skin tones dropped on both sides (CM5)');
  assert.strictEqual(unesc(sqlMarks.replace(sk, '')), consts[0], 'same invisible/mark list');
  assert.ok(fold.indexOf("'" + consts[1] + "', '" + consts[2] + "'") >= 0, 'same look-alike table');
  // случайные строки из «опасных» кусков: база и сайт отвечают одинаково
  const parts = ['а', 'a', 'о', 'o', 'р', 'p', 'с', 'c', 'е', 'e', 'х', 'x', 'у', 'y', 'п', 'n', 'л', 'д', 'к', 'ש', 'ם', 'מ', 'ן', 'נ', 'α', 'ο', 'ς', 'σ', 'Σ',
    ' ', ' ', '  ', '.', ',', '-', '*', '!', '(', ')', '«', '»', '"', "'", '\u200b', '\u00ad', '\u0301', '\u0336', '\u05b8', 'Ａ', 'ｐ', '\u00a0', '\u3000', '\t', '\n',
    '🖕', '😀', '\ufe0f', '🏽', '∗', '✱', '\u0640', '1', '0', 'İ', 'ß', 'Ё', 'ё', 'й', 'ı', 'ł', '…', '·', '_'];
  let seed = 4412; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  const str = (n) => Array.from({ length: 1 + rnd(n) }, () => parts[rnd(parts.length)]).join('');
  const fz = Array.from({ length: 3000 }, () => { const w = Array.from({ length: 1 + rnd(3) }, () => str(4)); return [w, rnd(2) ? str(14) : str(6) + ' ' + w[0] + ' ' + str(6)]; });
  const fs = sqlAll(fz), diff = [];
  fz.forEach((c, i) => { if ((fs[i] === '1') !== has(c[0], c[1])) diff.push(JSON.stringify(c) + ' sql=' + fs[i]); });
  assert.deepStrictEqual(diff.slice(0, 8), [], 'disagree on ' + diff.length + ' of ' + fz.length);
  assert.ok(fs.indexOf('1') >= 0 && fs.indexOf('0') >= 0, 'fuzz hits both answers');
  // цена ограничена: 4000 знаков и 200 записей < 50 мс (и в базе, и на сайте)
  const many = Array.from({ length: 200 }, (_, i) => 'слово' + L(i) + 'x'.repeat(30)), long = ('пло-хое п***р слово, «дурак» 🖕 ').repeat(130).slice(0, 4000);
  const ms = Number(psql(['-d', DB], "create function pg_temp.tm() returns numeric language plpgsql as $$ declare t0 timestamptz; r boolean; begin " +
    "perform public.sc_has_banned(" + arr(many) + ", " + lit(long) + "); t0 := clock_timestamp(); for i in 1..5 loop r := public.sc_has_banned(" + arr(many) + ", " + lit(long) + " || i); end loop; " +
    "return extract(epoch from clock_timestamp() - t0) * 1000 / 5; end $$;\nselect pg_temp.tm();").trim());
  assert.ok(ms < 50, 'SQL ' + ms + ' ms');
  has(many, long); const t0 = Date.now(); for (let i = 0; i < 5; i++) has(many, long + i); assert.ok((Date.now() - t0) / 5 < 50, 'site ' + (Date.now() - t0) / 5 + ' ms');
  // записи, которые NFKD раздувает (ﷺ ×38): список «на вид» хранится, сообщение < 50 мс (CM3)
  const fat = Array.from({ length: 200 }, (_, i) => '\ufdfa'.repeat(38 - (i % 3)));
  const ms2 = Number(psql(['-d', DB], "create function pg_temp.tm2() returns numeric language plpgsql as $$ declare t0 timestamptz; r boolean; f text[] := public.sc_ban_entries(" + arr(fat) + "); begin " +
    "t0 := clock_timestamp(); for i in 1..5 loop r := public.sc_has_banned_f(f, " + lit(long) + " || i); end loop; " +
    "return extract(epoch from clock_timestamp() - t0) * 1000 / 5; end $$;\nselect pg_temp.tm2();").trim());
  assert.ok(ms2 < 50, 'SQL, fat entries: ' + ms2 + ' ms');
  assert.strictEqual(admin("select max(char_length(e)) <= 80 from unnest(public.sc_ban_entries(" + arr(fat) + ")) e"), 't', 'entry capped');
  const t1 = Date.now(); for (let i = 0; i < 5; i++) has(fat, long + i); assert.ok((Date.now() - t1) / 5 < 50, 'site, fat entries ' + (Date.now() - t1) / 5 + ' ms');
  const fz2 = fat.slice(0, 3).map((w) => [[w], w]).concat([[['\ufdfa'], '\ufdfa'], [['\ufdfa'], 'x \ufdfa x']]), fs2 = sqlAll(fz2);
  fz2.forEach((c, i) => assert.strictEqual(fs2[i] === '1', has(c[0], c[1]), 'SQL == site on fat entries: ' + i));
  // в группе: честный разговор проходит; отказ не пишет строку, но попытка — в лимите сообщений
  const o = newUser('R44 bw'), m = newUser('R44 bm'); befriend(o, m);
  admin("delete from public.sc_rate where user_id in (" + q(o) + ", " + q(m) + ")");
  const g = ok(o, rpc('sc_create_group', "'R44 bw', array[" + q(m) + "]::uuid[]"));
  ok(o, rpc('sc_group_update', q(g) + ", " + q(JSON.stringify({ banned_words: W }))));
  assert.strictEqual(admin("select banned_fold = public.sc_ban_entries(banned_words) from public.chats where id = " + q(g)), 't', 'folded list saved with the list (CM3)');
  for (const t of ['Привет всем! Завтра класс в 9:00', 'שלום, מה שלומכם?', 'The assignment is due Friday']) assert.ok(ok(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", " + lit(t) + ") returning id"), t);
  admin("delete from public.sc_rate where user_id = " + q(m));
  for (let i = 0; i < 10; i++) refused(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'ты дурак " + i + "')");
  fails(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'honest now')", 'sc_err_rate');
  assert.strictEqual(admin("select count(*) from public.messages where chat_id = " + q(g) + " and body like 'ты дурак%'"), '0');
});
step('round 42/44: full 50 MB store — leave, kick, ban still work (exit lines free), add does not; a new group of his own does not (CG1, CI1)', function () {
  const o = newUser('R42 so'), m = newUser('R42 sm'), x = newUser('R42 sx'); befriend(o, m); befriend(o, x);
  admin("delete from public.sc_rate where user_id in (" + [o, m, x].map(q).join(',') + ")");
  const g = ok(o, rpc('sc_create_group', "'R42s', array[" + q(m) + "," + q(x) + "]::uuid[]"));
  const full = (u) => admin("update public.sc_quota set n = 50000000 where user_id = " + q(u) + " and kind = 'store'");
  [o, m].forEach(full);
  ok(m, rpc('sc_leave', q(g)));
  fails(o, rpc('sc_group_add', q(g) + ", array[" + q(m) + "]::uuid[]"), 'sc_err_store_full');   // «добавил» — как обычная строка (CI1)
  admin("update public.sc_quota set n = 0 where user_id = " + q(o) + " and kind = 'store'");
  ok(o, rpc('sc_group_add', q(g) + ", array[" + q(m) + "]::uuid[]"));
  full(o);
  ok(o, "select public.sc_member_action(" + q(g) + ", " + q(m) + ", 'kick', null, '{}')");
  ok(o, "select public.sc_member_action(" + q(g) + ", " + q(x) + ", 'ban', null, '{}')");
  assert.strictEqual(admin("select count(*) from public.messages where chat_id = " + q(g) + " and kind = 'system' and body like '%left%'"), '1', 'system line written');
  fails(o, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'text')", 'sc_err_store_full');   // свои сообщения — по-прежнему в пределе
  admin("delete from public.sc_rate where user_id = " + q(o));
  fails(o, rpc('sc_create_group', "'R42s2', array[" + q(m) + "]::uuid[]"), 'sc_err_store_full');   // группа — его данные
});
step('round 44: free exit lines are bounded — 200 a day, then counted; leave 20 in a row, then wait (CI1/CJ2)', function () {
  const o = newUser('R44 o'), m = newUser('R44 m'); befriend(o, m);
  admin("delete from public.sc_rate where user_id in (" + [o, m].map(q).join(',') + ")");
  const g = ok(o, rpc('sc_create_group', "'R44', array[" + q(m) + "]::uuid[]"));
  admin("update public.sc_quota set n = 50000000 where user_id = " + q(m) + " and kind = 'store'");
  admin("insert into public.sc_quota(user_id, kind, n, win) values (" + q(m) + ", 'sys_free', 200, now()) on conflict (user_id, kind) do update set n = 200, win = now()");
  fails(m, rpc('sc_leave', q(g)), 'sc_err_store_full');   // 200 бесплатных выходов за сутки уже были — при полном месте нет
  admin("update public.sc_quota set n = 0 where user_id = " + q(m) + " and kind = 'sys_free'");
  ok(m, rpc('sc_leave', q(g)));
  // петля «добавил — вышел»: у добавляющего место кончается — петля встаёт
  admin("update public.sc_quota set n = 50000000 where user_id = " + q(o) + " and kind = 'store'");
  fails(o, rpc('sc_group_add', q(g) + ", array[" + q(m) + "]::uuid[]"), 'sc_err_store_full');
  admin("update public.sc_quota set n = 0 where user_id in (" + [o, m].map(q).join(',') + ") and kind = 'store'");
  admin("delete from public.sc_rate where user_id in (" + [o, m].map(q).join(',') + ")");
  admin("insert into public.sc_rate(user_id, kind, tokens, at) values (" + q(m) + ", 'leave', 0.5, now())");
  ok(o, rpc('sc_group_add', q(g) + ", array[" + q(m) + "]::uuid[]"));
  fails(m, rpc('sc_leave', q(g)), 'sc_err_rate');
});
step('round 42: an admin with only «ban» cannot hand out add/pin/info to everyone (CH2)', function () {
  const o = newUser('R42 ro'), a = newUser('R42 ra'), m = newUser('R42 rm'); befriend(o, a); befriend(o, m);
  admin("delete from public.sc_rate where user_id in (" + [o, a, m].map(q).join(',') + ")");
  const g = ok(o, rpc('sc_create_group', "'R42r', array[" + q(a) + "," + q(m) + "]::uuid[]"));
  ok(o, "select public.sc_member_action(" + q(g) + ", " + q(a) + ", 'promote', null, '{\"ban\":true}')");
  const upd = (u, k, v) => as(u, rpc('sc_group_update', q(g) + ", '{\"" + k + "\": " + v + "}'"));
  assert.ok(upd(o, 'p_add', 'false').ok && upd(o, 'p_pin', 'false').ok);   // по умолчанию add/pin включены, info — нет
  ['p_add', 'p_pin', 'p_info'].forEach((k) => {
    const r = upd(a, k, 'true'); assert.ok(!r.ok && /sc_err_no_rights/.test(r.err), k + ': ' + (r.err || r.out));
  });
  assert.ok(upd(a, 'slow_sec', '30').ok, 'other settings: still his');
  assert.ok(upd(a, 'p_links', 'false').ok, 'other member permissions: still his');
  assert.ok(upd(a, 'p_add', 'false').ok, 'unchanged value: not checked');
  ok(o, "select public.sc_member_action(" + q(g) + ", " + q(a) + ", 'promote', null, '{\"ban\":true,\"pin\":true}')");
  assert.ok(upd(a, 'p_pin', 'true').ok, 'with his own pin right: can');
  assert.ok(!upd(a, 'p_info', 'true').ok, 'still not info');
  assert.ok(upd(o, 'p_info', 'true').ok && upd(o, 'p_add', 'true').ok, 'owner: can');
  assert.strictEqual(admin("select p_add::text || p_pin::text || p_info::text from public.chats where id = " + q(g)), 'truetruetrue');
});
step('round 44: a new or changed name — only letters, space, hyphen, apostrophe; old names stay (K21)', function () {
  const u = newUser('Ka u'), honest = ['Анна-Мария', "O'Brien", 'O\u2019Brien', 'דניאל', 'ז\u05F3אן', 'محمد علي', 'አበበ ቢቂላ', 'José Núñez', 'Олесь', 'Mary Jane', 'שָׁלוֹם'];
  const bad = ['Денис99', 'Тест Админ\u200b', 'Тест\u2060Админ', 'Тест Админ\u00ad', 'علي\u060Cحسن', 'Ann 😀', 'Ann.B', 'Ann_B', 'Ann!', 'Ann (2)', 'A\u0301\u0301nn', 'Ann\u200d'];
  const set = (n) => as(u, "update public.profiles set name = " + q(n.replace(/'/g, "''")) + " where id = " + q(u));
  honest.forEach((n) => { admin("delete from public.sc_rate where user_id = " + q(u)); const r = set(n); assert.ok(r.ok, n + ': ' + r.err); });
  bad.forEach((n) => { const r = set(n); assert.ok(!r.ok && /sc_err_name_letters|sc_err_bad_name/.test(r.err), n + ': ' + (r.err || 'allowed')); });
  bad.slice(0, 5).concat(['Ann 😀', 'Ann.B']).forEach((n) => {   // регистрация — то же правило
    try { newUser(n.replace(/'/g, "''"), true); assert.fail('allowed: ' + n); } catch (e) { assert.ok(/bad_name/.test(String(e.stderr || e.message)), n + ': ' + String(e.message)); }
  });
  admin("update public.profiles set name = 'Old 99.' where id = " + q(u));   // старое имя (до правила) — не трогаем
  assert.ok(as(u, "update public.profiles set frame = frame where id = " + q(u)).ok, 'other edits keep the old name');
  assert.strictEqual(admin("select name from public.profiles where id = " + q(u)), 'Old 99.');
  assert.ok(as(u, "update public.profiles set name = 'Old 99.' where id = " + q(u)).ok, 'same name: not checked');
  assert.ok(!as(u, "update public.profiles set name = 'Old 98.' where id = " + q(u)).ok, 'changed: checked');
  // смена имени: не больше 5 подряд (K22); чужое имя не поменять
  admin("delete from public.sc_rate where user_id = " + q(u));
  ['Ада', 'Бела', 'Вера', 'Гала', 'Дина'].forEach((n) => assert.ok(set(n).ok, n));
  const r6 = set('Ева'); assert.ok(!r6.ok && /sc_err_rate/.test(r6.err), 'sixth change in a row: ' + (r6.err || 'allowed'));
  admin("update public.sc_rate set at = at - interval '5 hours' where user_id = " + q(u) + " and kind = 'name'");
  assert.ok(set('Ева').ok, 'after a few hours: again');
  const other = newUser('Kb other');
  as(other, "update public.profiles set name = 'Чужой' where id = " + q(u));
  assert.strictEqual(admin("select name from public.profiles where id = " + q(u)), 'Ева', 'another user cannot rename me');
});
step('round 45: names — at least one letter, few vowel marks per letter (Hebrew 3, Arabic 2 — round 46), no cantillation (CM6/CN8); the sign-up name comes back once without the rename limit (CN7)', function () {
  const u = newUser('Signup Nm');
  const set = (n) => as(u, "update public.profiles set name = '" + n.replace(/'/g, "''") + "' where id = auth.uid()");
  admin("delete from public.sc_rate where user_id = " + q(u));
  for (const n of ['Анна Ковалёва', 'דָּנָה', 'מֹשֶׁה', 'مُحَمَّد', 'Jean-Luc O\'Neil', 'ሰላም', 'Zoë'])
    { admin("delete from public.sc_rate where user_id = " + q(u)); const r = set(n); assert.ok(r.ok, 'allowed: ' + n + ' ' + (r.err || '')); }
  for (const n of ['’', '׳', '’ ’', ' - ', 'ד\u05b8\u05b8\u05b8\u05b8נה', 'ד\u0591נה', 'א\u05a5', 'م\u064f\u064f\u064fحمد'])
    { const r = set(n); assert.ok(/sc_err_name_letters/.test(r.err || ''), 'refused: ' + JSON.stringify(n) + ' ' + (r.err || 'allowed')); }
  // имя из регистрации: «вернуть» один раз — без счёта смен; потом — как обычная смена
  admin("update public.profiles set name = 'User abcd' where id = " + q(u));
  admin("insert into public.sc_rate(user_id, kind, tokens, at) values (" + q(u) + ", 'name', 0, now()) on conflict (user_id, kind) do update set tokens = 0, at = now()");
  assert.ok(/sc_err_rate/.test(set('Другое Имя').err || ''), 'limit is on');
  assert.ok(set('Signup Nm').ok, 'sign-up name restored despite the limit');
  admin("update public.profiles set name = 'User abcd' where id = " + q(u));
  assert.ok(/sc_err_rate/.test(set('Signup Nm').err || ''), 'second restore counts');
});
step('round 44/45: one device key — one subscription; only real key bytes; setup keeps the first owner, his newest copy (BK3/BK4, CM4, CN3)', function () {
  const a = newUser('Kc a'), b = newUser('Kc b'), K = 'BA' + 'kc'.repeat(42) + 'A', ins = (ep, u, k, au, at) => admin("insert into public.push_subs(endpoint, user_id, p256dh, auth, created_at) values ('https://fcm.googleapis.com/fcm/send/" + ep + "', " + q(u) + ", " + q(k) + ", " + q(au || 'AAAAAAAAAAAAAAAAAAAAAA') + ", now() + interval '" + (at || 0) + " minutes')");
  ins('kc-a1', a, K);
  // не ровно 65 байт с 0x04, «=», пробел, лишние биты, мусор, auth не 16 байт — база не пишет
  for (const k of [K + '=', K + ' ', K.slice(0, -1) + 'B', 'A' + K.slice(1), 'BQ' + K.slice(2), K.slice(0, -2), 'p!!!']) assert.throws(() => ins('kc-x', b, k), /push_subs_key_ok/, k);
  assert.throws(() => ins('kc-x', b, 'BA' + 'kc'.repeat(41) + 'yyA', 'AAAAAAAAAAAAAAAAAAAAAB'), /push_subs_key_ok/, 'auth padding bits');
  assert.throws(() => ins('kc-b1', b, K), /push_subs_key_uniq/);
  // как до этой проверки: копии в другом написании уже лежат
  admin("drop index public.push_subs_key_uniq; alter table public.push_subs drop constraint push_subs_key_ok");
  ins('kc-b1', b, K.slice(0, -1) + 'B', null, 1);   // лишние биты: те же байты
  ins('kc-a2', a, K + '=', null, 2);                 // свой новее, с «=»
  ins('kc-c', b, 'p!!!', null, 3);                   // не ключ
  const r = setup(); assert.strictEqual(r.status, 0, r.stderr);
  const out = r.stderr + r.stdout;
  assert.ok(/2 copies of one device key removed \(first owner kept\)/.test(out), 'notice: ' + out.slice(0, 300));
  assert.ok(/1 subscriptions with a broken device key removed/.test(out), 'notice: ' + out.slice(0, 300));
  assert.strictEqual(admin("select string_agg(endpoint || ' ' || p256dh, ',') from public.push_subs where endpoint like '%/kc-%'"), 'https://fcm.googleapis.com/fcm/send/kc-a2 ' + K, 'first owner, his newest copy, stored canonical');
  assert.strictEqual(admin("select count(*) from pg_indexes where indexname = 'push_subs_key_uniq'"), '1');
  assert.strictEqual(admin("select count(*) from pg_constraint where conname = 'push_subs_key_ok' and convalidated"), '1');
});
step('round 44: bidi marks — refused with the right reason; setup strips only the marks; empty title → «Группа» in the owner\'s language (CN1)', function () {
  // отказ в базе — только опасные (переворот и изоляция); LRM/RLM/ALM сайт и установка просто убирают
  ['\u202a', '\u202b', '\u202c', '\u202d', '\u202e', '\u2066', '\u2067', '\u2068', '\u2069'].forEach((c) => assert.strictEqual(admin("select public.has_bidi(" + q('a' + c + 'b') + ")"), 't', 'mark U+' + c.charCodeAt(0).toString(16)));
  assert.strictEqual(admin("select public.has_bidi('שלום, Анна-Мария')"), 'f');
  const u = newUser('CN user');
  fails(u, "update public.profiles set name = " + q('Анна\u202e') + " where id = " + q(u), 'sc_err_bidi');
  let err = ''; try { admin("insert into auth.users(email, raw_user_meta_data) values ('cn1@x.y', " + q(JSON.stringify({ name: 'Dan\u2066iel', invite: 'TEST' })) + ")"); } catch (e) { err = String(e.stderr || e.message); }
  assert.ok(/bad_name_bidi/.test(err), 'sign-up: ' + err);
  // как было до круга 44: знаки уже лежат в базе
  const o = newUser('CN own'), ru = newUser('CN ru');
  admin("insert into public.push_subs(endpoint, user_id, p256dh, auth, lang) values ('https://fcm.googleapis.com/fcm/send/cn-ru', " + q(ru) + ", 'BA' || left(md5(random()::text) || md5(random()::text) || md5(random()::text), 84) || 'A', 'AAAAAAAAAAAAAAAAAAAAAA', 'ru')");
  const R = 'set session_replication_role = replica; ';
  const g1 = admin(R + "insert into public.chats(kind, title, owner_id) values ('group', " + q('Math\u200f 101') + ", " + q(o) + ") returning id").split('\n').pop();
  const g2 = admin(R + "insert into public.chats(kind, title, owner_id) values ('group', " + q('\u200f\u202e\u061c') + ", " + q(o) + ") returning id").split('\n').pop();
  const g3 = admin(R + "insert into public.chats(kind, title, owner_id) values ('group', " + q('\u2067\u2069') + ", " + q(ru) + ") returning id").split('\n').pop();
  admin(R + "update public.profiles set name = " + q('Da\u200fna') + " where id = " + q(u));
  const r = setup(); assert.strictEqual(r.status, 0, r.stderr);
  assert.strictEqual(admin("select title from public.chats where id = " + q(g1)), 'Math 101');
  assert.strictEqual(admin("select title from public.chats where id = " + q(g2)), 'קבוצה', 'site default: Hebrew');
  assert.strictEqual(admin("select title from public.chats where id = " + q(g3)), 'Группа', 'owner reads Russian');
  assert.strictEqual(admin("select name from public.profiles where id = " + q(u)), 'Dana');
  assert.strictEqual(admin("select count(*) from public.profiles where public.has_bidi(name)") + admin("select count(*) from public.chats where public.has_bidi(title)"), '00');
});
step('round 44: restore a friend — not after the other declined or blocked; restoring clears old requests and their red dots (CP2)', function () {
  const unread = (u, a) => admin("select count(*) from public.sc_notifications where user_id = " + q(u) + " and actor_id = " + q(a) + " and kind = 'request' and not seen");
  const reqs = (x, y) => admin("select count(*) from public.friend_requests where (from_id = " + q(x) + " and to_id = " + q(y) + ") or (from_id = " + q(y) + " and to_id = " + q(x) + ")");
  const pair = (t) => { const x = newUser('CP ' + t + ' x'), y = newUser('CP ' + t + ' y'); befriend(x, y); admin("delete from public.sc_rate where user_id in (" + q(x) + ", " + q(y) + ")"); return [x, y]; };
  // удалил → попросился снова → второй отклонил → «вернуть» нельзя: только с его согласия
  let [x, y] = pair('dec');
  ok(x, rpc('sc_friend_remove', q(y))); ok(x, rpc('sc_friend_request', q(y))); ok(y, rpc('sc_friend_decline', q(x)));
  fails(x, rpc('sc_friend_restore', q(y)), 'sc_err_restore_late');
  const fr = (a, b) => admin("select public.sc_are_friends(" + q(a) + ", " + q(b) + ")");
  assert.strictEqual(fr(x, y), 'f', 'not friends without consent');
  // сайт после отказа шлёт обычную заявку: дружбы нет, звонка нет (отклонил недавно)
  ok(x, rpc('sc_friend_request', q(y)));
  assert.strictEqual(fr(x, y) + unread(y, x), 'f0');
  // согласие — его встречная заявка
  assert.strictEqual(ok(y, rpc('sc_friend_request', q(x))), 'friend');
  // заблокировал после удаления — нельзя
  [x, y] = pair('blk');
  ok(x, rpc('sc_friend_remove', q(y))); ok(y, rpc('sc_block', q(x) + ', true'));
  fails(x, rpc('sc_friend_restore', q(y)), 'sc_err_blocked');
  ok(y, rpc('sc_block', q(x) + ', false'));
  // отклонял когда-то раньше, до удаления — вернуть можно
  [x, y] = pair('old');
  admin("update public.user_marks set declined_at = now() - interval '1 day' where owner_id = " + q(y) + " and target_id = " + q(x));
  admin("insert into public.user_marks(owner_id, target_id, declined_at) values (" + q(y) + ", " + q(x) + ", now() - interval '1 day') on conflict (owner_id, target_id) do update set declined_at = excluded.declined_at");
  ok(x, rpc('sc_friend_remove', q(y)));
  assert.strictEqual(ok(x, rpc('sc_friend_restore', q(y))), 'friend');
  // удалил; второй прислал заявку (у меня красная точка) — «вернуть»: снова друзья, заявок и точек нет
  [x, y] = pair('req');
  ok(x, rpc('sc_friend_remove', q(y))); ok(y, rpc('sc_friend_request', q(x)));
  assert.strictEqual(reqs(x, y) + unread(x, y), '11');
  assert.strictEqual(ok(x, rpc('sc_friend_restore', q(y))), 'friend');
  assert.strictEqual(reqs(x, y) + unread(x, y) + unread(y, x), '000');
  // удалил и сам попросился (у второго точка) — «вернуть» убирает и её
  [x, y] = pair('own');
  ok(x, rpc('sc_friend_remove', q(y))); ok(x, rpc('sc_friend_request', q(y)));
  assert.strictEqual(unread(y, x), '1');
  assert.strictEqual(ok(x, rpc('sc_friend_restore', q(y))), 'friend');
  assert.strictEqual(reqs(x, y) + unread(y, x), '00');
});
step('round 46: tatweel is no letter, full Hebrew pointing allowed (CO3/CO4); unfoldable banned entries refused (CP2); counters of deleted accounts go (extra)', function () {
  const u = newUser('Ro u'), set = (n) => { admin("delete from public.sc_rate where user_id = " + q(u)); return as(u, "update public.profiles set name = " + q(n) + " where id = " + q(u)); };
  // יִשָּׂשכָר: шин + камац + дагеш + син (3); с метегом — 4; арабский — до 2; татвиль — только после буквы
  for (const n of ['יִשָּׂשכָר', 'שָּֽׂ', 'מֹשֶׁה', 'مـحمد', 'مُحَمَّد']) { const r = set(n); assert.ok(r.ok, n + ': ' + r.err); }
  for (const n of ['ـــ', 'ـمحمد', 'شَّّ', '\u05e9\u05b8\u05bc\u05b0\u05c2', 'א\u0591', 'ab\u05b0']) { const r = set(n); assert.ok(!r.ok && /sc_err_name_letters/.test(r.err), n + ': ' + (r.err || 'allowed')); }
  assert.strictEqual(admin("select public.name_key('مـحمد') = public.name_key('محمد') and public.name_look('مـحمد') = public.name_look('محمد')"), 't', 'tatweel folded');
  // запись, от которой «на вид» ничего не остаётся: не сохраняется, список не меняется
  const o = newUser('Ro o'), m = newUser('Ro m'); befriend(o, m);
  admin("delete from public.sc_rate where user_id = " + q(o));
  const g = ok(o, rpc('sc_create_group', "'Ro bw', array[" + q(m) + "]::uuid[]"));
  ok(o, rpc('sc_group_update', q(g) + ", " + q(JSON.stringify({ banned_words: ['bad'] }))));
  for (const w of ['\u06de', '\u0301\u0301', '\ufe0f', 'ok \u06de']) {
    const r = as(o, "select public.sc_group_update(" + q(g) + ", " + q(JSON.stringify({ banned_words: ['bad', w] })) + ")");
    if (w === 'ok \u06de') { assert.ok(r.ok, r.err); continue; }   // что-то осталось — запись рабочая
    assert.ok(!r.ok && /sc_err_banned_empty/.test(r.err), JSON.stringify(w) + ': ' + (r.err || 'saved'));
    assert.strictEqual(admin("select banned_words::text from public.chats where id = " + q(g)), '{bad}');
  }
  // сайт проверяет так же (тот же код, что и в группе на сайте)
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'social.js'), 'utf8'), e0 = src.indexOf('function emptyWord');
  const S = { emptyWord: new Function('var LINK_RE = /x^/;\n' + src.slice(src.indexOf('/* ban-rule'), src.indexOf('\n', e0)) + '\nreturn emptyWord;')() };
  assert.ok(S.emptyWord(['bad', '\u06de']) && S.emptyWord(['\u0301']) && !S.emptyWord(['bad', 'ok \u06de']), 'site pre-check');
  // удалили аккаунт — его счётчики тоже (в конце транзакции: каскад ещё пишет в sc_quota)
  const d = newUser('Ro d');
  admin("insert into public.sc_quota(user_id, kind, n) values (" + q(d) + ", 'msg_bytes', 5) on conflict do nothing");
  admin("delete from auth.users where id = " + q(d));
  assert.strictEqual(admin("select count(*) from public.sc_quota where user_id = " + q(d)), '0');
  assert.strictEqual(admin("select count(*) from public.sc_quota where user_id = '00000000-0000-0000-0000-000000000000'") !== '', true);
  // старые отметки пушей уходит уборка; «урок» — навсегда
  admin("insert into public.push_log(key, at) values ('m:r46', now() - interval '31 days'), ('l:r46', now() - interval '400 days'), ('n:r46', now()) on conflict (key) do update set at = excluded.at");
  admin("select public.sc_expired_purge(1)");
  assert.strictEqual(admin("select string_agg(key, ',' order by key) from public.push_log where key like '%:r46'"), 'l:r46,n:r46');
});
step('round 50: long input refused before any work (CW1); banned words after the rights checks; safe file paths (CX3); empty chats stay, leave and support history work (CY1, CY3); re-seed counts the open window only (CX2)', function () {
  const o = newUser('Rf own'), m = newUser('Rf mem'), z = newUser('Rf res');
  befriend(o, m); befriend(o, z);
  const g = ok(o, "select public.sc_create_group('Rf group', array[" + q(m) + ", " + q(z) + "]::uuid[])");
  ok(o, rpc('sc_group_update', q(g) + ", '{\"banned_words\": [\"bad\"]}'"));
  admin('delete from public.sc_rate');
  // 3 МБ текста — отказ сразу, без «на вид» и без замка строки чата (CW1)
  let t0 = Date.now();
  fails(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", repeat('bad я ', 500000))", 'sc_err_too_long');
  assert.ok(Date.now() - t0 < 1500, 'long body took ' + (Date.now() - t0) + ' ms');
  fails(m, "insert into public.messages(chat_id, kind, media_path, file_name) values (" + q(g) + ", 'file', " + q(g + '/' + m + '/x.pdf') + ", repeat('f', 300))", 'sc_err_generic');
  const mid = ok(m, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'fine') returning id");
  t0 = Date.now();
  fails(m, "update public.messages set body = repeat('bad я ', 500000) where id = " + mid, 'sc_err_too_long');
  assert.ok(Date.now() - t0 < 1500, 'long edit took ' + (Date.now() - t0) + ' ms');
  // ограниченный слышит «ограничен», а не «запрещённое слово»; владелец со словом — отказ, как и раньше (и как на сайте)
  admin("update public.chat_members set restricted_until = now() + interval '1 hour' where chat_id = " + q(g) + " and user_id = " + q(z));
  fails(z, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'bad word')", 'sc_err_restricted');
  refused(o, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'bad word')");
  ok(o, "insert into public.messages(chat_id, body) values (" + q(g) + ", 'good word')");
  // путь файла — только как пишет сайт (CX3)
  admin('delete from public.sc_rate');
  for (const nm of ['a?b.pdf', 'a#b.pdf', 'a%2fb.pdf', 'x/y.pdf', 'a b.pdf']) {
    const pth = g + '/' + m + '/' + nm;
    admin("insert into storage.objects(bucket_id, name, metadata) values ('chat', " + q(pth) + ", '{\"size\": 10, \"mimetype\": \"application/pdf\"}') on conflict do nothing");
    fails(m, "insert into public.messages(chat_id, kind, media_path, file_name) values (" + q(g) + ", 'file', " + q(pth) + ", 'f.pdf')", 'sc_err_generic');
  }
  const okp = g + '/' + m + '/1798653564495-ab12cd.pdf';
  admin("insert into storage.objects(bucket_id, name, metadata) values ('chat', " + q(okp) + ", '{\"size\": 10, \"mimetype\": \"application/pdf\"}')");
  ok(m, "insert into public.messages(chat_id, kind, media_path, file_name) values (" + q(g) + ", 'file', " + q(okp) + ", 'f.pdf') returning id");
  // счётчик дня при установке: в открытом окне — только сообщения с его начала (CX2)
  admin("insert into public.sc_quota(user_id, kind, n, win) values (" + q(o) + ", 'msgday', 2, now() - interval '1 hour') on conflict (user_id, kind) do update set n = 2, win = now() - interval '1 hour'");
  admin("set session_replication_role = replica; insert into public.messages(chat_id, sender_id, body, created_at) select " + q(g) + ", " + q(o) + ", 'old', now() - interval '2 hours' from generate_series(1, 1500)");
  admin("set session_replication_role = replica; insert into public.messages(chat_id, sender_id, body, created_at) select " + q(g) + ", " + q(o) + ", 'new', now() - interval '30 minutes' from generate_series(1, 5)");
  execFileSync('psql', base.concat(['-d', DB, '-f', path.join(ROOT, 'supabase/social.sql')]), { env: Object.assign({}, process.env, { PGOPTIONS: '-c client_min_messages=warning' }) });
  // в окне: 'good word' + 5 'new' (и то, что владелец писал за этот час раньше) — но не 1500 до окна
  const n = +admin("select n from public.sc_quota where user_id = " + q(o) + " and kind = 'msgday'");
  assert.ok(n >= 6 && n < 100, 'open window counter: ' + n);
  // чат без участников остаётся (CW2 отменён): последний участник группы без владельца выходит (CY1);
  // снятый последний админ не уносит переписку поддержки удалённого автора (CY3)
  const a = newUser('Rf a'), b = newUser('Rf b'); befriend(a, b);
  const ga = ok(a, "select public.sc_create_group('Rf left', array[" + q(b) + "]::uuid[])");
  ok(b, "insert into public.messages(chat_id, body) values (" + q(ga) + ", 'hi')");
  admin("delete from auth.users where id = " + q(a));
  admin('delete from public.sc_rate');
  ok(b, rpc('sc_leave', q(ga)));
  assert.strictEqual(admin("select count(*) || '|' || (select count(*) from public.chat_members where chat_id = " + q(ga) + ") from public.chats where id = " + q(ga)), '1|0', 'left; the empty chat stays');
  const s = newUser('Rf sup'), sid = ok(s, rpc('sc_support_open', ''));
  ok(s, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'help')");
  admin("delete from auth.users where id = " + q(s));
  const admins = admin("select string_agg(id::text, ',') from public.profiles where role = 'admin'").split(',');
  admin("update public.profiles set role = 'student' where role = 'admin'");
  try {
    assert.strictEqual(admin("select count(*) || '|' || (select count(*) from public.messages where chat_id = " + q(sid) + ") from public.chats where id = " + q(sid)), '1|1', 'support history kept');
  } finally { admin("update public.profiles set role = 'admin' where id in ('" + admins.join("','") + "')"); }
  // группу по-прежнему удаляет владелец
  ok(o, rpc('sc_group_delete', q(g)));
  assert.strictEqual(admin("select count(*) from public.chats where id = " + q(g)), '0');
});
step('round 51: light rate limits on every write RPC (CZ4): normal use passes, a flood is refused with sc_err_rate', function () {
  const o = newUser('Rl own'), f = newUser('Rl fr'); befriend(o, f);
  admin('delete from public.sc_rate');
  const dm = ok(o, rpc('sc_open_direct', q(f)));
  // одним запросом много раз подряд — как поток вызовов
  const many = (call, n) => as(o, 'do $$ begin for i in 1..' + n + ' loop perform ' + call + '; end loop; end $$');
  // sc_here и sc_mark_read — шире, см. круг 52; «без звука» — то же значение бесплатно, поэтому чередуем
  for (const [call, n] of [["public.sc_mute(" + q(dm) + ", i % 2 = 0)", 20], ["public.sc_pin_user(" + q(f) + ", true)", 20]]) {
    admin('delete from public.sc_rate');
    assert.ok(many(call, n).ok, 'burst of ' + n + ' passes: ' + call);
    const r = many(call, 5);
    assert.ok(!r.ok && /sc_err_rate/.test(r.err), 'then refused: ' + call + ' ' + (r.err || 'ok'));
  }
  admin('delete from public.sc_rate');
  assert.ok(many("public.sc_block(" + q(f) + ", false)", 20).ok);
  assert.ok(/sc_err_rate/.test(many("public.sc_block(" + q(f) + ", false)", 5).err || ''), 'block flood');
  admin('delete from public.sc_rate');
  assert.ok(/sc_err_rate/.test(many("public.sc_friend_cancel(" + q(f) + ")", 25).err || ''), 'friend op flood');
});
step('round 52: every write path of a signed-in user is listed — limited, or unlimited with a reason (meta, DA2)', function () {
  // функции сайта, что пишут (volatile), и права на запись в таблицы. Новый путь без строки здесь — тест падает
  const FN = {
    'award(text,text,integer)': 'rate', 'admin_invite_set(text)': 'rate', 'admin_ban(uuid,boolean)': 'rate',
    'report_issue_guest(jsonb)': 'counts: 5 an hour per page, 30 guest reports an hour, 60 open',
    'sc_friend_accept(uuid)': 'rate', 'sc_friend_request(uuid)': 'rate', 'sc_friend_cancel(uuid)': 'rate', 'sc_friend_decline(uuid)': 'rate',
    'sc_friend_remove(uuid)': 'rate', 'sc_friend_restore(uuid)': 'rate', 'sc_block(uuid,boolean)': 'rate', 'sc_pin_user(uuid,boolean)': 'rate',
    'sc_mute(uuid,boolean)': 'rate', 'sc_here(uuid,boolean)': 'rate', 'sc_mark_read(uuid)': 'rate', 'sc_open_direct(uuid)': 'rate',
    'sc_support_open()': 'rate', 'sc_create_group(text,uuid[])': 'rate', 'sc_group_add(uuid,uuid[])': 'rate', 'sc_leave(uuid)': 'rate',
    'sc_group_delete(uuid)': 'rate', 'sc_group_update(uuid,jsonb)': 'rate', 'sc_pin_message(uuid,bigint)': 'rate',
    'sc_delete_message(bigint)': 'rate', 'sc_react(bigint,text)': 'rate', 'sc_presence(uuid[])': 'rate',
    'sc_member_action(uuid,uuid,text,text,jsonb)': 'rate',
    'sc_notif_seen()': 'writes only unseen rows: a repeat changes nothing',
    'sc_seen()': 'writes at most once in 40 s',
    'api_pre_request()': 'writes no rows (request gate, advisory locks only)'
  };
  const fns = admin("select p.oid::regprocedure::text || '|' || (p.prosrc ~ 'sc_rate_take\\(') from pg_proc p where p.pronamespace = 'public'::regnamespace and p.provolatile = 'v'" +
    " and p.prorettype <> 'trigger'::regtype and has_function_privilege('authenticated', p.oid, 'execute')").split('\n').filter(Boolean);
  for (const row of fns) {
    const [f, rate] = row.split('|');
    assert.ok(FN[f.replace(/^public\./, '')], 'write function without a limit entry: ' + f);
    if (FN[f.replace(/^public\./, '')] === 'rate') assert.strictEqual(rate, 'true', 'listed as limited but takes no token: ' + f);
  }
  assert.strictEqual(fns.length, Object.keys(FN).length, 'listed functions that are gone: ' + Object.keys(FN).filter((f) => !fns.some((r) => r.split('|')[0].replace(/^public\./, '') === f)));
  // таблицы: table|op — «w» = общий триггер sc_write_rate на эту операцию, «msg» — свой предел в триггерах сообщений
  const TB = { 'drafts|INSERT': 'w', 'drafts|UPDATE': 'w', 'drafts|DELETE': 'w', 'hw_done|INSERT': 'w', 'hw_done|DELETE': 'w',
    'issues|INSERT': 'w', 'issues|UPDATE': 'w', 'issues|DELETE': 'w', 'profiles|UPDATE': 'w', 'messages|INSERT': 'msg', 'messages|UPDATE': 'msg' };
  const tbs = admin("select c.relname || '|' || pr || '|' || exists(select 1 from pg_trigger t where t.tgrelid = c.oid and t.tgname = 'sc_write_rate' and pg_get_triggerdef(t.oid) ~ (' ' || pr || ' '))" +
    " from pg_class c cross join unnest(array['INSERT','UPDATE','DELETE']) pr where c.relnamespace in ('public'::regnamespace) and c.relkind in ('r','p','v')" +
    " and (has_table_privilege('authenticated', c.oid, pr) or (pr <> 'DELETE' and has_any_column_privilege('authenticated', c.oid, pr)))").split('\n').filter(Boolean);
  for (const row of tbs) {
    const [t, op, trig] = row.split('|'), k = t + '|' + op;
    assert.ok(TB[k], 'table write without a limit entry: ' + k);
    if (TB[k] === 'w') assert.strictEqual(trig, 'true', 'no sc_write_rate trigger for ' + k);
  }
  assert.strictEqual(tbs.length, Object.keys(TB).length, 'listed table writes that are gone');
  assert.ok(/sc_rate_take\('msg'/.test(admin("select prosrc from pg_proc where proname = 'sc_msg_before_insert'")) && /sc_rate_take\('edit'/.test(admin("select prosrc from pg_proc where proname = 'sc_msg_before_update'")));
});
step('round 52: floods of each new limit are refused; leaving a chat (here off), same values and deleted messages cost nothing (DA1, DA2)', function () {
  const o = newUser('Fl own'), f = newUser('Fl fr'), ad = newUser('Fl adm'); befriend(o, f);
  admin("update public.profiles set role = 'admin' where id = " + q(ad));
  const dm = ok(o, rpc('sc_open_direct', q(f)));
  const many = (u, body, n) => as(u, 'do $$ begin for i in 1..' + n + ' loop ' + body + '; end loop; end $$');
  const refusedAfter = (u, body, n, what) => {
    admin('delete from public.sc_rate');
    const r1 = many(u, body, n); assert.ok(r1.ok, 'burst of ' + n + ' passes: ' + what + ' ' + (r1.err || ''));
    const r2 = many(u, body, 3); assert.ok(!r2.ok && /sc_err_rate/.test(r2.err), 'then refused: ' + what + ' ' + (r2.err || 'ok'));
  };
  // «ушёл из чата» — никогда не отказ; «я тут» — 120 подряд, и даже после отказа «ушёл» проходит
  admin('delete from public.sc_rate');
  assert.ok(many(o, 'perform public.sc_here(' + q(dm) + ', false)', 500).ok, 'here off is never limited');
  refusedAfter(o, 'perform public.sc_here(' + q(dm) + ', true)', 120, 'here on');
  assert.ok(as(o, rpc('sc_here', q(dm) + ', false')).ok, 'here off after the limit');
  assert.strictEqual(admin('select here_at is null from public.chat_reads where chat_id = ' + q(dm) + ' and user_id = ' + q(o)), 't');
  refusedAfter(o, 'perform public.sc_mark_read(' + q(dm) + ')', 120, 'mark_read');
  // то же значение «без звука» — ни жетона, ни записи
  admin('delete from public.sc_rate'); ok(o, rpc('sc_mute', q(dm) + ', true'));
  assert.ok(many(o, 'perform public.sc_mute(' + q(dm) + ', true)', 200).ok, 'same mute is free');
  // группа: любое действие с участником
  const R = 'set session_replication_role = replica; ';
  const g = admin(R + "insert into public.chats(kind, title, owner_id) values ('group', 'Fl g', " + q(o) + ") returning id").split('\n').pop();
  admin(R + 'insert into public.chat_members(chat_id, user_id, role) values (' + q(g) + ', ' + q(o) + ", 'owner'), (" + q(g) + ', ' + q(f) + ", 'member')");
  refusedAfter(o, 'perform public.sc_member_action(' + q(g) + ', ' + q(f) + ", 'unrestrict')", 30, 'member action');
  // удаление сообщения: уже удалённое — бесплатно; поток настоящих удалений — отказ
  const ids = admin(R + 'insert into public.messages(chat_id, sender_id, body) select ' + q(g) + ', ' + q(o) + ", 'm' || i from generate_series(1, 40) i returning id").split('\n').filter(Boolean);
  admin('delete from public.sc_rate'); ok(o, rpc('sc_delete_message', ids[0]));
  assert.ok(many(o, 'perform public.sc_delete_message(' + ids[0] + ')', 300).ok, 'deleting a deleted message is free');
  assert.strictEqual(admin("select count(*) from public.sc_rate where kind = 'msgdel'"), '1');
  admin('delete from public.sc_rate');
  const del = as(o, 'do $$ begin ' + ids.slice(1).map((i) => 'perform public.sc_delete_message(' + i + ');').join(' ') + ' end $$');
  assert.ok(!del.ok && /sc_err_rate/.test(del.err), 'message delete flood: ' + (del.err || 'ok'));
  // удаление групп подряд
  const gs = []; for (let i = 0; i < 12; i++) {
    const x = admin(R + "insert into public.chats(kind, title, owner_id) values ('group', 'Fl d', " + q(o) + ') returning id').split('\n').pop();
    admin(R + 'insert into public.chat_members(chat_id, user_id, role) values (' + q(x) + ', ' + q(o) + ", 'owner')"); gs.push(x);
  }
  admin('delete from public.sc_rate');
  const gd = as(o, 'do $$ begin ' + gs.map((x) => 'perform public.sc_group_delete(' + q(x) + ');').join(' ') + ' end $$');
  assert.ok(!gd.ok && /sc_err_rate/.test(gd.err), 'group delete flood: ' + (gd.err || 'ok'));
  // запись админа
  refusedAfter(ad, "perform public.admin_ban(" + q(f) + ", false)", 30, 'admin_ban');
  refusedAfter(ad, "perform public.admin_invite_set('TEST-' || i)", 30, 'admin_invite_set');
  admin("update public.app_secrets set value = 'TEST' where key = 'invite_code'");
  // прямая запись в таблицы — один жетон на запрос
  admin("insert into public.hw_items(id) select 'fl-' || i from generate_series(1, 70) i on conflict do nothing");
  admin('delete from public.sc_rate');
  assert.ok(many(o, "insert into public.hw_done(hw_id) values ('fl-' || i)", 60).ok, 'ticks pass');
  assert.ok(/sc_err_rate/.test(many(o, "delete from public.hw_done where hw_id = 'fl-' || i", 3).err || ''), 'hw_done flood');
  ok(o, "insert into public.drafts(key, data) values ('fl', '{}')");
  refusedAfter(o, "update public.drafts set data = jsonb_build_object('i', i) where key = 'fl'", 120, 'drafts');
  refusedAfter(o, "update public.profiles set prefs = jsonb_build_object('i', i) where id = auth.uid()", 60, 'profiles');
  const iss = admin("insert into public.issues(user_id, info) values (" + q(o) + ", '{\"text\":\"x\"}') returning id");
  refusedAfter(ad, 'update public.issues set resolved = true where id = ' + iss, 60, 'issues');
  // уведомления напрямую больше не пишутся — только sc_notif_seen
  assert.ok(/permission denied/.test(fails(o, 'update public.sc_notifications set seen = true')));
  assert.ok(/permission denied/.test(fails(o, 'delete from public.sc_notifications')));
  // запись изнутри функции сайта (/rpc/…) жетон таблицы не берёт: у функции свой
  admin('delete from public.sc_rate');
  assert.ok(as(o, "select set_config('request.path', '/rpc/x', false) \\g /dev/null\n" + 'do $$ begin for i in 1..100 loop update public.profiles set prefs = jsonb_build_object(\'i\', i) where id = auth.uid(); end loop; end $$').ok);
});
step('round 53/54: Auth journal rows of one person beyond 60 are not written, the action itself never fails (DD1, DE1, DF1); site admins create more friends/groups (DD3)', function () {
  const z = newUser('DDb z'); admin('delete from public.sc_rate');
  const rows = (act) => admin("select count(*) from auth.audit_log_entries where payload->>'actor_id' = '" + z + "'" + (act ? " and payload->>'action' = '" + act + "'" : ''));
  const audit = (act, n) => admin("do $$ begin for i in 1.." + n + " loop insert into auth.audit_log_entries(payload) values (json_build_object('action', '" + act + "', 'actor_id', '" + z + "')); end loop; end $$");
  audit('user_modified', 40); audit('logout', 40);   // ни одной ошибки
  assert.strictEqual(rows(), '60', 'journal rows of one person stop at the burst');
  audit('user_updated_password', 3);
  assert.strictEqual(rows('user_updated_password'), '3', 'own password changes are always written (the 24 h rule needs them)');
  admin("insert into auth.audit_log_entries(payload) values ('{\"action\":\"user_modified\"}')");   // служба/админ — без actor_id
  // свои данные в Auth больше не ограничены триггером: та же строка — не запись, другая — строка таблицы, не рост базы (DE3)
  admin("do $$ begin for i in 1..100 loop update auth.users set raw_user_meta_data = jsonb_build_object('i', i) where id = '" + z + "'; end loop; end $$");
  // уборка: строки журнала старше суток уходят
  admin("insert into auth.audit_log_entries(payload, created_at) values ('{\"action\":\"login\"}', now() - interval '2 days')");
  admin('select public.sc_expired_purge(10)');
  assert.strictEqual(admin("select count(*) from auth.audit_log_entries where created_at < now() - interval '1 day'"), '0');
  // DD3: учитель-админ — 60 заявок и 20 групп подряд; ученик — как раньше 10 и 3
  const t = newUser('DDc t'), st = newUser('DDc s'); admin("update public.profiles set role = 'admin' where id = " + q(t));
  const others = []; for (let i = 0; i < 12; i++) others.push(newUser('DDc o' + i));
  admin('delete from public.sc_rate');
  for (const o of others) ok(t, rpc('sc_friend_request', q(o)));
  for (let i = 0; i < 10; i++) ok(st, rpc('sc_friend_request', q(others[i])));
  assert.ok(/sc_err_rate/.test(fails(st, rpc('sc_friend_request', q(others[10])))), 'student: 10 then wait');
  for (let i = 0; i < 5; i++) ok(t, rpc('sc_create_group', q('Class ' + 'abcde'[i]) + ", '{}'"));
  for (let i = 0; i < 3; i++) ok(st, rpc('sc_create_group', q('Mine ' + 'abc'[i]) + ", '{}'"));
  assert.ok(/sc_err_rate/.test(fails(st, rpc('sc_create_group', "'Mine d', '{}'"))), 'student: 3 groups then wait');
});
step('round 55: own file data (user_metadata) over 512 bytes and Storage data over 2 KB are refused; long User-Agent is cut (DH1, DH3)', function () {
  const o = newUser('Dh own'), R = "insert into storage.objects(bucket_id, name, owner, metadata, user_metadata) values ('avatars', ";
  admin(R + q(o + '/ok.jpg') + ", " + q(o) + ", '{\"size\": 10, \"mimetype\": \"image/jpeg\", \"eTag\": \"x\"}', null)");
  admin(R + q(o + '/ok2.jpg') + ", " + q(o) + ", '{\"size\": 10, \"mimetype\": \"image/jpeg\"}', '{\"a\": 1}')");
  for (const [what, md, um, nm] of [['user_metadata', "'{}'", "jsonb_build_object('pad', repeat('x', 600))", 'b1.jpg'],
                                     ['metadata', "jsonb_build_object('cacheControl', repeat('x', 3000))", 'null', 'b2.jpg']]) {
    assert.throws(() => admin(R + q(o + '/' + nm) + ', ' + q(o) + ', ' + md + ', ' + um + ')'), /file_meta_too_big/, what);
  }
  assert.throws(() => admin("update storage.objects set user_metadata = jsonb_build_object('pad', repeat('y', 900)) where name = " + q(o + '/ok.jpg')), /file_meta_too_big/, 'update too');
  admin("update storage.objects set last_accessed_at = now() where name = " + q(o + '/ok.jpg'));   // другие правки строки — как раньше
  assert.strictEqual(admin("insert into auth.sessions(user_id, user_agent) values (" + q(o) + ", repeat('M', 7000)) returning char_length(user_agent)"), '512');
});
step('round 56: support messages have their own 10 MB, site admins delete there, a deleted author\'s thread stops growing (DJ1)', function () {
  const s = newUser('Dj sup'), adm = newUser('Dj adm');
  admin("update public.profiles set role = 'admin' where id = " + q(adm));
  const sid = ok(s, rpc('sc_support_open', ''));
  const st0 = admin("select coalesce((select n from public.sc_quota where user_id = " + q(s) + " and kind = 'store'), 0)");
  const m1 = ok(s, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'help please') returning id");
  const sup = () => Number(admin("select coalesce((select n from public.sc_quota where user_id = " + q(s) + " and kind = 'sup_store'), 0)"));
  assert.ok(sup() > 0, 'counted in sup_store');
  assert.strictEqual(admin("select coalesce((select n from public.sc_quota where user_id = " + q(s) + " and kind = 'store'), 0)"), st0, 'not in store');
  admin("update public.sc_quota set n = 50000000 where user_id = " + q(s) + " and kind = 'store'");
  ok(s, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'store full, support still works')");
  admin("update public.sc_quota set n = 10000000 where user_id = " + q(s) + " and kind = 'sup_store'");
  fails(s, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'too much')", 'sc_err_sup_full');
  admin("update public.sc_quota set n = 1000 where user_id = " + q(s) + " and kind = 'sup_store'");
  const am = ok(adm, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'admin answer') returning id");
  admin("insert into public.sc_quota(user_id, kind, n, win) values (" + q(adm) + ", 'sup_store', 10000000, now()) on conflict (user_id, kind) do update set n = 10000000");
  ok(adm, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'admins answer everyone: no cap')");
  // снятый админ уходит из чужой поддержки; в своей — с пределом, как все (прошлые ответы в счётчике остаются)
  admin("update public.profiles set role = 'student' where id = " + q(adm));
  const own = ok(adm, rpc('sc_support_open', ''));
  fails(adm, "insert into public.messages(chat_id, body) values (" + q(own) + ", 'ex-admin over the cap')", 'sc_err_sup_full');
  admin("update public.profiles set role = 'admin' where id = " + q(adm));
  fails(s, rpc('sc_delete_message', am), 'sc_err_no_rights');   // автор поддержки чужое не удаляет
  ok(adm, rpc('sc_delete_message', m1));   // админ сайта — может
  assert.ok(sup() < 1000, 'refunded: ' + sup());
  assert.strictEqual(admin("select deleted from public.messages where id = " + m1), 't');
  admin("delete from auth.users where id = " + q(s));
  assert.ok(Number(admin("select count(*) from public.messages where chat_id = " + q(sid))) >= 3, 'history kept');
  fails(adm, "insert into public.messages(chat_id, body) values (" + q(sid) + ", 'anyone there?')", 'sc_err_no_user');
  fails(adm, "update public.messages set body = 'edited later' where id = " + am, 'sc_err_no_user');   // только чтение (DK2)
  fails(adm, rpc('sc_react', am + ", " + q(admin("select id from public.sc_emoji where kind = 'reaction' limit 1"))), 'sc_err_no_user');
  ok(adm, rpc('sc_delete_message', am));   // убрать — можно
  const s2 = newUser('Dj sup two'), sid2 = ok(s2, rpc('sc_support_open', ''));
  ok(adm, "insert into public.messages(chat_id, body) values (" + q(sid2) + ", 'live thread works')");
});
step('round 56: group notifications go with the group, one "accepted" per pair, older than 60 days age out (DJ3)', function () {
  const x = newUser('Dj nx'), y = newUser('Dj ny');
  befriend(x, y);
  ok(x, rpc('sc_friend_remove', q(y)));
  befriend(x, y);
  assert.strictEqual(admin("select count(*) from public.sc_notifications where user_id = " + q(x) + " and actor_id = " + q(y) + " and kind = 'accepted'"), '1');
  admin("delete from public.sc_rate where user_id = " + q(x));
  const g = ok(x, rpc('sc_create_group', "'Dj grp', array[" + q(y) + "]::uuid[]"));
  assert.strictEqual(admin("select count(*) from public.sc_notifications where chat_id = " + q(g)), '1');
  ok(x, rpc('sc_group_delete', q(g)));
  assert.strictEqual(admin("select count(*) from public.sc_notifications where chat_id = " + q(g)), '0', 'gone with the group');
  admin("insert into public.sc_notifications(user_id, kind, actor_id, created_at) values (" + q(y) + ", 'request', " + q(x) + ", now() - interval '61 days'), (" + q(y) + ", 'request', " + q(x) + ", now() - interval '59 days')");
  admin("select public.sc_expired_purge(1)");
  assert.strictEqual(admin("select count(*) from public.sc_notifications where user_id = " + q(y) + " and created_at < now() - interval '50 days'"), '1', 'only the 61-day one went');
});
step('round 56: file names over 1024 bytes refused in any bucket; User-Agent cut by bytes; 20 sign-ins per person (DI1, DI2, DJ2)', function () {
  const o = newUser('Di own'), R = "insert into storage.objects(bucket_id, name, owner, metadata) values ";
  assert.throws(() => admin(R + "('other', " + q(o + '/' + 'n'.repeat(1100)) + ", " + q(o) + ", '{}')"), /sc_err_generic/);
  admin(R + "('other', " + q((o + '/' + 'n'.repeat(1100)).slice(0, 1024)) + ", " + q(o) + ", '{}')");
  assert.strictEqual(admin("insert into auth.sessions(user_id, user_agent) values (" + q(o) + ", repeat('Я', 400) || 'x') returning octet_length(user_agent) || '/' || char_length(user_agent)"), '512/256');
  admin("insert into auth.sessions(user_id, updated_at) select " + q(o) + ", now() - make_interval(mins => i) from generate_series(1, 30) i");
  assert.strictEqual(admin("select count(*) from auth.sessions where user_id = " + q(o)), '20');
  assert.strictEqual(admin("select count(*) from auth.sessions where user_id = " + q(o) + " and user_agent is not null"), '1', 'the newest (just used) stays');
});
step('round 58: at a full space a shortening first edit passes, a growing one is refused; deleting a support chat refunds sup_store (DM1, DN2)', function () {
  const x = newUser('Dm ex'), y = newUser('Dm ey');
  befriend(x, y);
  admin("delete from public.sc_rate where user_id = " + q(x));
  const g = ok(x, rpc('sc_create_group', "'Dm grp', array[" + q(y) + "]::uuid[]"));
  const sid = ok(x, rpc('sc_support_open', ''));
  const cap = { store: 50000000, sup_store: 10000000 };
  for (const [chat, kind, code] of [[g, 'store', 'sc_err_store_full'], [sid, 'sup_store', 'sc_err_sup_full']]) {
    admin("delete from public.sc_rate where user_id = " + q(x));
    const m = ok(x, "insert into public.messages(chat_id, body) values (" + q(chat) + ", 'a fairly long first text here') returning id");
    const m2 = ok(x, "insert into public.messages(chat_id, body) values (" + q(chat) + ", 'short') returning id");
    admin("update public.sc_quota set n = " + cap[kind] + " where user_id = " + q(x) + " and kind = " + q(kind));
    admin("delete from public.sc_rate where user_id = " + q(x));
    ok(x, "update public.messages set body = 'shorter now' where id = " + m);   // первая правка: +отметка «изменено», текст короче
    fails(x, "update public.messages set body = 'a much longer text than it was before' where id = " + m2, code);
    assert.ok(Number(admin("select n from public.sc_quota where user_id = " + q(x) + " and kind = " + q(kind))) >= cap[kind] - 20, kind + ' still counted exactly');
  }
  admin("update public.sc_quota set n = 1000 where user_id = " + q(x) + " and kind in ('store', 'sup_store')");
  const supB = admin("select sum(octet_length(to_jsonb(m)::text)) from public.messages m where chat_id = " + q(sid));
  const row = admin("select octet_length(to_jsonb(c)::text) from public.chats c where id = " + q(sid));   // сама строка чата — в 'store'
  admin("delete from public.chats where id = " + q(sid));   // как из Dashboard: каскад
  assert.strictEqual(admin("select n from public.sc_quota where user_id = " + q(x) + " and kind = 'sup_store'"), String(Math.max(0, 1000 - supB)), 'messages refunded from sup_store');
  assert.strictEqual(admin("select n from public.sc_quota where user_id = " + q(x) + " and kind = 'store'"), String(1000 - row), 'store: only the chat row');
});
step('anon gets nothing', function () {
  const r = as('', "set role anon; select count(*) from public.messages");
  assert.ok(!r.ok && /permission denied/.test(r.err), r.err || r.out);
});

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
