/* Direction C: objects with moving parts. */
(function () {
  var $ = function (s) { return document.querySelector(s); }, NS = 'http://www.w3.org/2000/svg', A = D.AQ, T = A.T, DUR = A.DUR, paused = D.reduced();
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  function node(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var mt = $('#mt');
  function setPaused(p) { paused = p; document.body.classList.toggle('paused', p); mt.setAttribute('aria-pressed', String(p)); mt.setAttribute('aria-label', p ? 'Resume motion' : 'Pause motion'); mt.title = mt.getAttribute('aria-label'); }
  mt.addEventListener('click', function () { setPaused(!paused); }); if (paused) setPaused(true);

  /* hero keyboard */
  var PAL = ['#ff6b57', '#7cc6fe', '#8be0b0', '#ffd23f', '#c3a6ff', '#ffffff'], keys = [].slice.call(document.querySelectorAll('.k')), ki = [0, 1, 2, 3];
  keys.forEach(function (k, i) { k.style.setProperty('--c', PAL[ki[i]]); k.addEventListener('click', function () { ki[i] = (ki[i] + 1) % PAL.length; k.style.setProperty('--c', PAL[ki[i]]); }); });

  /* recorder */
  var svg = $('#svg'), LANE = [24, 72, 120], COL = ['#2a9d8f', '#ff6b57', '#7b6cf6'], bars = [], N = 150, BW = 960 / N, hl = el('g', {}, svg), g = el('g', {}, svg);
  for (var i = 0; i < N; i++) {
    var t = (i + .5) / N * DUR, k = -1; for (var j = 0; j < T.length; j++) if (t >= T[j][0] && t <= T[j][1]) k = j; if (k < 0) continue;
    var env = .35 + .65 * Math.abs(Math.sin(i * .21) * .6 + Math.sin(i * .07 + 1) * .4), h = Math.max(4, (D.rnd(i) * .7 + .25) * env * 38), sp = T[k][2];
    var r = el('rect', { x: i * BW + 1, y: LANE[sp] + 14 - h / 2, width: BW - 3, height: h, rx: 2, fill: COL[sp] }, g); r.dataset.i = i; bars.push(r);
  }
  var hlr = T.map(function (x) { var r = el('rect', { x: x[0] / DUR * 960, width: (x[1] - x[0]) / DUR * 960, y: LANE[x[2]] - 6, height: 44, rx: 8, fill: '#14110f', opacity: 0 }, hl); r.style.transition = 'opacity .3s'; return r; });
  var ph = el('line', { y1: 0, y2: 150, stroke: '#14110f', 'stroke-width': 3 }, svg);
  var pos = 0, playing = false, last = performance.now(), deck = $('.deck');
  function render() { var x = pos / DUR * 960; ph.setAttribute('x1', x); ph.setAttribute('x2', x); $('#cnt').textContent = D.fmt(pos); bars.forEach(function (b) { b.setAttribute('opacity', ((+b.dataset.i + .5) / N * DUR <= pos) ? 1 : .4); }); }
  function seek(s) { pos = Math.max(0, Math.min(DUR, s)); render(); }
  svg.addEventListener('click', function (e) { var r = svg.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * DUR); });
  var pb = $('#play'); function setPlay(p) { playing = p; pb.textContent = p ? 'Pause' : 'Play'; pb.setAttribute('aria-pressed', String(p)); deck.classList.toggle('on', p); last = performance.now(); }
  pb.addEventListener('click', function () { if (pos >= DUR) pos = 0; setPlay(!playing); });
  $('#rew').addEventListener('click', function () { seek(pos - 30); }); $('#ffw').addEventListener('click', function () { seek(pos + 30); });
  (function loop(now) { if (playing && !paused) { pos += (now - last) / 1000 * 40; if (pos >= DUR) { pos = DUR; setPlay(false); } render(); } last = now; requestAnimationFrame(loop); })(performance.now());
  render();
  var stk = $('#stk'), rcp = $('#rcp'), timers = [];
  function lit(ids, strong) { hlr.forEach(function (r, k) { r.setAttribute('opacity', ids.indexOf(k) > -1 ? (k === strong ? .26 : .1) : 0); }); }
  function ask(n) {
    timers.forEach(clearTimeout); timers = []; var d = A.Q[n], gap = D.reduced() ? 0 : 650;
    [].forEach.call(stk.children, function (b, k) { b.setAttribute('aria-pressed', String(k === n)); });
    rcp.textContent = ''; rcp.appendChild(node('p', 'r-h', 'Listening…')); lit([]); setPlay(true);
    function at(m, f) { if (!gap) f(); else timers.push(setTimeout(f, gap * m)); }
    at(1, function () { rcp.firstChild.textContent = 'Found five passages…'; lit(d.hits); });
    at(2, function () { rcp.firstChild.textContent = 'Checking the quote…'; lit(d.hits, d.cite); });
    at(3, function () {
      rcp.textContent = ''; setPlay(false); rcp.classList.remove('print'); void rcp.offsetWidth; if (gap) rcp.classList.add('print');
      rcp.appendChild(node('p', 'r-h', d.cite > -1 ? 'ANSWERABLE · 1 CITATION' : 'ANSWERABLE: FALSE'));
      rcp.appendChild(node('p', 'r-a', d.a));
      if (d.cite > -1) { var tt = T[d.cite], b = node('button', 'stamp press', A.SP[tt[2]] + ' · ' + D.fmt(tt[0])); b.type = 'button'; b.addEventListener('click', function () { seek(tt[0]); setPlay(true); }); rcp.appendChild(b); rcp.appendChild(node('p', 'q', '“' + tt[3] + '”')); lit([d.cite], d.cite); }
      else { rcp.appendChild(node('p', 'q', 'No passage supports an answer, so none is cited.')); lit([]); }
    });
  }
  A.Q.forEach(function (d, k) { var b = node('button', 'st press', d.q); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { ask(k); }); stk.appendChild(b); });
  window.__askC = ask;

  /* scanner */
  var P = D.PD, reg = $('#regs'), md = $('#md'), bar = $('#bar'), boxes = [], mdl = [], COLR = ['#2563eb', '#059669', '#d97706', '#059669', '#9333ea'];
  P.R.forEach(function (r, i) {
    var gg = el('g', {}, reg);
    (r.lines || []).forEach(function (l) { el('rect', { x: l[0], y: l[1], width: l[2], height: l[3] || 6, rx: 3, fill: '#14110f', opacity: .8 }, gg); });
    if (r.table) { for (var q = 0; q < 4; q++) el('line', { x1: 24, x2: 276, y1: 154 + q * 22, y2: 154 + q * 22, stroke: '#14110f', 'stroke-width': 1.5 }, gg); [24, 120, 276].forEach(function (x) { el('line', { x1: x, x2: x, y1: 154, y2: 220, stroke: '#14110f', 'stroke-width': 1.5 }, gg); }); }
    var b = el('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 4, fill: COLR[i], 'fill-opacity': .15, stroke: COLR[i], 'stroke-width': 2.5, opacity: 0 }, gg); b.style.transition = 'opacity .3s'; boxes.push(b);
    var s = node('span', null, r.md); md.appendChild(s); mdl.push(s);
  });
  function upto(y) { P.R.forEach(function (r, i) { var on = y >= r.y + r.h; boxes[i].setAttribute('opacity', on ? 1 : 0); mdl[i].classList.toggle('on', on); }); }
  var cur = 0, dur = 3800, t0 = performance.now(), btns = [].slice.call(document.querySelectorAll('.dl')), ANG = [-70, 0, 70];
  function set(i) {
    cur = i; var m = P.M[i]; btns.forEach(function (b, k) { b.setAttribute('aria-checked', String(k === i)); }); $('#ptr').style.setProperty('--a', ANG[i] + 'deg');
    D.tween($('#gb'), m.gb, 2); D.tween($('#ov'), m.overall, 2); D.tween($('#sc'), m.sec, 2); $('#dl').textContent = m.delta; $('#ph').textContent = m.ph; dur = m.sec * 600;
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { set(+b.dataset.i); }); });
  $('#dial').parentNode.addEventListener('click', function (e) { if (e.target.id === 'dial' || e.target.id === 'ptr') set((cur + 1) % 3); });
  (function loop(now) { var H = $('.lid').clientHeight - 20; if (!paused) { var p = ((now - t0) % (dur + 1000)) / dur, y = Math.min(1, p) * 380; bar.style.top = (10 + Math.min(1, p) * (H - 10)) + 'px'; bar.style.opacity = p > 1 ? 0 : .9; upto(p > 1 ? 999 : y); } else { bar.style.opacity = 0; upto(999); } requestAnimationFrame(loop); })(t0);
  set(0); upto(999); window.__setC = set;
})();
/* physical feedback on every key press */
document.querySelectorAll('.key').forEach(function (b) { b.addEventListener('click', function () { b.classList.add('down'); setTimeout(function () { b.classList.remove('down'); }, 140); }); });
