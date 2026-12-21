/* PaddleOCR-VL-1.6 explorer. All figures are the measured results on OmniDocBench v1.6 (1,651 pages). */
(function () {
  var M = [
    { gb: 1.92, overall: 96.38, sub: [96.83, 94.84, 97.45, 87.29], sec: 6.39, ph: 563, delta: '' },
    { gb: 1.53, overall: 96.34, sub: [96.75, 94.86, 97.42, 87.23], sec: 5.58, ph: 645, delta: '−20%' },
    { gb: 1.33, overall: 93.74, sub: [96.03, 91.54, 93.65, 86.97], sec: 5.34, ph: 674, delta: '−31%' }
  ];
  var $ = APP.$, NS = 'http://www.w3.org/2000/svg', scan = $('#pd-scan'), md = $('#pd-md'), reg = $('#pd-regions');
  var R = [
    { x: 16, y: 16, w: 150, h: 26, c: '#2563eb', lines: [[24, 24, 130, 10]], t: '# Document title' },
    { x: 16, y: 54, w: 268, h: 76, c: '#059669', lines: [[24, 64, 252], [24, 80, 244], [24, 96, 252], [24, 112, 160]], t: 'Paragraph text, read line by line.' },
    { x: 16, y: 142, w: 268, h: 92, c: '#d97706', lines: [], t: '| Item | Quantity |\n|------|----------|\n| Row 1 |          |\n| Row 2 |          |', table: true },
    { x: 16, y: 246, w: 268, h: 52, c: '#059669', lines: [[24, 256, 252], [24, 272, 230], [24, 288, 120]], t: 'More paragraph text.' },
    { x: 78, y: 312, w: 144, h: 44, c: '#9333ea', lines: [[96, 328, 108]], t: '$$ E = mc^2 $$' }
  ];
  function mk(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  var boxes = [], mdl = [], INK = '#b4b8bb';
  R.forEach(function (r) {
    var g = mk('g', {}, reg);
    r.lines.forEach(function (l) { mk('rect', { x: l[0], y: l[1], width: l[2], height: l[3] || 6, rx: 3, fill: INK }, g); });
    if (r.table) { for (var i = 0; i < 4; i++) mk('line', { x1: 24, x2: 276, y1: 154 + i * 22, y2: 154 + i * 22, stroke: INK, 'stroke-width': 1.5 }, g); [24, 120, 276].forEach(function (x) { mk('line', { x1: x, x2: x, y1: 154, y2: 220, stroke: INK, 'stroke-width': 1.5 }, g); }); }
    var b = mk('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 4, fill: r.c, 'fill-opacity': .12, stroke: r.c, 'stroke-width': 2, opacity: 0 }, g);
    b.style.transition = 'opacity .35s'; boxes.push(b);
    var s = document.createElement('span'); s.textContent = r.t; md.appendChild(s); mdl.push(s);
  });
  function showUpTo(y) { R.forEach(function (r, i) { var on = y >= r.y + r.h; boxes[i].setAttribute('opacity', on ? 1 : 0); mdl[i].classList.toggle('on', on); }); }

  function num(el, to, dec) {
    var from = parseFloat(el.textContent) || to, st = performance.now(), tok = (el._tok = (el._tok || 0) + 1);
    if (APP.reduced || from === to) { el.textContent = to.toFixed(dec); return; }
    (function step() {
      if (el._tok !== tok) return;
      var p = Math.max(0, Math.min(1, (performance.now() - st) / 650)), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (from + (to - from) * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    })();
    setTimeout(function () { if (el._tok === tok) el.textContent = to.toFixed(dec); }, 750);
  }
  var scanDur = 3800;
  function set(i) {
    var m = M[i];
    APP.$$('#pd-seg input').forEach(function (r) { r.checked = (+r.value === i); });
    num($('#pd-gb'), m.gb, 2); num($('#pd-overall'), m.overall, 2); num($('#pd-sec'), m.sec, 2);
    $('#pd-delta').textContent = m.delta; $('#pd-ph').textContent = m.ph;
    $('#pd-bar').style.width = (m.gb / 1.92 * 100) + '%';
    $('#pd-sub').textContent = 'At the selected precision: text ' + m.sub[0].toFixed(2) + ', tables ' + m.sub[1].toFixed(2) + ', formulas ' + m.sub[2].toFixed(2) + ', reading order ' + m.sub[3].toFixed(2) + '.';
    scanDur = m.sec * 600;
  }
  APP.$$('#pd-seg input').forEach(function (r) { r.addEventListener('change', function () { set(+r.value); }); });

  var t0 = performance.now();
  (function loop(now) {
    if (APP.live('paddleocr')) {
      var p = ((now - t0) % (scanDur + 1200)) / scanDur, y = Math.min(1, p) * 380;
      scan.setAttribute('y1', y); scan.setAttribute('y2', y); scan.setAttribute('opacity', p > 1 ? 0 : 1);
      showUpTo(p > 1 ? 999 : y);
    } else if (!APP.moving()) { scan.setAttribute('opacity', 0); showUpTo(999); }
    requestAnimationFrame(loop);
  })(t0);
  APP.onMotion(function () { if (APP.paused) { scan.setAttribute('opacity', 0); showUpTo(999); } });
  set(0); showUpTo(999);
})();
