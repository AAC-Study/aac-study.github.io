/* Каждый код отказа, который бросает база или функция push, сайт показывает словами (круг 27, BB5):
   коды sc_err_… и err_… — ключ перевода на he, ru и en; остальные коды — в списке ниже, с тем, где их переводят или почему их не видно.
   Run: node test/codes.test.js */
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sql = read('supabase/schema.sql') + read('supabase/social.sql'), fn = read('supabase/functions/push/index.ts');
const raised = new Set();
for (const m of sql.matchAll(/raise exception '([a-z_0-9]+)'/g)) raised.add(m[1]);
for (const m of fn.matchAll(/["'`]((?:sc_)?err_[a-z_]+)["'`]/g)) raised.add(m[1]);
// где ключи перевода: блоки he/ru/en в js/*.js
const keys = { he: new Set(), ru: new Set(), en: new Set() };
for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter((x) => x.endsWith('.js'))) {
  const src = read('js/' + f); let lang = null;
  const re = /\b(he|ru|en): \{|\b([a-z][a-z0-9_]*): ['"`]/g; let m;
  while ((m = re.exec(src))) { if (m[1]) lang = m[1]; else if (lang) keys[lang].add(m[2]); }
}
// не sc_err_: где переводят (или почему сайт их не показывает)
const OTHER = {
  bad_email_domain: 'store.js mapAuthErr → err_email_domain', invalid_invite: 'store.js → err_invite', bad_name: 'store.js → err_name_bad', bad_name_letters: 'store.js → err_name_letters (i18n.js)',
  email_already_registered: 'store.js «already» → err_exists; K9 → «Забыли пароль»', banned: 'store.js → err_banned', pass_cooldown: 'store.js → err_pass_cooldown',
  bad_signup_data: 'store.js → err_signup (только подделанная регистрация)', mfa_disabled: 'сайт MFA не использует', session_revoked: 'PT401 → выход с текстом auth_revoked',
  no_session: 'store.js', bad_key: 'store.js: очки в очередь', xp_day_limit: 'i18n.js', bad_kind: 'award от сайта всегда с верным видом',
  too_many_drafts: 'sync.js → draft_sync_full (один раз), черновик остаётся в браузере', too_many_reports: 'store.js', bad_report: 'гость/вошедший не той дорогой — не сайт',
  report_too_big: 'отчёт режется в браузере раньше', not_found: 'нет такого (данные сайта)', bad_invite: 'admin.js → adm_invite_bad',
  ban_admin: 'админка не даёт кнопку бана админу', ban_self: 'админка не даёт кнопку бана себе', not_admin: 'админские RPC сайт зовёт только у админа',
  bad_name_bidi: 'store.js mapAuthErr → err_name_bidi (i18n.js)', busy: 'PT429: store.js http() молча повторяет запрос',
  file_meta_too_big: 'свои данные файла (user_metadata) больше 512 байт — сайт их не шлёт (DH1)',
};
assert.ok(raised.has('sc_err_sup_full'), 'full support space has its own code (DL3)');
const missing = [];
for (const c of raised) {
  if (/^(sc_)?err_/.test(c)) { for (const l of ['he', 'ru', 'en']) if (!keys[l].has(c)) missing.push(c + ' (' + l + ')'); }
  else if (!OTHER[c]) missing.push(c + ' (not sc_err_: add a text or a note to OTHER)');
}
assert.deepStrictEqual(missing, [], 'codes without words:\n' + missing.join('\n'));
console.log('ok   ' + raised.size + ' codes, each has words in he/ru/en (or a note)\n\n1 passed, 0 failed');
