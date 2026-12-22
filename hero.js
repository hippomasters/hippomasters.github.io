/* Hero: a small drawn specimen for each project, and the name set letter by letter. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  var draw = {
    audio: function (s) {
      var cls = ['fa', 'fb', 'fc'], spans = [[0, 26], [26, 54], [54, 80], [80, 108], [108, 132]], order = [0, 1, 2, 0, 1];
      el('line', { x1: 0, x2: 132, y1: 62.5, y2: 62.5, 'class': 'ln' }, s);
      spans.forEach(function (sp, k) {
        var lane = order[k], cy = 11 + lane * 20;
        for (var x = sp[0] + 1; x < sp[1] - 2; x += 4) {
          var h = 3 + rnd(x + lane * 9) * 15 + Math.abs(Math.sin(x * .3)) * 4;
          var r = el('rect', { x: x, y: cy - h / 2, width: 2.6, height: h, rx: 1.3, 'class': cls[lane] + ' wv' }, s);
          r.style.animationDelay = (-rnd(x) * 1.6).toFixed(2) + 's';
        }
      });
    },
    doc: function (s) {
      el('rect', { x: 34, y: 1, width: 64, height: 62, rx: 2, 'class': 'pg' }, s);
      el('rect', { x: 40, y: 7, width: 32, height: 4, rx: 1, 'class': 'ink' }, s);
      for (var i = 0; i < 4; i++) el('rect', { x: 40, y: 15 + i * 4, width: i === 3 ? 30 : 52, height: 1.8, rx: .9, 'class': 'mute' }, s);
      el('rect', { x: 40, y: 33, width: 52, height: 14, 'class': 'ln' }, s);
      el('path', { d: 'M40 37.5h52M40 42h52M62 33v14M77 33v14', 'class': 'ln' }, s);
      el('rect', { x: 52, y: 52, width: 28, height: 6, rx: 1, 'class': 'mute', opacity: .6 }, s);
      [['fa', 38, 5, 36, 8], ['fb', 38, 13, 56, 18], ['fc', 38, 31, 56, 18], ['fb', 50, 50, 32, 10]].forEach(function (r, k) {
        var e = el('rect', { x: r[1], y: r[2], width: r[3], height: r[4], rx: 1.5, 'class': r[0], 'fill-opacity': .14, stroke: 'currentColor', 'stroke-width': 1 }, s);
        e.style.stroke = 'var(--' + ['a', 'b', 'c', 'b'][k] + ')'; e.style.fill = 'var(--' + ['a', 'b', 'c', 'b'][k] + ')';
      });
      el('path', { d: 'M104 26h20M118 20l6 6-6 6', fill: 'none', 'class': 'ln', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s);
      el('path', { d: 'M5 26h20M19 20l6 6-6 6', fill: 'none', 'class': 'ln', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0 }, s);
    },
    air: function (s) {
      var v = [58, 70, 96, 140, 180, 150, 128, 100, 118, 160, 205, 232, 190, 170], cat = function (x) { return x <= 30 ? 'good' : x <= 60 ? 'sat' : x <= 90 ? 'mod' : x <= 120 ? 'poor' : x <= 250 ? 'vp' : 'sev'; };
      el('line', { x1: 0, x2: 132, y1: 62.5, y2: 62.5, 'class': 'ln' }, s);
      v.forEach(function (x, i) {
        var h = x / 250 * 56, fc = i >= 10;
        var r = el('rect', { x: 2 + i * 9.2, y: 62 - h, width: 6.4, height: h, rx: 1, opacity: fc ? .35 : 1, 'class': 'bar' }, s);
        r.style.fill = 'var(--c-' + cat(x) + ')'; r.style.animationDelay = (-rnd(i) * 2.8).toFixed(2) + 's';
        if (fc) el('line', { x1: 5.2 + i * 9.2, x2: 5.2 + i * 9.2, y1: 62 - h - 9, y2: 62 - h + 8, 'class': 'ln', 'stroke-width': 1.4 }, s);
      });
      el('line', { x1: 2 + 10 * 9.2 - 1.4, x2: 2 + 10 * 9.2 - 1.4, y1: 0, y2: 62, 'class': 'ln', 'stroke-dasharray': '2 2' }, s);
    },
    vinyl: function (s) {
      var g = el('g', { 'class': 'rec' }, s);
      el('circle', { cx: 52, cy: 32, r: 29, fill: '#141514' }, g);
      [26, 22, 18, 14].forEach(function (r) { el('circle', { cx: 52, cy: 32, r: r, fill: 'none', stroke: '#3a3d3a', 'stroke-width': .7 }, g); });
      el('path', { d: 'M52 32L72 12A29 29 0 0 1 81 32z', fill: '#fff', opacity: .07 }, g);
      el('circle', { cx: 52, cy: 32, r: 10, fill: '#d9a0a8' }, g);
      el('path', { d: 'M42 32a10 10 0 0 1 20 0z', fill: '#eadfc6' }, g);
      el('path', { d: 'M42.5 36a10 10 0 0 0 19 0z', fill: '#4b3860' }, g);
      el('circle', { cx: 52, cy: 32, r: 2, fill: '#141514' }, g);
      el('circle', { cx: 120, cy: 9, r: 5, 'class': 'ln', 'stroke-width': 1.6 }, s);
      el('path', { d: 'M120 9L96 42l-6 5', 'class': 'ln', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s);
      el('rect', { x: 86, y: 45, width: 8, height: 5, rx: 1.4, 'class': 'ink', transform: 'rotate(-30 90 47)' }, s);
    },
    keys: function (s) {
      var z = ['b', 'a', 'c', 'acc'];
      for (var r = 0; r < 4; r++) for (var c = 0; c < 11; c++) {
        var wasd = (r === 1 && c === 2) || (r === 2 && c >= 1 && c <= 3), zi = wasd ? 3 : c < 4 ? 2 : c < 8 ? 1 : 0;
        var e = el('rect', { x: 2 + c * 11.9, y: 4 + r * 14.5, width: 10, height: 12, rx: 2, 'class': 'kk' }, s);
        e.style.fill = 'var(--' + z[zi] + ')'; e.style.animationDelay = (-rnd(r * 11 + c) * 5).toFixed(2) + 's'; e.style.opacity = wasd ? 1 : .85;
      }
      el('rect', { x: 26, y: 62, width: 48, height: 2, rx: 1, 'class': 'mute', opacity: 0 }, s);
    }
  };
  document.querySelectorAll('.spec').forEach(function (s) { var f = draw[s.getAttribute('data-spec')]; if (f) f(s); });
  var h = document.getElementById('h-hero');
  if (h && !(window.D && D.reduced())) {
    var k = 0;
    h.querySelectorAll('.nm').forEach(function (w) {
      var t = w.textContent; w.textContent = '';
      t.split('').forEach(function (c) { var l = document.createElement('i'); l.className = 'ch'; l.setAttribute('aria-hidden', 'true'); l.textContent = c; l.style.setProperty('--d', (k++ * 45) + 'ms'); w.appendChild(l); });
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add('in'); }); });
  } else if (h) h.classList.add('in');
})();
