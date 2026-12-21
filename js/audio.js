/* Audio Q&A: a sample meeting. The answer shape matches the real system: answer, citations, answerable. */
(function () {
  var $ = APP.$, DUR = 24 * 60 + 10;
  var SP = ['Speaker A', 'Speaker B', 'Speaker C'], COL = ['#5fcfc4', '#ff7d6e', '#a496ff'];
  var T = [
    [0, 95, 0, 'Let us start with the status of the new export feature.'],
    [96, 240, 1, 'Export is done on my side. Two edge cases are still open.'],
    [241, 380, 2, 'Budget review sits with me. I will send numbers on Thursday.'],
    [381, 520, 0, 'Good. Who is covering the test environment this sprint?'],
    [521, 700, 1, 'I can take the test environment until the release.'],
    [701, 900, 2, 'Support asked about the migration guide. It needs a rewrite.'],
    [901, 1040, 0, 'Then the release goes to the Monday after QA signs off.'],
    [1041, 1200, 1, 'QA needs two days with the final build.'],
    [1201, 1340, 2, 'I will review the guide before the release.'],
    [1341, 1450, 0, 'That covers everything. Thanks all.']
  ];
  var Q = [
    { q: 'Who owns the budget review?', hits: [2, 5, 8, 0, 3], cite: 2, a: 'Speaker C owns the budget review and will send the numbers on Thursday.' },
    { q: 'When does the release go out?', hits: [6, 7, 4, 8, 3], cite: 6, a: 'The release goes out the Monday after QA signs off.' },
    { q: 'What price did the vendor quote?', hits: [2, 5, 7, 3, 1], cite: -1, a: 'The recording does not say.' }
  ];
  function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  var svg = $('#aq-svg'), NS = 'http://www.w3.org/2000/svg', N = 150, BW = 960 / N, bars = [], LANE = [28, 84, 140];
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
  var hl = el('g', {}), lanes = el('g', {});
  [0, 1, 2].forEach(function (l) { el('line', { x1: 0, x2: 960, y1: LANE[l], y2: LANE[l], stroke: 'rgba(214,228,238,.1)', 'stroke-width': 1 }, lanes); });
  for (var i = 0; i < N; i++) {
    var t = (i + .5) / N * DUR, k = -1;
    for (var j = 0; j < T.length; j++) if (t >= T[j][0] && t <= T[j][1]) k = j;
    if (k < 0) continue;
    var env = .35 + .65 * Math.abs(Math.sin(i * .21) * .6 + Math.sin(i * .07 + 1) * .4);
    var h = Math.max(5, (rnd(i) * .7 + .25) * env * 46), sp = T[k][2];
    var r = el('rect', { x: i * BW + 1, width: BW - 2.8, y: LANE[sp] - h / 2, height: h, rx: 1.8, fill: COL[sp] }, lanes);
    r.dataset.i = i; bars.push(r);
  }
  var hlr = T.map(function (x) {
    var r = el('rect', { x: x[0] / DUR * 960, width: (x[1] - x[0]) / DUR * 960, y: LANE[x[2]] - 27, height: 54, rx: 8, fill: COL[x[2]], opacity: 0 }, hl);
    r.style.transition = 'opacity .35s'; return r;
  });
  var ph = el('line', { y1: 0, y2: 168, stroke: '#f1f4f6', 'stroke-width': 2 });

  var pos = 0, playing = false, last = performance.now();
  function render() {
    var x = pos / DUR * 960; ph.setAttribute('x1', x); ph.setAttribute('x2', x);
    $('#aq-clock').textContent = fmt(pos) + ' / ' + fmt(DUR);
    bars.forEach(function (b) { b.style.opacity = ((+b.dataset.i + .5) / N * DUR <= pos) ? 1 : .5; });
  }
  function seek(s) { pos = Math.max(0, Math.min(DUR, s)); render(); }
  svg.addEventListener('click', function (e) { var r = svg.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * DUR); });
  var pb = $('#aq-play');
  function setPlay(p) { playing = p; pb.textContent = p ? 'Pause' : 'Play'; pb.setAttribute('aria-pressed', String(p)); last = performance.now(); }
  pb.addEventListener('click', function () { if (pos >= DUR) pos = 0; setPlay(!playing); });
  (function loop(now) {
    if (playing && APP.live('audio-qa')) { pos += (now - last) / 1000 * 40; last = now; if (pos >= DUR) { pos = DUR; setPlay(false); } render(); }
    else last = now;
    requestAnimationFrame(loop);
  })(performance.now());

  var qs = $('#aq-qs'), st = $('#aq-status'), ans = $('#aq-answer'), cite = $('#aq-cite'), timers = [];
  function lit(ids, strong) { hlr.forEach(function (r, k) { r.setAttribute('opacity', ids.indexOf(k) > -1 ? (k === strong ? .42 : .17) : 0); }); }
  function ask(n) {
    timers.forEach(clearTimeout); timers = [];
    var d = Q[n];
    APP.$$('.q', qs).forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === n)); });
    ans.textContent = ''; cite.textContent = ''; lit([]);
    var gap = APP.reduced ? 0 : 750;
    function at(ms, f) { if (!ms) f(); else timers.push(setTimeout(f, ms)); }
    st.textContent = 'Searching the transcript';
    at(gap, function () { st.textContent = 'Keeping the best five passages'; lit(d.hits.slice(0, 5)); });
    at(gap * 2, function () { st.textContent = 'Writing the answer'; lit(d.hits.slice(0, 5), d.cite); });
    at(gap * 3, function () { ans.textContent = d.a; st.textContent = 'Checking the quote'; });
    at(gap * 4, function () {
      if (d.cite > -1) {
        var tt = T[d.cite];
        st.textContent = 'answerable: true · 1 citation';
        lit([d.cite], d.cite);
        var c = document.createElement('button'); c.type = 'button'; c.className = 'chip';
        var dot = document.createElement('i'); dot.style.background = COL[tt[2]];
        c.append(dot, document.createTextNode(SP[tt[2]] + ' · ' + fmt(tt[0])));
        c.setAttribute('aria-label', 'Cited: ' + SP[tt[2]] + ' at ' + fmt(tt[0]) + '. Jump to it');
        c.addEventListener('click', function () { seek(tt[0]); setPlay(true); });
        var qt = document.createElement('p'); qt.className = 'aq-quote'; qt.textContent = '“' + tt[3] + '”';
        cite.append(c, qt);
      } else { lit([]); st.textContent = 'answerable: false · no citation'; }
    });
  }
  Q.forEach(function (d, k) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'q'; b.textContent = d.q; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { ask(k); }); qs.appendChild(b);
  });
  render();
  var auto = false;
  APP.onStep('s-demo', function (stp) { if (stp.parentNode.id === 'audio-qa' && !auto) { auto = true; setTimeout(function () { ask(0); }, APP.reduced ? 0 : 900); } });
  window.__aqAsk = ask;
})();
