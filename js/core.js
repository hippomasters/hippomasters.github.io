/* Shared state: motion pause, reduced motion, which section is in view. Only the section in view animates. */
(function () {
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var listeners = [], viewFns = {}, inView = {};
  var APP = window.APP = {
    reduced: mq.matches,
    paused: mq.matches,
    moving: function () { return !APP.paused; },
    live: function (id) { return !APP.paused && !!inView[id]; },
    onMotion: function (fn) { listeners.push(fn); },
    onView: function (id, fn) { (viewFns[id] = viewFns[id] || []).push(fn); },
    $: function (s, r) { return (r || document).querySelector(s); },
    $$: function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  };
  function apply() {
    document.documentElement.classList.toggle('paused', APP.paused);
    var b = document.getElementById('motion-btn');
    b.textContent = APP.paused ? 'Resume motion' : 'Pause motion';
    b.setAttribute('aria-pressed', String(APP.paused));
    listeners.forEach(function (f) { f(APP.paused); });
  }
  document.getElementById('motion-btn').addEventListener('click', function () { APP.paused = !APP.paused; apply(); });
  if (mq.addEventListener) mq.addEventListener('change', function (e) { APP.reduced = e.matches; APP.paused = e.matches; apply(); });
  document.addEventListener('DOMContentLoaded', apply);

  var secs = APP.$$('[data-sec]'), dots = APP.$$('#dots a'), dotBox = document.getElementById('dots');
  function setView(el, on) {
    var id = el.getAttribute('data-sec');
    inView[id] = on;
    el.classList.toggle('in-view', on);
    if (on) el.classList.add('in');
    (viewFns[id] || []).forEach(function (f) { f(on); });
    var cur = Object.keys(inView).filter(function (k) { return inView[k] && k !== 'top'; });
    var last = cur[cur.length - 1];
    dots.forEach(function (d) { d.classList.toggle('on', d.dataset.t === last); });
    dotBox.classList.toggle('on-paper', last === 'paddleocr');
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { setView(e.target, e.isIntersecting); }); }, { threshold: 0, rootMargin: '-15% 0px -15% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  } else secs.forEach(function (s) { setView(s, true); });
  // the hero is visible from the start
  window.addEventListener('load', function () { if (!inView.top && scrollY < 200) setView(APP.$('#top'), true); });
})();
