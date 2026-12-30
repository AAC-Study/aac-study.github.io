/* Строка результата установки: каждая ✓ — про сам итог (круг 44, K15). Ломаем по одному — ✗ ровно у этого пункта.
   Всё в транзакции с откатом: база остаётся как была.
   Только ЛОКАЛЬНЫЙ стек: PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/setup-report.db.test.js */
'use strict';
const { execFileSync } = require('child_process');
const assert = require('assert');
if (!/^(127\.0\.0\.1|localhost)$/.test(process.env.PGHOST || '')) { console.log('local stack only'); process.exit(2); }
const run = (pre) => execFileSync('psql', ['-U', process.env.PGUSER || 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX',
  '-c', 'begin', '-c', pre, '-c', 'select public.setup_report()', '-c', 'rollback'], { encoding: 'utf8' }).trim().split('\n').pop();
const items = (line) => { const m = {}; Object.keys(BREAK).forEach((k) => { const i = line.indexOf(' ' + k + ': '); if (i >= 0) { const v = line.slice(i + k.length + 3); m[k] = /^не могу проверить/.test(v) ? v.split(' —')[0].trim() : v[0]; } }); return m; };
let passed = 0, failed = 0;
function step(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}
// как на живом проекте: расписание напоминаний и честный код приглашения
const BASE = "create extension if not exists pg_net with schema extensions; create extension if not exists pg_cron with schema pg_catalog;" +
  " select cron.schedule('hw-remind', '*/10 * * * *', $job$ select net.http_post(url := 'https://x.supabase.co/functions/v1/push', headers := jsonb_build_object('Content-Type', 'application/json', 'apikey', 'k'), body := jsonb_build_object('action', 'hw_tick', 'key', (select value from public.app_secrets where key = 'cron_key'))) $job$);" +
  " update public.app_secrets set value = 'TEST-INVITE-2026' where key = 'invite_code' and value = 'CHANGE-ME';" +
  " update public.app_secrets set value = 'on' where key = 'session_check';";
const BREAK = {
  'Напоминания': "update cron.job set schedule = '0 * * * *' where jobname = 'hw-remind'",
  'Аватарки': "update storage.buckets set allowed_mime_types = allowed_mime_types || array['image/svg+xml'] where id = 'avatars'",
  'Файлы чата': "update storage.buckets set public = true where id = 'chat'",
  'Правила файлов': "create policy \"anyone reads\" on storage.objects for select to anon using (bucket_id = 'chat')",
  'Лимит файлов': "alter table storage.objects disable trigger aac_storage_quota",
  'Без 2FA': "alter table auth.mfa_factors disable trigger mfa_block",
  'Выход сразу': "alter role authenticator reset pgrst.db_pre_request",
  'Функции': "grant execute on function public.sess_why() to anon",
  'Таблицы': "alter table public.reactions disable row level security",
  'Секреты': "delete from public.app_secrets where key = 'cron_key'",
  'Оформление': "select set_config('aac.setup_cleanup', 'skipped', false)",
  'Проверка входа': "update public.app_secrets set value = 'off' where key = 'session_check'"
};
const MORE = [   // ещё по одному способу на пункт, где способов много
  ['Напоминания', "select cron.unschedule('hw-remind')"],
  ['Аватарки', "update storage.buckets set public = false where id = 'avatars'"],
  ['Файлы чата', "update storage.buckets set allowed_mime_types = array_remove(allowed_mime_types, 'text/plain') where id = 'chat'"],
  ['Правила файлов', "drop policy \"chat files: delete own\" on storage.objects"],
  ['Правила файлов', "alter policy \"avatars: read own\" on storage.objects using (true)"],
  ['Функции', "revoke execute on function public.sc_my_chats() from authenticated"],
  ['Функции', "grant execute on function public.sess_why() to authenticated"],
  ['Таблицы', "grant select on public.app_secrets to authenticated"],
  ['Таблицы', "grant select on public.profiles to anon"],
  ['Секреты', "update public.app_secrets set value = 'CHANGE-ME' where key = 'invite_code'"]
];

let base;
step('baseline: everything ✓', () => {
  base = items(run(BASE));
  assert.deepStrictEqual(Object.keys(base).sort(), Object.keys(BREAK).sort(), JSON.stringify(base));
  Object.keys(base).forEach((k) => assert.strictEqual(base[k], '✓', k + ' ' + JSON.stringify(base)));
});
Object.keys(BREAK).map((k) => [k, BREAK[k]]).concat(MORE).forEach(([k, br]) => step('broken «' + k + '»: ' + br.slice(0, 60), () => {
  const line = run(BASE + br), m = items(line);
  Object.keys(BREAK).forEach((x) => assert.strictEqual(m[x], x === k ? '✗' : '✓', x + ': ' + line));
  assert.ok(/есть ✗/.test(line), line);
}));
step('session self-test could not tell → «не могу проверить», not ✓ or ✗', () => {
  const line = run(BASE + " select set_config('aac.sess_check', 'unknown', false)"), m = items(line);
  assert.ok(/^не могу проверить/.test(m['Проверка входа']), line);
  assert.ok(/can't check/.test(line) && !/есть ✗/.test(line), line);
});
console.log((failed ? 'FAILED' : 'ok') + ' — ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
