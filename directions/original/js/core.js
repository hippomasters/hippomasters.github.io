/* Shared state: theme, motion pause, reduced motion, which project and which story step are in view. Only the section in view animates. */
(function () {
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var listeners = [], themeFns = [], viewFns = {}, inView = {}, stepFns = [];
  var root = document.documentElement;
  var APP = window.APP = {
    reduced: mq.matches,
    paused: mq.matches,
    moving: function () { return !APP.paused; },
    live: function (id) { return !APP.paused && !!inView[id]; },
    onMotion: function (fn) { listeners.push(fn); },
    onTheme: function (fn) { themeFns.push(fn); },
    onView: function (id, fn) { (viewFns[id] = viewFns[id] || []).push(fn); },
    onStep: function (cls, fn) { stepFns.push([cls, fn]); },
    theme: function () { return root.getAttribute('data-theme') || 'light'; },
    $: function (s, r) { return (r || document).querySelector(s); },
    $$: function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  };

  /* motion */
  function apply() {
    root.classList.toggle('paused', APP.paused);
    var b = document.getElementById('motion-btn');
    b.classList.toggle('is-paused', APP.paused); b.setAttribute('aria-label', APP.paused ? 'Resume motion' : 'Pause motion'); b.title = b.getAttribute('aria-label');
    b.setAttribute('aria-pressed', String(APP.paused));
    listeners.forEach(function (f) { f(APP.paused); });
  }
  document.getElementById('motion-btn').addEventListener('click', function () { APP.paused = !APP.paused; apply(); });
  if (mq.addEventListener) mq.addEventListener('change', function (e) { APP.reduced = e.matches; APP.paused = e.matches; apply(); });
  document.addEventListener('DOMContentLoaded', apply);

  /* theme: follows the system until the visitor picks one */
  var tb = document.getElementById('theme-btn');
  function setTheme(t, save) {
    root.setAttribute('data-theme', t);
    tb.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'); tb.title = tb.getAttribute('aria-label');
    var m = document.querySelector('meta[name=theme-color]:not([media])');
    if (save) { try { localStorage.setItem('theme', t); } catch (e) {} }
    themeFns.forEach(function (f) { f(t); });
  }
  tb.addEventListener('click', function () { setTheme(APP.theme() === 'dark' ? 'light' : 'dark', true); });
  setTheme(APP.theme(), false);
  var dmq = window.matchMedia('(prefers-color-scheme: dark)');
  if (dmq.addEventListener) dmq.addEventListener('change', function (e) { var s = null; try { s = localStorage.getItem('theme'); } catch (x) {} if (!s) setTheme(e.matches ? 'dark' : 'light', false); });

  /* which project is in view */
  var secs = APP.$$('[data-sec]'), navA = APP.$$('#top-nav a');
  function setView(el, on) {
    var id = el.getAttribute('data-sec');
    inView[id] = on;
    el.classList.toggle('in-view', on);
    if (on) el.classList.add('in');
    (viewFns[id] || []).forEach(function (f) { f(on); });
    var cur = Object.keys(inView).filter(function (k) { return inView[k] && k !== 'top'; });
    var last = cur[cur.length - 1];
    navA.forEach(function (a) { if (a.dataset.t === last) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { setView(e.target, e.isIntersecting); }); }, { threshold: 0, rootMargin: '-10% 0px -10% 0px' });
    secs.forEach(function (s) { io.observe(s); });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        e.target.classList.toggle('cur', e.isIntersecting);
        if (e.isIntersecting) stepFns.forEach(function (p) { if (e.target.classList.contains(p[0])) p[1](e.target); });
      });
    }, { threshold: 0, rootMargin: '-45% 0px -45% 0px' });
    APP.$$('.step').forEach(function (s) { so.observe(s); });
  } else { secs.forEach(function (s) { setView(s, true); }); APP.$$('.step').forEach(function (s) { s.classList.add('cur'); }); }
  window.addEventListener('load', function () { if (!inView.top && scrollY < 200) setView(APP.$('#top'), true); });
})();
