/* js/sync.js без браузера: отказ сервера по лимиту черновиков показывается один раз на человека (BX3), сеть — молча.
   Run: node test/sync.test.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'sync.js'), 'utf8');
const toasts = [], timers = [];
let answer = null;
const win = {
  Store: { mode: 'supabase', auth: { current: () => ({ id: 'u1' }) }, sb: { api: () => Promise.reject(answer) } },
  U: { toast: (x) => toasts.push(x) }, t: (k) => k,
  addEventListener() {},
};
const docEv = {};
const ctx = { window: win, document: { addEventListener(n, f) { docEv[n] = f; } }, setTimeout: (f) => timers.push(f), clearTimeout() {}, JSON, Date, String, Object, Promise };
ctx.U = win.U; ctx.t = win.t; ctx.Store = win.Store;
vm.runInNewContext(src, ctx);
const tick = () => new Promise((r) => setImmediate(r));
(async () => {
  answer = Object.assign(new Error('Failed to fetch'), { status: 0 });
  win.DraftSync.push('a', { text: 'x' }); timers.splice(0).forEach((f) => f()); await tick();
  assert.deepStrictEqual(toasts, [], 'no network: silent');
  answer = Object.assign(new Error('too_many_drafts'), { status: 400 });
  for (const k of ['b', 'c', 'd']) { win.DraftSync.push(k, { text: 'x' }); timers.splice(0).forEach((f) => f()); await tick(); }
  assert.deepStrictEqual(toasts, ['draft_sync_full'], 'limit: told once');
  // очки/профиль того же человека (тоже userchange) — не повторяем (круг 39)
  docEv.userchange(); win.DraftSync.push('s', { text: 'x' }); timers.splice(0).forEach((f) => f()); await tick();
  assert.deepStrictEqual(toasts, ['draft_sync_full'], 'same user: still once');
  // другой человек вошёл — ему тоже скажут; и на 15 МБ / общее место / запись за день (BX3, круг 38)
  let n = 0;
  for (const code of ['sc_err_store_full', 'sc_err_write_budget']) {
    const id = 'u' + (2 + n++); win.Store.auth.current = () => ({ id }); docEv.userchange();
    answer = Object.assign(new Error(code), { status: 400 });
    win.DraftSync.push('e', { text: 'x' }); timers.splice(0).forEach((f) => f()); await tick();
  }
  assert.deepStrictEqual(toasts, ['draft_sync_full', 'draft_sync_full', 'draft_sync_full'], 'other limits too, again after a user change');
  console.log('1 passed, 0 failed');
})().catch((e) => { console.log('FAIL ' + e.message + '\n0 passed, 1 failed'); process.exit(1); });
