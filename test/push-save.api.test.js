/* Сохранить ту же пуш-подписку ещё раз (круг 29, BE1; адрес в одном виде — круги 30–31, BG4, BI2): база такую запись не пишет (zz_store_same), а функция push
   раньше считала это «адрес занят» (409) — сайт переподписывался и в конце терял другое устройство. Через ЛОКАЛЬНУЮ функцию push:
   SB_SECRET=<local secret key> SB_ANON=<local publishable key> PGHOST=127.0.0.1 PGPORT=54322 PGUSER=postgres PGPASSWORD=... node test/push-save.api.test.js */
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const URL = process.env.SB_URL || 'http://127.0.0.1:54321', SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('set SB_SECRET and SB_ANON (local stack only)'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', process.env.PGUSER || 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
async function call(method, path, body, tok) {
  const r = await fetch(URL + path, { method, headers: Object.assign({ apikey: tok === SK ? SK : PK, 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}),
    body: body == null ? undefined : JSON.stringify(body) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = t; }
  return { s: r.status, j };
}
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}

(async () => {
  const N = Date.now() % 1e8, made = [];
  const mk = async (n) => {
    const email = 'ps' + n + N + '@test.local';
    const u = await call('POST', '/auth/v1/admin/users', { email, password: 'Push-pass-1', email_confirm: true, user_metadata: { name: ('Ps ' + n).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }, SK);
    assert.strictEqual(u.s, 200, JSON.stringify(u.j)); made.push(u.j.id);
    return { id: u.j.id, tok: (await call('POST', '/auth/v1/token?grant_type=password', { email, password: 'Push-pass-1' })).j.access_token };
  };
  const ep = (k) => 'https://fcm.googleapis.com/fcm/send/ps-' + N + '-' + k;
  const save = (who, k, lang, e, key) => call('POST', '/functions/v1/push', { action: 'save', sub: { endpoint: e || ep(k), keys: { p256dh: key || ('p' + k + N), auth: 'a' + k } }, lang: lang || 'ru', ua: 'test' }, who.tok);
  const rows = (who) => sql("select string_agg(endpoint || ':' || lang, ',' order by endpoint) from public.push_subs where user_id = '" + who.id + "'");
  try {
    const A = await mk('a'), B = await mk('b');
    console.log('push subscription save is idempotent');
    await step('first save of phone and laptop → 200', async () => {
      assert.strictEqual((await save(A, 'phone')).s, 200); assert.strictEqual((await save(A, 'laptop')).s, 200);
    });
    await step('the same save again (every visit) → 200, no new rows, the other device kept', async () => {
      const before = rows(A);
      for (let i = 0; i < 5; i++) { const r = await save(A, 'laptop'); assert.strictEqual(r.s, 200, JSON.stringify(r.j)); }
      assert.strictEqual(rows(A), before);
      assert.ok(before.indexOf(ep('phone')) >= 0 && before.indexOf(ep('laptop')) >= 0, before);
    });
    await step('language change is saved', async () => {
      assert.strictEqual((await save(A, 'laptop', 'he')).s, 200);
      assert.ok(rows(A).indexOf(ep('laptop') + ':he') >= 0, rows(A));
    });
    await step('someone else\'s device address → 409, nothing taken', async () => {
      const r = await save(B, 'phone'); assert.strictEqual(r.s, 409, JSON.stringify(r.j));
      assert.strictEqual(rows(B), ''); assert.ok(rows(A).indexOf(ep('phone')) >= 0);
    });
    // тот же адрес по-другому: E#, E?, другой регистр хоста — то же устройство (круг 30, BG4)
    // тот же адрес по-другому — не сохраняется вовсе (только вид, как у браузера), а другой адрес того же токена Google — занят (круг 31, BI2)
    const variants = (k) => [ep(k) + '#', ep(k) + '#x', ep(k) + '?', ep(k).replace('fcm.googleapis.com', 'FCM.GoogleAPIs.com'), ep(k).replace('https:', 'HTTPS:'),
      ep(k) + '?x=1', ep(k) + '/', ep(k).replace('/fcm/send/', '/fcm//send/'), ep(k).replace('/ps-', '/%70s-'), ep(k) + '%23'];
    const aliases = (k) => [ep(k).replace('fcm.googleapis.com/fcm/', 'android.googleapis.com/gcm/'), ep(k).replace('/fcm/send/', '/gcm/send/'), ep(k).replace('/fcm/send/', '/wp/')];
    await step('someone else\'s address written differently (E#, E?x=1, E/, %62…) → 400; its Google aliases (gcm/send, wp) → 409', async () => {
      for (const e of variants('phone')) { const r = await save(B, 'phone', 'ru', e); assert.strictEqual(r.s, 400, e + ' ' + JSON.stringify(r.j)); }
      for (const e of aliases('phone')) { const r = await save(B, 'phone', 'ru', e); assert.strictEqual(r.s, 409, e + ' ' + JSON.stringify(r.j)); }
      assert.strictEqual(rows(B), '');
    });
    await step('own address written differently → refused, still one row; own Google alias → one row; remove by a variant works', async () => {
      const before = rows(A);
      for (const e of variants('laptop')) { const r = await save(A, 'laptop', 'he', e); assert.strictEqual(r.s, 400, e + ' ' + JSON.stringify(r.j)); }
      assert.strictEqual(rows(A), before);
      const al = aliases('laptop')[0];
      assert.strictEqual((await save(A, 'laptop', 'he', al)).s, 200);
      assert.ok(rows(A).indexOf(al) >= 0 && rows(A).indexOf(ep('laptop')) < 0, 'alias replaced the old row: ' + rows(A));
      assert.strictEqual((await save(A, 'laptop', 'he')).s, 200);   // и обратно
      assert.strictEqual(rows(A), before);
      assert.strictEqual((await call('POST', '/functions/v1/push', { action: 'remove', endpoint: ep('laptop') + '#' }, A.tok)).s, 200);
      assert.ok(rows(A).indexOf(ep('laptop')) < 0 && rows(A).indexOf(ep('phone')) >= 0, rows(A));
    });
    await step('device key already used by someone else (any address) → 409; own key → 200; re-save and key rotation → 200 (BK3/BK4)', async () => {
      const kA = 'p' + 'phone' + N, moz = 'https://updates.push.services.mozilla.com/wpush/v2/ps-' + N + '-copy';
      for (const e of aliases('phone').concat([moz, ep('copy')])) { const r = await save(B, 'copy', 'ru', e, kA); assert.strictEqual(r.s, 409, e + ' ' + JSON.stringify(r.j)); }
      for (const k of [kA + '=', kA + '==']) { const r = await save(B, 'copy', 'ru', moz, k); assert.strictEqual(r.s, 409, 'padded ' + JSON.stringify(r.j)); }
      const std = 'ab+cd/ef' + N, url = 'ab-cd_ef' + N;   // base64 и base64url одного ключа — один ключ
      assert.strictEqual((await save(A, 'tab', 'ru', null, std)).s, 200);
      assert.strictEqual((await save(B, 'copy', 'ru', moz, url)).s, 409);
      assert.strictEqual(rows(B), '', 'nothing stored for B');
      assert.strictEqual((await save(B, 'own')).s, 200, 'own device and key');
      assert.strictEqual((await save(A, 'phone')).s, 200, 'A re-save');
      assert.strictEqual((await save(A, 'phone', 'ru', null, 'rot' + N)).s, 200, 'A rotates the key');
      assert.strictEqual(sql("select p256dh from public.push_subs where endpoint = '" + ep('phone') + "'"), 'rot' + N);
      assert.strictEqual((await save(B, 'copy', 'ru', moz, kA)).s, 200, 'the old key is free after rotation');
      assert.strictEqual((await save(A, 'tab2', 'ru', null, std)).s, 200, 'own key under a new address');
      assert.ok(rows(A).indexOf(ep('tab2')) >= 0 && rows(A).indexOf(ep('tab') + ':') < 0, 'one row per own key: ' + rows(A));
    });
  } finally {
    for (const id of made) await call('DELETE', '/auth/v1/admin/users/' + id, null, SK);
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
