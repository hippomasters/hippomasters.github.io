/* Direction A: editorial plates. */
(function () {
  var $ = function (s) { return document.querySelector(s); }, NS = 'http://www.w3.org/2000/svg', A = D.AQ, T = A.T, DUR = A.DUR, paused = D.reduced();
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  var mt = $('#mt'); mt.addEventListener('click', function () { paused = !paused; mt.setAttribute('aria-pressed', String(paused)); mt.setAttribute('aria-label', paused ? 'Resume motion' : 'Pause motion'); mt.title = mt.getAttribute('aria-label'); });
  if (paused) { mt.setAttribute('aria-pressed', 'true'); mt.setAttribute('aria-label', 'Resume motion'); }

  /* lanes */
  var svg = $('#svg'), LANE = [24, 72, 120], bars = [], N = 150, BW = 960 / N, hl = el('g', {}, svg), g = el('g', {}, svg);
  [0, 1, 2].forEach(function (l) { el('line', { x1: 0, x2: 960, y1: LANE[l] + 24, y2: LANE[l] + 24, stroke: '#0e0e0e', 'stroke-width': .5, opacity: .25 }, g); var t = el('text', { x: 4, y: LANE[l] - 8, 'font-size': 11, 'font-family': 'JBMono', fill: '#5b5b57' }, g); t.textContent = A.SP[l]; });
  for (var i = 0; i < N; i++) {
    var t = (i + .5) / N * DUR, k = -1; for (var j = 0; j < T.length; j++) if (t >= T[j][0] && t <= T[j][1]) k = j; if (k < 0) continue;
    var env = .35 + .65 * Math.abs(Math.sin(i * .21) * .6 + Math.sin(i * .07 + 1) * .4), h = Math.max(4, (D.rnd(i) * .7 + .25) * env * 38), sp = T[k][2];
    var r = el('rect', { x: i * BW + 1, y: LANE[sp] + 12 - h / 2 + 8, width: BW - 3, height: h, fill: '#0e0e0e' }, g); r.dataset.i = i; bars.push(r);
  }
  var hlr = T.map(function (x) { var r = el('rect', { x: x[0] / DUR * 960, width: (x[1] - x[0]) / DUR * 960, y: LANE[x[2]] - 6, height: 44, fill: '#ff3b1f', opacity: 0 }, hl); r.style.transition = 'opacity .3s'; return r; });
  var ph = el('line', { y1: 0, y2: 150, stroke: '#ff3b1f', 'stroke-width': 2 }, svg);
  var pos = 0, playing = false, last = performance.now();
  function render() { var x = pos / DUR * 960; ph.setAttribute('x1', x); ph.setAttribute('x2', x); $('#clock').textContent = D.fmt(pos) + ' / ' + D.fmt(DUR); bars.forEach(function (b) { b.setAttribute('opacity', ((+b.dataset.i + .5) / N * DUR <= pos) ? 1 : .35); }); }
  function seek(s) { pos = Math.max(0, Math.min(DUR, s)); render(); }
  svg.addEventListener('click', function (e) { var r = svg.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * DUR); });
  var pb = $('#play'); function setPlay(p) { playing = p; pb.textContent = p ? 'Pause' : 'Play'; pb.setAttribute('aria-pressed', String(p)); last = performance.now(); }
  pb.addEventListener('click', function () { if (pos >= DUR) pos = 0; setPlay(!playing); });
  (function loop(now) { if (playing && !paused) { pos += (now - last) / 1000 * 40; if (pos >= DUR) { pos = DUR; setPlay(false); } render(); } last = now; requestAnimationFrame(loop); })(performance.now());
  render();

  /* questions, passages, answer */
  var qs = $('#qs'), tb = $('#hits tbody'), pull = $('#pull'), note = $('#note'), timers = [];
  function lit(ids, strong) { hlr.forEach(function (r, k) { r.setAttribute('opacity', ids.indexOf(k) > -1 ? (k === strong ? .5 : .18) : 0); }); }
  function rows(hits, cite) {
    tb.textContent = '';
    hits.forEach(function (k, n) {
      var tr = document.createElement('tr'), a = document.createElement('td'), b = document.createElement('td'), c = document.createElement('td');
      a.textContent = n + 1; b.textContent = A.SP[T[k][2]] + ' · ' + D.fmt(T[k][0]); c.textContent = T[k][3];
      tr.append(a, b, c); tr.dataset.k = k; tr.className = ''; tb.appendChild(tr);
    });
  }
  function ask(n) {
    timers.forEach(clearTimeout); timers = []; var d = A.Q[n], gap = D.reduced() ? 0 : 650;
    [].forEach.call(qs.querySelectorAll('button'), function (b, k) { b.setAttribute('aria-pressed', String(k === n)); });
    pull.textContent = ''; pull.className = 'pull muted'; note.textContent = ''; tb.textContent = ''; lit([]);
    function at(ms, f) { if (!ms) f(); else timers.push(setTimeout(f, ms)); }
    at(gap, function () { rows(d.hits, d.cite); lit(d.hits); });
    at(gap * 2, function () { [].forEach.call(tb.querySelectorAll('tr'), function (tr) { tr.className = (+tr.dataset.k === d.cite) ? 'cite' : (d.cite > -1 ? 'dim' : ''); }); lit(d.hits, d.cite); });
    at(gap * 3, function () { pull.className = 'pull'; pull.textContent = d.a; });
    at(gap * 4, function () {
      note.textContent = '';
      if (d.cite > -1) { var tt = T[d.cite], b = document.createElement('button'); b.type = 'button'; b.textContent = A.SP[tt[2]] + ', ' + D.fmt(tt[0]); b.addEventListener('click', function () { seek(tt[0]); setPlay(true); });
        var s = document.createElement('span'); s.textContent = 'Source, 1 citation:'; note.append(s, b); lit([d.cite], d.cite); }
      else { var s2 = document.createElement('span'); s2.textContent = 'No passage supports an answer, so none is cited.'; note.append(s2); lit([]); }
    });
  }
  A.Q.forEach(function (d, k) { var li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = d.q; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { ask(k); }); li.appendChild(b); qs.appendChild(li); });
  window.__ask = ask; ask(0);

  /* document plate */
  var P = D.PD, reg = $('#regs'), scan = $('#scan'), md = $('#md'), boxes = [], mdl = [], INK = '#0e0e0e';
  P.R.forEach(function (r) {
    var gg = el('g', {}, reg);
    (r.lines || []).forEach(function (l) { el('rect', { x: l[0], y: l[1], width: l[2], height: l[3] || 5, fill: INK, opacity: .75 }, gg); });
    if (r.table) { for (var q = 0; q < 4; q++) el('line', { x1: 24, x2: 276, y1: 154 + q * 22, y2: 154 + q * 22, stroke: INK, 'stroke-width': 1 }, gg); [24, 120, 276].forEach(function (x) { el('line', { x1: x, x2: x, y1: 154, y2: 220, stroke: INK, 'stroke-width': 1 }, gg); }); }
    var b = el('rect', { x: r.x, y: r.y, width: r.w, height: r.h, fill: 'none', stroke: '#ff3b1f', 'stroke-width': 1.5, opacity: 0 }, gg); b.style.transition = 'opacity .3s'; boxes.push(b);
    var lb = el('text', { x: r.x + 4, y: r.y - 3, 'font-size': 8, 'font-family': 'JBMono', fill: '#ff3b1f', opacity: 0 }, gg); lb.textContent = r.type; boxes.push(lb);
    var s = document.createElement('span'); s.textContent = r.md; md.appendChild(s); mdl.push(s);
  });
  function upto(y) { P.R.forEach(function (r, i) { var on = y >= r.y + r.h; boxes[i * 2].setAttribute('opacity', on ? 1 : 0); boxes[i * 2 + 1].setAttribute('opacity', on ? 1 : 0); mdl[i].classList.toggle('on', on); }); }
  var cur = 0, dur = 3800, t0 = performance.now(), seg = $('#seg'), sub = $('#sub');
  function set(i) {
    cur = i; var m = P.M[i];
    [].forEach.call(seg.children, function (b, k) { b.setAttribute('aria-checked', String(k === i)); });
    D.tween($('#gb'), m.gb, 2); D.tween($('#ov'), m.overall, 2); D.tween($('#sc'), m.sec, 2); $('#dl').textContent = m.delta; $('#ph').textContent = m.ph;
    sub.textContent = ''; P.SUBN.forEach(function (n, k) { var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td'); th.textContent = n; td.textContent = m.sub[k].toFixed(2); tr.append(th, td); sub.appendChild(tr); });
    dur = m.sec * 600;
  }
  [].forEach.call(seg.children, function (b) { b.addEventListener('click', function () { set(+b.dataset.i); }); });
  (function loop(now) { if (!paused) { var p = ((now - t0) % (dur + 1200)) / dur, y = Math.min(1, p) * 380; scan.setAttribute('y1', y); scan.setAttribute('y2', y); scan.setAttribute('opacity', p > 1 ? 0 : 1); upto(p > 1 ? 999 : y); } else { scan.setAttribute('opacity', 0); upto(999); } requestAnimationFrame(loop); })(t0);
  set(0); upto(999); window.__set = set;
})();
