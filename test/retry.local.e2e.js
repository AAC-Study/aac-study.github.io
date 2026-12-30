/* Повтор отправки, когда ответ сервера потерялся (сервер уже сохранил): стикер дважды, повтор с другим ответом,
   правленая подпись к фото, медленный режим после сохранённого, один файл на два сообщения (круг 44, CQ1).
   Только ЛОКАЛЬНЫЙ стек: SITE=http://127.0.0.1:8800/index.html SB_SECRET=... SB_ANON=... PGHOST=127.0.0.1 PGPORT=54322 PGUSER=supabase_admin PGPASSWORD=... node test/retry.local.e2e.js */
'use strict';
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const assert = require('assert');
const SITE = process.env.SITE || 'http://127.0.0.1:8800/index.html', URL = process.env.SB_URL || 'http://127.0.0.1:54321';
const SK = process.env.SB_SECRET, PK = process.env.SB_ANON;
if (!SK || !PK || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(SITE) || !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL)) { console.log('local stack only'); process.exit(2); }
const sql = (s) => execFileSync('psql', ['-U', process.env.PGUSER || 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qtAX', '-c', s], { encoding: 'utf8' }).trim();
const H = { apikey: SK, Authorization: 'Bearer ' + SK, 'Content-Type': 'application/json' };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP8z8DAwMDAwMAAAB0ABgEm0iYAAAAASUVORK5CYII=', 'base64');
let passed = 0, failed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n       ')); }
}
async function mk(tag) {
  const N = Date.now() % 1e8, email = 'rty' + tag + N + '@test.local';
  const r = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: H, body: JSON.stringify({ email, password: 'Rty-pass-12', email_confirm: true, user_metadata: { name: ('Rty ' + tag + ' ' + N).replace(/\d/g, (d) => 'abcdefghij'[d]), invite: process.env.SB_INVITE || 'TEST-INVITE-2026' } }) });
  return { email, id: (await r.json()).id };
}

