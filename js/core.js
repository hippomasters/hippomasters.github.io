/* Shared state: motion pause, reduced motion, reveal-on-scroll. */
(function () {
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var listeners = [];
  var APP = window.APP = {
    reduced: mq.matches,
    paused: mq.matches,
    moving: function () { return !APP.paused; },
    onMotion: function (fn) { listeners.push(fn); },
    $: function (s, r) { return (r || document).querySelector(s); },
    $$: function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); },
    lerp: function (a, b, t) { return a + (b - a) * t; }
  };
  function apply() {
    document.documentElement.classList.toggle('paused', APP.paused);
    var b = document.getElementById('motion-btn');
    b.textContent = APP.paused ? 'Resume motion' : 'Pause motion';
    b.setAttribute('aria-pressed', String(APP.paused));
    listeners.forEach(function (f) { f(APP.paused); });
  }
  document.getElementById('motion-btn').addEventListener('click', function () {
    APP.paused = !APP.paused; apply();
  });
  mq.addEventListener && mq.addEventListener('change', function (e) { APP.reduced = e.matches; APP.paused = e.matches; apply(); });
  window.addEventListener('DOMContentLoaded', apply);
  document.addEventListener('DOMContentLoaded', function () { apply(); });

  // reveal sections once
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 }) : null;
  APP.reveal = function (el) { if (io) io.observe(el); else el.classList.add('in'); };
  document.addEventListener('DOMContentLoaded', function () {
    APP.$$('.pd,.aq,.vb,.ok,.aq-stats,.more li,.sec-head').forEach(function (el) {
      if (!el.classList.contains('aq-stats')) el.classList.add('reveal'); APP.reveal(el);
    });
  });
})();
