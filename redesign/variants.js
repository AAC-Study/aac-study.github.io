/* Preview only: switch between design variants A/B/C and the current look; demo student signs in by himself. */
(function () {
  'use strict';
  var root = document.documentElement;
  var NAMES = [['a', 'A'], ['b', 'B'], ['c', 'C'], ['', 'Сейчас']];
  function get() { try { var v = localStorage.getItem('rd_variant'); return v == null ? 'a' : v; } catch (e) { return 'a'; } }
  function set(v) {
    if (v) root.setAttribute('data-variant', v); else root.removeAttribute('data-variant');
    try { localStorage.setItem('rd_variant', v); } catch (e) {}
    var bs = document.querySelectorAll('.rd-pick button');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-v') === v ? 'true' : 'false');
  }
  // the preview lives in redesign/, site files are one folder up
  if (window.App && App.loadScript) { var ls = App.loadScript; App.loadScript = function (src) { return ls(/^(https?:|\/|\.\.)/.test(src) ? src : '../' + src); }; }
  if (window.Admin) Admin.autoAnnounce = function () {}; // demo student is admin: no lesson broadcast toasts
  root.setAttribute('data-theme', 'light'); try { localStorage.setItem('theme', '"light"'); } catch (e) {} // one light theme for now
  set(get());
  var bar = document.createElement('div'); bar.className = 'rd-pick'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Вариант дизайна');
  NAMES.forEach(function (n) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = n[1]; b.setAttribute('data-v', n[0]);
    b.addEventListener('click', function () { set(n[0]); });
    bar.appendChild(b);
  });
  document.body.appendChild(bar); set(get());
  // demo student, so the preview opens straight on the main page
  var tries = 0;
  (function demo() {
    if (!window.Store || !Store.auth) { if (tries++ < 50) setTimeout(demo, 100); return; }
    var me = Store.auth.current();
    if (me) return;
    try { if (!localStorage.getItem('lang')) localStorage.setItem('lang', '"ru"'); } catch (e) {}
    Store.auth.signUp({ email: 'student@example.com', password: 'demo123', name: 'Студент', invite: 'AAC2026' })
      .catch(function () {})
      .then(function () { return Store.auth.signIn({ email: 'student@example.com', password: 'demo123', remember: true }); })
      .then(function () { location.reload(); }, function () {});
  })();
})();
