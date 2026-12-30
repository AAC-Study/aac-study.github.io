/* Черновики задач (рисунок, текст, ответ) на сервере: начал на телефоне — продолжил на компьютере.
   В браузере черновик тоже лежит (работает без интернета), сервер — только для переноса между устройствами.
   Таблица drafts: каждый видит и меняет только свои строки (RLS). В пробном режиме ничего не делает. */
(function () {
  'use strict';
  var MAX = 300000;          // больше ~300 КБ рисунок не отправляем (на сервер уйдут только текст и ответ)
  var timers = {}, pending = {}, told = false, toldTo = null;
  // часы сервера минус часы устройства: время черновика на сервере ставит сам сервер (CN6); узнаём из ответа на запись
  var off = Number((window.U && U.storage && U.storage.get('srv_off', 0)) || 0) || 0;
  function on() { return window.Store && Store.mode === 'supabase' && Store.sb && Store.auth.current(); }
  function send(key, keep) {
    var data = pending[key]; delete pending[key];
    if (!data || !on()) return Promise.resolve();
    var body = { user_id: Store.auth.current().id, key: String(key).slice(0, 200), data: data, updated_at: new Date(data.at || Date.now()).toISOString() };
    try { if (JSON.stringify(body).length > MAX) body.data = { strokes: [], text: data.text, mode: data.mode, answer: data.answer, at: data.at, big: true }; } catch (e) { return Promise.resolve(); }
    var t0 = Date.now();
    return Store.sb.api('POST', '/rest/v1/drafts?on_conflict=user_id,key&select=updated_at', body,
      { headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, keepalive: !!keep && JSON.stringify(body).length < 60000 }).then(function (r) {
        var srv = r && r[0] && Date.parse(r[0].updated_at);
        // старая база вернёт то, что прислали, — это не часы сервера
        if (srv && srv !== Date.parse(body.updated_at)) { off = srv - (t0 + Date.now()) / 2; if (window.U && U.storage) U.storage.set('srv_off', Math.round(off)); }
      }).catch(function (e) {
        // нет сети — останется в браузере; сервер отказал по лимиту (число, 15 МБ, общее место, запись за день) — сказать
        // один раз, а не молча перестать переносить (BX3)
        if (!told && /too_many_drafts|sc_err_store_full|sc_err_write_budget/.test(String((e && e.message) || '')) && window.U && window.t) { told = true; toldTo = body.user_id; U.toast(t('draft_sync_full')); }
      });
  }
  function flush() { Object.keys(pending).forEach(function (k) { clearTimeout(timers[k]); send(k, true); }); }
  window.DraftSync = {
    /* сохранить (не чаще раза в 1,5 секунды на один черновик) */
    push: function (key, data) {
      if (!on()) return;
      pending[key] = data;
      clearTimeout(timers[key]);
      timers[key] = setTimeout(function () { send(key); }, 1500);
    },
    /* черновик с сервера: {strokes, text, mode, answer, at} или null */
    pull: function (key) {
      if (!on()) return Promise.resolve(null);
      return Store.sb.api('GET', '/rest/v1/drafts?select=data,updated_at&key=eq.' + encodeURIComponent(key))
        .then(function (rows) {
          var r = rows && rows[0];
          if (!r || !r.data) return null;
          var d = r.data; d.at = d.at || Date.parse(r.updated_at) || 0;
          d.srv = Date.parse(r.updated_at) || 0;   // по часам сервера (старая база: часы того, кто записал)
          return d;
        }, function () { return null; });
    },
    flush: flush,
    /* время этого устройства → часы сервера */
    srvTime: function (t) { return t ? t + off : 0; },
    devTime: function (t) { return t ? t - off : 0; }
  };
  /* ушёл со страницы — отправляем то, что ещё ждёт */
  // userchange бывает и на очки/профиль того же человека — снова говорим только другому id
  document.addEventListener('userchange', function () { var u = window.Store && Store.auth.current(); if ((u ? u.id : null) !== toldTo) told = false; });
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);
})();
