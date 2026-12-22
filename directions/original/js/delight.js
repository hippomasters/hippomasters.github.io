/* Small moments of delight: the name assembles letter by letter, proof numbers count up, a progress line follows the scroll. */
(function () {
  var reduced = APP.reduced;
  // 1. name letters
  APP.$$('.hero h1 span').forEach(function (s, row) {
    var t = s.textContent; s.textContent = ''; s.setAttribute('aria-label', t);
    t.split('').forEach(function (c, i) {
      var l = document.createElement('i'); l.className = 'ch'; l.setAttribute('aria-hidden', 'true'); l.textContent = c;
      l.style.setProperty('--d', (row * 6 + i) * 55 + 'ms'); s.appendChild(l);
    });
  });
  // 2. count-up on the proof screens
  APP.$$('.big-figs dd').forEach(function (dd) {
    var m = dd.textContent.match(/^([^\d]*)(\d[\d,]*\.?\d*)(.*)$/); if (!m) return;
    dd._parts = { pre: m[1], num: parseFloat(m[2].replace(/,/g, '')), raw: m[2], suf: m[3], dec: (m[2].split('.')[1] || '').length, comma: m[2].indexOf(',') > -1 };
  });
  function fmt(p, v) { var s = v.toFixed(p.dec); if (p.comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.pre + s + p.suf; }
  function count(step) {
    APP.$$('.big-figs dd', step).forEach(function (dd, k) {
      var p = dd._parts; if (!p || dd._done) return; dd._done = true;
      if (reduced || APP.paused) return;
      var st = performance.now() + k * 160, dur = 900;
      (function tick() { var n = performance.now(); if (n < st) { dd.textContent = fmt(p, 0); return requestAnimationFrame(tick); }
        var q = Math.min(1, (n - st) / dur), e = 1 - Math.pow(1 - q, 3); dd.textContent = fmt(p, p.num * e); if (q < 1) requestAnimationFrame(tick); else dd.textContent = p.pre + p.raw + p.suf; })();
    });
  }
  APP.onStep('s-proof', count);
  // 3. progress line
  var bar = document.createElement('div'); bar.id = 'progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  function upd() { var h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; }
  addEventListener('scroll', upd, { passive: true }); upd();
})();