(async () => {
  const O = await mk('o'), M = await mk('m');
  const g = sql("set session_replication_role = replica; insert into public.chats(kind, title, owner_id) values ('group', 'retry', '" + O.id + "') returning id").split('\n').pop();
  sql("set session_replication_role = replica; insert into public.chat_members(chat_id, user_id, role) values ('" + g + "', '" + O.id + "', 'owner'), ('" + g + "', '" + M.id + "', 'member')");
  const A = sql("set session_replication_role = replica; insert into public.messages(chat_id, sender_id, kind, body) values ('" + g + "', '" + O.id + "', 'text', 'msg A') returning id").split('\n').pop();
  const B = sql("set session_replication_role = replica; insert into public.messages(chat_id, sender_id, kind, body) values ('" + g + "', '" + O.id + "', 'text', 'msg B') returning id").split('\n').pop();
  const mine = (w) => sql("select count(*) from public.messages where chat_id = '" + g + "' and sender_id = '" + M.id + "'" + (w ? ' and ' + w : ''));
  const b = await chromium.launch(); const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1)/, (x) => x.abort());
    await ctx.route('**/js/config.js*', async (x) => { const res = await x.fetch(); return x.fulfill({ response: res, body: (await res.text()) + "\nwindow.APP_CONFIG.EMAIL_DOMAINS = ['test.local'];\n" }); });
    // «потерять ответ»: следующую отправку сервер выполняет, а ответ до сайта не доходит; проверка «сохранилось ли» тоже обрывается
    const L = { post: false, get: false, slow: 0 };
    await ctx.route('**/rest/v1/messages*', async (x) => {
      const r = x.request();
      if (r.method() === 'POST' && L.post) { L.post = false; await x.fetch(); L.get = true; return x.abort('connectionreset'); }
      if (r.method() === 'POST' && L.slow) { L.slow--; await new Promise((ok) => setTimeout(ok, 3000)); }
      if (r.method() === 'GET' && L.get && /client_id=eq\./.test(r.url())) { L.get = false; return x.abort('connectionreset'); }
      return x.continue();
    });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(SITE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lang', '"en"'); }); await p.reload();
    await p.fill('#f-email', M.email); await p.fill('#f-pass', 'Rty-pass-12'); await p.click('form button[type=submit]'); await p.waitForSelector('.side', { timeout: 15000 });
    await p.goto(SITE + '#/chat/' + g); await p.waitForSelector('textarea.sc-input', { timeout: 10000 }); await p.waitForTimeout(800);
    const lostToast = async () => { await p.waitForSelector('.toast--bad', { timeout: 8000 }); await p.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())); };
    const noBad = async () => { await p.waitForTimeout(1500); assert.strictEqual(await p.evaluate(() => (document.querySelector('.toast--bad') || {}).textContent || ''), '', 'no error'); };

    await step('sticker, reply lost, the same sticker tapped again: one sticker', async () => {
      L.post = true;
      await p.click('[data-act=stickers]'); const s = await p.getAttribute('.sc-stickers__s', 'data-sticker'); await p.click('.sc-stickers__s');
      await lostToast(); assert.strictEqual(mine("kind = 'sticker'"), '1', 'the server saved it');
      await p.click('[data-act=stickers]'); await p.click('.sc-stickers__s[data-sticker="' + s + '"]');
      await noBad(); assert.strictEqual(mine("kind = 'sticker'"), '1');
    });
    await step('text replying to A, reply lost; now replying to B: the reply to B is sent too', async () => {
      await p.click('.sc-msg[data-id="' + A + '"] .sc-bub'); await p.click('.sc-sheet [data-act=reply]'); await p.waitForSelector('.sc-ctxbar:not([hidden])');
      await p.fill('textarea.sc-input', 'answer'); L.post = true; await p.keyboard.press('Enter');
      await lostToast(); assert.strictEqual(mine("body = 'answer' and reply_to = " + A), '1');
      assert.strictEqual(await p.inputValue('textarea.sc-input'), 'answer', 'text back in the box');
      await p.click('.sc-msg[data-id="' + B + '"] .sc-bub'); await p.click('.sc-sheet [data-act=reply]');
      await p.waitForSelector('.sc-ctxbar:not([hidden])');
      await p.focus('textarea.sc-input'); await p.keyboard.press('Enter');
      await noBad(); assert.strictEqual(mine("body = 'answer' and reply_to = " + B), '1', 'reply to B saved: ' + sql("select string_agg(body || ':' || coalesce(reply_to::text, '-'), ', ' order by id) from public.messages where chat_id = '" + g + "'"));
    });
    await step('text replying to A, reply lost; the reply bar stays; plain «send» again: one message, still replying to A (CN1)', async () => {
      await p.click('.sc-msg[data-id="' + A + '"] .sc-bub'); await p.click('.sc-sheet [data-act=reply]'); await p.waitForSelector('.sc-ctxbar:not([hidden])');
      await p.fill('textarea.sc-input', 'kept reply'); L.post = true; await p.keyboard.press('Enter');
      await lostToast();
      const bar = () => p.evaluate(() => !!document.querySelector('.sc-ctxbar:not([hidden])'));
      assert.ok(await bar(), 'reply bar still there after the failure');
      await p.focus('textarea.sc-input'); await p.keyboard.press('Enter');
      await noBad();
      assert.strictEqual(mine("body = 'kept reply'"), '1', 'one message');
      assert.strictEqual(mine("body = 'kept reply' and reply_to = " + A), '1', 'with the reply');
      assert.strictEqual(await bar(), false, 'bar gone after «sent»');
    });
    await step('slow send of a reply: the bar goes at once, the next message is not a reply (CP1)', async () => {
      await p.click('.sc-msg[data-id="' + A + '"] .sc-bub'); await p.click('.sc-sheet [data-act=reply]'); await p.waitForSelector('.sc-ctxbar:not([hidden])');
      await p.fill('textarea.sc-input', 'slow reply'); L.slow = 1; await p.keyboard.press('Enter'); await p.waitForTimeout(500);
      assert.strictEqual(await p.evaluate(() => !!document.querySelector('.sc-ctxbar:not([hidden])')), false, 'reply bar still shown while sending');
      await p.fill('textarea.sc-input', 'plain next'); await p.keyboard.press('Enter');
      await noBad(); await p.waitForTimeout(3000);
      assert.strictEqual(mine("body = 'slow reply' and reply_to = " + A), '1', 'the slow one is the reply');
      assert.strictEqual(mine("body = 'plain next' and reply_to is null"), '1', 'the next one is not: ' + sql("select string_agg(body || ':' || coalesce(reply_to::text, '-'), ', ' order by id) from public.messages where chat_id = '" + g + "'"));
    });
    let one, two;
    await step('photo with caption «one», reply lost; caption changed to «two»: «two» is sent, with its own file', async () => {
      await p.setInputFiles('.sc-file-photo', { name: 'a.png', mimeType: 'image/png', buffer: PNG });
      await p.waitForSelector('[data-act=send-media]'); await p.fill('.sc-mpvbox input', 'one'); L.post = true; await p.click('[data-act=send-media]');
      await lostToast(); assert.strictEqual(mine("kind = 'photo' and body = 'one'"), '1');
      await p.fill('.sc-mpvbox input', 'two'); await p.click('[data-act=send-media]');
      await noBad(); assert.strictEqual(mine("kind = 'photo' and body = 'two'"), '1', '«two» saved');
      one = sql("select media_path from public.messages where chat_id = '" + g + "' and body = 'one'");
      two = sql("select media_path from public.messages where chat_id = '" + g + "' and body = 'two'");
      assert.ok(one && two && one !== two, 'two files: ' + one + ' / ' + two);
    });
    await step('deleting «one» and its file leaves the «two» photo whole', async () => {
      const id = sql("select id from public.messages where chat_id = '" + g + "' and body = 'one'");
      const t = await (await fetch(URL + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: PK, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: M.email, password: 'Rty-pass-12' }) })).json();
      const U = { apikey: PK, Authorization: 'Bearer ' + t.access_token, 'Content-Type': 'application/json' };
      assert.strictEqual((await fetch(URL + '/rest/v1/rpc/sc_delete_message', { method: 'POST', headers: U, body: JSON.stringify({ p_msg: Number(id) }) })).status, 204);
      await fetch(URL + '/storage/v1/object/chat', { method: 'DELETE', headers: U, body: JSON.stringify({ prefixes: [one] }) });
      assert.strictEqual(sql("select count(*) from storage.objects where bucket_id = 'chat' and name = '" + one + "'"), '0', '«one» file removed');
      assert.ok(two, 'no «two» message');
      assert.strictEqual((await fetch(URL + '/storage/v1/object/authenticated/chat/' + two, { headers: U })).status, 200, '«two» file still there');
    });
    await step('slow mode: text saved, reply lost, sent again: «sent», no «wait», the box stays empty', async () => {
      sql("update public.chats set slow_sec = 600 where id = '" + g + "'"); sql("delete from public.chat_sent where chat_id = '" + g + "'");
      await p.reload(); await p.waitForSelector('textarea.sc-input', { timeout: 10000 }); await p.waitForTimeout(800);
      await p.fill('textarea.sc-input', 'slow one'); L.post = true; await p.keyboard.press('Enter');
      await lostToast(); assert.strictEqual(mine("body = 'slow one'"), '1');
      await p.focus('textarea.sc-input'); await p.keyboard.press('Enter');
      await noBad(); assert.strictEqual(await p.inputValue('textarea.sc-input'), '', 'box empty: sent');
      assert.strictEqual(mine("body = 'slow one'"), '1');
      await p.waitForSelector('.sc-msg--out .sc-bub >> text=slow one', { timeout: 5000 });
    });
    assert.deepStrictEqual(errs, [], 'page errors');
  } catch (e) { failed++; console.log('  FAIL ' + (e && e.message || e)); }
  finally {
    await b.close();
    for (const u of [O, M]) await fetch(URL + '/auth/v1/admin/users/' + u.id, { method: 'DELETE', headers: H }).catch(() => {});
    sql("delete from public.chats where id = '" + g + "'");
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})();
