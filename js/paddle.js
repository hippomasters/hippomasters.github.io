/* PaddleOCR-VL-1.6 explorer. All figures are the measured results on OmniDocBench v1.6 (1,651 pages). */
(function () {
  var M = [
    { id: 'BF16', bits: 16, levels: 0, gb: 1.92, overall: 96.38, sub: [96.83, 94.84, 97.45, 87.29], sec: 6.39, x: '1.00×', ph: 563, delta: '', lv: 'Each weight is stored in 16 bits.' },
    { id: 'W8A16', bits: 8, levels: 256, gb: 1.53, overall: 96.34, sub: [96.75, 94.86, 97.42, 87.23], sec: 5.58, x: '1.11×', ph: 645, delta: '−20%', lv: 'Each weight is stored in 8 bits: 256 levels, with the same accuracy.' },
    { id: 'W4A16', bits: 4, levels: 16, gb: 1.33, overall: 93.74, sub: [96.03, 91.54, 93.65, 86.97], sec: 5.34, x: '1.16×', ph: 674, delta: '−31%', lv: 'Each weight is stored in 4 bits: 16 levels, in groups of 128 weights.' }
  ];
  var NAMES = ['Text', 'Tables', 'Formulas', 'Reading order'];
  var $ = APP.$, cur = 0, NS = 'http://www.w3.org/2000/svg';
  var dots = $('#pd-dots'), MIN = 86, MAX = 98;
  NAMES.forEach(function (n, r) {
    var li = document.createElement('li'), s = document.createElement('span'), rail = document.createElement('div'), b = document.createElement('b');
    s.textContent = n; rail.className = 'rail2'; li.append(s, rail, b);
    M.forEach(function (m, i) {
      var d = document.createElement('i'); d.dataset.i = i; d.style.left = ((m.sub[r] - MIN) / (MAX - MIN) * 100) + '%'; d.title = m.id + ' ' + m.sub[r].toFixed(2); rail.appendChild(d);
    });
    dots.appendChild(li);
  });

  // page scene: regions + markdown lines
  var svg = $('#pd-page'), reg = $('#pd-regions'), scan = $('#pd-scan'), md = $('#pd-md');
  var R = [
    { x: 16, y: 16, w: 150, h: 26, c: '#2563eb', lines: [[24, 24, 130]], t: '# Document title' },
    { x: 16, y: 54, w: 268, h: 76, c: '#059669', lines: [[24, 64, 252], [24, 80, 244], [24, 96, 252], [24, 112, 160]], t: 'Paragraph text, read line by line.' },
    { x: 16, y: 142, w: 268, h: 92, c: '#d97706', lines: [], t: '| Item | Amount |\n|------|--------|\n| …    | …      |', table: true },
    { x: 16, y: 246, w: 268, h: 52, c: '#059669', lines: [[24, 256, 252], [24, 272, 230], [24, 288, 120]], t: 'More paragraph text.' },
    { x: 78, y: 312, w: 144, h: 44, c: '#9333ea', lines: [[96, 328, 108]], t: '$$ E = mc^2 $$' }
  ];
  function mk(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  var boxes = [], mdl = [];
  R.forEach(function (r) {
    var g = mk('g', {}, reg);
    r.lines.forEach(function (l) { mk('rect', { x: l[0], y: l[1], width: l[2], height: 6, rx: 3, fill: '#c9cdd0' }, g); });
    if (r.table) { for (var i = 0; i < 4; i++) mk('line', { x1: 24, x2: 276, y1: 154 + i * 22, y2: 154 + i * 22, stroke: '#c9cdd0', 'stroke-width': 1.5 }, g); [24, 120, 276].forEach(function (x) { mk('line', { x1: x, x2: x, y1: 154, y2: 220, stroke: '#c9cdd0', 'stroke-width': 1.5 }, g); }); }
    var b = mk('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 4, fill: r.c, 'fill-opacity': .1, stroke: r.c, 'stroke-width': 2, opacity: 0 }, g);
    b.style.transition = 'opacity .35s'; boxes.push(b);
    var s = document.createElement('span'); s.textContent = r.t; md.appendChild(s); mdl.push(s);
  });
  function showUpTo(y) { R.forEach(function (r, i) { var on = y >= r.y + r.h; boxes[i].setAttribute('opacity', on ? 1 : 0); mdl[i].classList.toggle('on', on); }); }

  var fcv = $('#pd-field'), fctx = fcv.getContext('2d');
  function drawField() {
    var dpr = Math.min(2, window.devicePixelRatio || 1), r = fcv.getBoundingClientRect();
    if (!r.width) return;
    fcv.width = r.width * dpr; fcv.height = r.height * dpr; fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var W = r.width, H = r.height, L = M[cur].levels;
    fctx.clearRect(0, 0, W, H);
    function f(x) { return .5 + .32 * Math.sin(x * 7.5 + 1) + .14 * Math.sin(x * 19 + 2); }
    function path(q) {
      fctx.beginPath();
      for (var px = 0; px <= W; px++) {
        var v = f(px / W); if (q && L) v = Math.round(v * (L - 1)) / (L - 1);
        var y = H - 8 - v * (H - 16); px ? fctx.lineTo(px, y) : fctx.moveTo(px, y);
      }
    }
    fctx.lineWidth = 1.5; fctx.strokeStyle = 'rgba(21,25,29,.3)'; path(false); fctx.stroke();
    fctx.strokeStyle = '#9a4a00'; fctx.lineWidth = 2.2; path(true); fctx.stroke();
  }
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
    cur = i; var m = M[i];
    APP.$$('#pd-seg input').forEach(function (r) { r.checked = (+r.value === i); });
    num($('#pd-gb'), m.gb, 2); num($('#pd-overall'), m.overall, 2); num($('#pd-sec'), m.sec, 2);
    $('#pd-delta').textContent = m.delta; $('#pd-x').textContent = m.x; $('#pd-ph').textContent = m.ph;
    $('#pd-bar').style.width = (m.gb / 1.92 * 100) + '%';
    $('#pd-levels').textContent = m.lv;
    APP.$$('li', dots).forEach(function (li, r) {
      APP.$$('i', li).forEach(function (d, k) { d.classList.toggle('on', k === i); });
      li.querySelector('b').textContent = m.sub[r].toFixed(2);
    });
    scanDur = m.sec * 600;
    drawField();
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
  window.addEventListener('resize', drawField);
  window.addEventListener('load', drawField);
  set(0); showUpTo(999);
})();
