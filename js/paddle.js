/* PaddleOCR-VL-1.6: a document page read region by region (Markdown or JSON out), and the size, accuracy and speed of the three precisions.
   All model figures are the measured results on OmniDocBench v1.6 (1,651 pages). The page and its text are an illustrative sample. */
(function () {
  var M = [
    { gb: 1.92, overall: 96.38, sub: [96.83, 94.84, 97.45, 87.29], sec: 6.39, ph: 563, delta: '' },
    { gb: 1.53, overall: 96.34, sub: [96.75, 94.86, 97.42, 87.23], sec: 5.58, ph: 645, delta: '−20%' },
    { gb: 1.33, overall: 93.74, sub: [96.03, 91.54, 93.65, 86.97], sec: 5.34, ph: 674, delta: '−31%' }
  ];
  var $ = APP.$, NS = 'http://www.w3.org/2000/svg';
  function mk(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function tx(p, x, y, s, str, o) { var t = mk('text', { x: x, y: y, 'font-size': s }, p); t.textContent = str; for (var k in (o || {})) t.setAttribute(k, o[k]); return t; }

  /* ---------- the page ---------- */
  var page = $('#pd-page'), PW = 320, PH = 420;
  mk('rect', { x: 0, y: 0, width: PW, height: PH, fill: '#fbfbf8' }, page);
  var CL = { title: '#2563eb', text: '#059669', table: '#d97706', formula: '#9333ea', footer: '#64748b' };
  var R = [
    { k: 'title', x: 28, y: 28, w: 264, h: 34, md: '# Quarterly Inventory Report', bbox: [28, 28, 292, 62] },
    { k: 'text', x: 28, y: 76, w: 264, h: 68, md: 'Stock levels were reviewed across all bays at the end of the quarter. Fast-moving items were counted weekly and slow-moving items once. Differences against the system record are listed below.' },
    { k: 'table', x: 28, y: 158, w: 264, h: 92, md: '| Item | Quantity | Unit cost |\n|------|---------:|----------:|\n| Pallet wrap | 1,240 | 4.20 |\n| Cable ties | 860 | 1.15 |\n| Label rolls | 312 | 7.80 |' },
    { k: 'text', x: 28, y: 264, w: 264, h: 52, md: 'Total variance stayed below one percent. The weighted error used in the audit is given by the formula below.' },
    { k: 'formula', x: 70, y: 332, w: 180, h: 46, md: '$$ e = \\frac{\\sum_i w_i \\, |s_i - r_i|}{\\sum_i w_i} \\tag{1} $$' }
  ];
  var INK = '#1d2320', GREY = '#9aa3a0';
  var g = mk('g', {}, page);
  // title
  tx(g, 28, 48, 19, 'Quarterly Inventory Report', { 'font-weight': 700 });
  tx(g, 28, 60, 8.5, 'Warehouse 4, third quarter 2026', { fill: '#5c6662' });
  // paragraph 1, justified lines
  var FS = 10.4, mctx = document.createElement('canvas').getContext('2d'); mctx.font = FS + 'px Georgia, "Times New Roman", serif';
  function just(y, line, last) { // justified line: widen the word gaps, keep the letters natural
    var words = line.split(' '), widths = words.map(function (w) { return mctx.measureText(w).width; }), total = widths.reduce(function (a, b) { return a + b; }, 0);
    var gap = last ? mctx.measureText(' ').width : Math.max(2, (264 - total) / (words.length - 1)), x = 28;
    words.forEach(function (w, i) { tx(g, x, y, FS, w); x += widths[i] + gap; });
  }
  var P1 = ['Stock levels were reviewed across all bays at the end', 'of the quarter. Fast-moving items were counted weekly', 'and slow-moving items once. Differences against the', 'system record are listed below.'];
  P1.forEach(function (l, i) { just(88 + i * 15, l, i === 3); });
  // table
  var cols = [28, 148, 224, 292], rows = 5, ty = 158, rh = 18.4;
  mk('rect', { x: 28, y: ty, width: 264, height: rh, fill: '#eceee9' }, g);
  for (var r = 0; r <= rows; r++) mk('line', { x1: 28, x2: 292, y1: ty + r * rh, y2: ty + r * rh, stroke: r === 0 || r === 1 || r === rows ? '#3b4440' : '#c9cfcb', 'stroke-width': r === 1 ? 1.2 : .8 }, g);
  var TB = [['Item', 'Quantity', 'Unit cost'], ['Pallet wrap', '1,240', '4.20'], ['Cable ties', '860', '1.15'], ['Label rolls', '312', '7.80']];
  TB.forEach(function (row, i) { row.forEach(function (c, j) {
    var t = tx(g, j === 0 ? 34 : cols[j + 1] - 8, ty + 12.6 + i * rh, 9.2, c, { 'font-weight': i === 0 ? 700 : 400 });
    if (j > 0) t.setAttribute('text-anchor', 'end');
  }); });
  mk('line', { x1: 28, x2: 28, y1: ty, y2: ty + 4 * rh, stroke: '#c9cfcb', 'stroke-width': .8 }, g);
  tx(g, 28, ty + 4 * rh + 12, 7.6, 'Table 1. Counted stock by item', { fill: '#5c6662', 'font-style': 'italic' });
  // paragraph 2
  ['Total variance stayed below one percent. The weighted', 'error used in the audit is given by the formula below.'].forEach(function (l, i) { just(276 + i * 15, l, i === 1); });
  // formula
  tx(g, 82, 361, 14, 'e =', { 'font-style': 'italic' });
  tx(g, 150, 349, 11.5, 'Σ wᵢ · |sᵢ − rᵢ|', { 'text-anchor': 'middle' });
  mk('line', { x1: 108, x2: 192, y1: 355, y2: 355, stroke: INK, 'stroke-width': 1 }, g);
  tx(g, 150, 370, 11.5, 'Σ wᵢ', { 'text-anchor': 'middle' });
  tx(g, 280, 361, 10, '(1)', { 'text-anchor': 'end' });
  tx(g, 160, 404, 9, '3', { 'text-anchor': 'middle', fill: '#5c6662' });
  // scan look: paper grain and a soft shade along the left edge
  var defs = mk('defs', {}, page), fl = mk('filter', { id: 'pd-grain', x: 0, y: 0, width: '100%', height: '100%' }, defs);
  mk('feTurbulence', { type: 'fractalNoise', baseFrequency: '.9', numOctaves: 2, seed: 4 }, fl); mk('feColorMatrix', { values: '0 0 0 0 .1  0 0 0 0 .12  0 0 0 0 .1  0 0 0 .5 0' }, fl);
  mk('rect', { x: 0, y: 0, width: PW, height: PH, filter: 'url(#pd-grain)', opacity: .22, 'pointer-events': 'none' }, page);
  var lg = mk('linearGradient', { id: 'pd-shade', x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
  mk('stop', { offset: 0, 'stop-color': '#000', 'stop-opacity': .1 }, lg); mk('stop', { offset: 1, 'stop-color': '#000', 'stop-opacity': 0 }, lg);
  mk('rect', { x: 0, y: 0, width: 22, height: PH, fill: 'url(#pd-shade)', 'pointer-events': 'none' }, page);
  // boxes and tags
  var boxes = [], tags = [];
  R.forEach(function (r) {
    var c = CL[r.k], gg = mk('g', { opacity: 0 }, page);
    gg.style.transition = 'opacity .3s';
    mk('rect', { x: r.x - 3, y: r.y - 3, width: r.w + 6, height: r.h + 6, rx: 3, fill: c, 'fill-opacity': .1, stroke: c, 'stroke-width': 1.4 }, gg);
    var tw = r.k.length * 5.2 + 10;
    mk('rect', { x: r.x - 3, y: r.y - 14, width: tw, height: 11, rx: 2, fill: c }, gg);
    tx(gg, r.x + 2, r.y - 5.8, 7.6, r.k, { fill: '#fff', 'font-family': 'Schibsted, system-ui, sans-serif', 'font-weight': 700 });
    boxes.push(gg);
    if (!r.bbox) r.bbox = [r.x, r.y, r.x + r.w, r.y + r.h];
  });
  var scan = mk('rect', { x: 0, width: PW, height: 3, y: 0, fill: '#e11d48', opacity: .0 }, page);
  var scanGlow = mk('rect', { x: 0, width: PW, height: 22, y: 0, fill: '#e11d48', opacity: 0 }, page);

  /* ---------- the output ---------- */
  var md = $('#pd-md'), fmtNow = 'md', spans = [], onSt = [], meta = $('#pd-meta');
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function jsonOf(r, i) {
    var t = r.md.replace(/^# /, '').replace(/\n/g, '\\n').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    var label = { title: 'doc_title', text: 'text', table: 'table', formula: 'formula', footer: 'number' }[r.k];
    return '{ "label": "' + label + '",\n  "bbox": [' + r.bbox.join(', ') + '],\n  "content": "' + (t.length > 46 ? t.slice(0, 44) + '…' : t) + '" }' + (i < R.length - 1 ? ',' : '');
  }
  function html(r, i) {
    if (fmtNow === 'js') return esc(jsonOf(r, i)).replace(/"(\w+)":/g, '<b class="k">"$1"</b>:').replace(/: "([^"]*)"/g, ': <b class="s">"$1"</b>');
    var s = esc(r.md);
    if (r.k === 'title') return s.replace(/^# /, '<b class="k"># </b>');
    if (r.k === 'table') return s.replace(/\|/g, '<b class="k">|</b>');
    if (r.k === 'formula') return '<b class="n">' + s + '</b>';
    return s;
  }
  function paint() { R.forEach(function (r, i) { spans[i].innerHTML = html(r, i); spans[i].classList.toggle('on', !!onSt[i]); }); }
  R.forEach(function (r, i) { var s = document.createElement('span'); md.appendChild(s); spans.push(s); onSt.push(false); });
  paint();
  APP.$$('.tabs button[data-f]').forEach(function (b) { b.addEventListener('click', function () {
    fmtNow = b.getAttribute('data-f');
    APP.$$('.tabs button[data-f]').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
    if (window.SND) SND.play('detent'); paint();
  }); });
  var lastCount = 0, userRun = false;
  function showUpTo(y) {
    var n = 0;
    R.forEach(function (r, i) { var on = y >= r.y + r.h; boxes[i].setAttribute('opacity', on ? 1 : 0); if (onSt[i] !== on) { onSt[i] = on; spans[i].classList.toggle('on', on); } if (on) n++; });
    meta.textContent = n + ' of ' + R.length + ' regions read';
    if (n > lastCount && userRun && window.SND) SND.play('feed');
    lastCount = n;
  }

  /* ---------- precision explorer ---------- */
  var DOTS = $('#pd-dots'), LAB = ['Text', 'Tables', 'Formulas', 'Reading order'], DC = ['var(--t3)', 'var(--a)', 'var(--b)'], DN = ['16 bit', '8 bit', '4 bit'];
  var DX0 = 118, DX1 = 408, lo = 85, hi = 100;
  function dx(v) { return DX0 + (v - lo) / (hi - lo) * (DX1 - DX0); }
  function drawDots(sel) {
    DOTS.textContent = '';
    [0, 1, 2].forEach(function (k) { mk('circle', { cx: 130 + k * 92, cy: 14, r: 5, fill: DC[k] }, DOTS); tx(DOTS, 140 + k * 92, 18, 12, DN[k]); });
    for (var v = lo; v <= hi; v += 5) { mk('line', { x1: dx(v), x2: dx(v), y1: 34, y2: 214, stroke: 'var(--line)' }, DOTS); tx(DOTS, dx(v), 232, 11, String(v), { 'text-anchor': 'middle' }); }
    mk('line', { x1: DX0, x2: DX1, y1: 214, y2: 214, stroke: 'var(--line2)' }, DOTS);
    tx(DOTS, (DX0 + DX1) / 2, 246, 11, 'score out of 100, axis starts at 85', { 'text-anchor': 'middle' });
    LAB.forEach(function (l, i) {
      var y = 68 + i * 44; mk('line', { x1: DX0, x2: DX1, y1: y, y2: y, stroke: 'var(--line)', 'stroke-dasharray': '2 4' }, DOTS);
      tx(DOTS, 4, y + 4, 13, l, { 'class': 'rl' });
      for (var k = 0; k < 3; k++) {
        var v2 = M[k].sub[i], on = k === sel;
        mk('circle', { cx: dx(v2), cy: y, r: on ? 8 : 5, fill: DC[k], stroke: on ? 'var(--t1)' : 'none', 'stroke-width': 2, opacity: on ? 1 : .55 }, DOTS);
      }
      var sv = M[sel].sub[i]; tx(DOTS, dx(sv), y - 14, 11, sv.toFixed(2), { 'text-anchor': 'middle', 'class': 'vv' });
    });
  }
  function ticks() {
    var ax = $('.size-ax'); ax.textContent = ''; ax.style.cssText = 'position:relative;height:18px';
    [[0, '0'], [.5, '0.5'], [1, '1.0'], [1.5, '1.5'], [1.92, '1.92 GB']].forEach(function (t, i, a) {
      var s = document.createElement('span'); s.textContent = t[1]; s.style.cssText = 'position:absolute;top:0;left:' + (t[0] / 1.92 * 100) + '%;transform:translateX(' + (i === 0 ? '0' : i === a.length - 1 ? '-100%' : '-50%') + ')'; ax.appendChild(s);
    });
  }
  function num(el, to, dec) {
    var from = parseFloat(el.textContent) || to, st = performance.now(), tok = (el._tok = (el._tok || 0) + 1);
    if (APP.reduced || from === to) { el.textContent = to.toFixed(dec); return; }
    (function step() {
      if (el._tok !== tok) return;
      var p = Math.max(0, Math.min(1, (performance.now() - st) / 600)), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (from + (to - from) * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    })();
    setTimeout(function () { if (el._tok === tok) el.textContent = to.toFixed(dec); }, 700);
  }
  var scanDur = 3800, cur = 0, first = true;
  function set(i, fromUser) {
    var m = M[i]; cur = i;
    APP.$$('#pd-seg input').forEach(function (r) { r.checked = (+r.value === i); });
    num($('#pd-gb'), m.gb, 2); num($('#pd-overall'), m.overall, 2); num($('#pd-sec'), m.sec, 2);
    $('#pd-delta').textContent = m.delta; $('#pd-ph').textContent = m.ph;
    $('#pd-bar').style.width = (m.gb / 1.92 * 100) + '%';
    $('#pd-sub').textContent = 'Score by part at ' + DN[i] + '. The axis is cropped to 85 to 100.';
    scanDur = m.sec * 600; drawDots(i);
    if (fromUser && window.SND) SND.play('detent');
  }
  APP.$$('#pd-seg input').forEach(function (r) { r.addEventListener('change', function () { set(+r.value, true); }); });
  ticks();

  /* ---------- the scan ---------- */
  var t0 = performance.now(), runStart = t0;
  var againBtn = $('#pd-again');
  function again() { runStart = performance.now(); userRun = true; lastCount = 0; againBtn.textContent = 'Reading the page'; againBtn.classList.add('busy'); if (window.SND) SND.play('sweep'); }
  $('#pd-again').addEventListener('click', function () { again(); });
  (function loop(now) {
    var live = APP.live('paddleocr') || (userRun && now - runStart < scanDur + 200);
    if (live) {
      var p = ((now - runStart) % (scanDur + 1400)) / scanDur, y = Math.min(1, p) * PH;
      scan.setAttribute('y', y); scanGlow.setAttribute('y', Math.max(0, y - 22));
      scan.setAttribute('opacity', p > 1 ? 0 : .9); scanGlow.setAttribute('opacity', p > 1 ? 0 : .14);
      showUpTo(p > 1 ? 9999 : y);
      if (userRun && now - runStart > scanDur + 400) { userRun = false; againBtn.textContent = 'Read the page again'; againBtn.classList.remove('busy'); }
    } else if (!APP.moving()) { scan.setAttribute('opacity', 0); scanGlow.setAttribute('opacity', 0); showUpTo(9999); }
    requestAnimationFrame(loop);
  })(t0);
  APP.onMotion(function () { if (APP.paused) { scan.setAttribute('opacity', 0); scanGlow.setAttribute('opacity', 0); showUpTo(9999); } });
  set(0); showUpTo(9999);
})();
