/* Audio Q&A walkthrough on an illustrative sample meeting. */
(function () {
  var $ = APP.$, DUR = 24 * 60 + 10;
  var SP = ['Speaker A', 'Speaker B', 'Speaker C'], COL = ['#5fcfc4', '#ff7d6e', '#a496ff'];
  // [start s, end s, speaker, text]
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
  var svg = $('#aq-svg'), NS = 'http://www.w3.org/2000/svg', N = 150, BW = 960 / N, bars = [];
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var gl = document.createElementNS(NS, 'g'); svg.appendChild(gl);
  var hl = document.createElementNS(NS, 'g'); svg.insertBefore(hl, gl);
  for (var i = 0; i < N; i++) {
    var t = (i + .5) / N * DUR, k = T.findIndex(function (x) { return t >= x[0] && t <= x[1]; });
    var env = .35 + .65 * Math.abs(Math.sin(i * .21) * .6 + Math.sin(i * .07 + 1) * .4);
    var h = Math.max(4, (k < 0 ? .06 : rnd(i) * .7 + .2) * env * 120);
    var r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', i * BW + 1); r.setAttribute('width', BW - 2.4); r.setAttribute('y', 75 - h / 2); r.setAttribute('height', h); r.setAttribute('rx', 1.6);
    r.setAttribute('class', 'bar'); r.setAttribute('fill', k < 0 ? '#3a4750' : COL[T[k][2]]); r.dataset.k = k;
    gl.appendChild(r); bars.push(r);
  }
  var hlr = T.map(function (x) {
    var r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x[0] / DUR * 960); r.setAttribute('width', (x[1] - x[0]) / DUR * 960); r.setAttribute('y', 2); r.setAttribute('height', 146); r.setAttribute('rx', 6);
    r.setAttribute('fill', COL[x[2]]); r.setAttribute('opacity', 0); r.style.transition = 'opacity .3s'; hl.appendChild(r); return r;
  });
  var ph = document.createElementNS(NS, 'line'); ph.setAttribute('y1', 0); ph.setAttribute('y2', 150); ph.setAttribute('stroke', '#e8eef2'); ph.setAttribute('stroke-width', 2); svg.appendChild(ph);

  var list = $('#aq-turns');
  T.forEach(function (x, k) {
    var li = document.createElement('li'); li.className = 't' + x[2]; li.dataset.k = k; li.tabIndex = 0;
    var tm = document.createElement('time'), sp = document.createElement('span'), tx = document.createElement('span');
    tm.textContent = fmt(x[0]); sp.textContent = SP[x[2]]; tx.textContent = x[3];
    li.append(tm, sp, tx); list.appendChild(li);
    function go() { seek(x[0]); }
    li.addEventListener('click', go); li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  var pos = 0, playing = false, last = 0;
  function render() {
    var x = pos / DUR * 960; ph.setAttribute('x1', x); ph.setAttribute('x2', x);
    $('#aq-clock').textContent = fmt(pos) + ' / ' + fmt(DUR);
    bars.forEach(function (b, i) { b.style.opacity = (i + .5) / N * DUR <= pos ? 1 : .55; });
  }
  function seek(s) { pos = Math.max(0, Math.min(DUR, s)); render(); }
  svg.addEventListener('click', function (e) { var r = svg.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * DUR); });
  var pb = $('#aq-play');
  function setPlay(p) { playing = p; pb.textContent = p ? 'Pause' : 'Play'; pb.setAttribute('aria-pressed', String(p)); last = performance.now(); }
  pb.addEventListener('click', function () { if (pos >= DUR) pos = 0; setPlay(!playing); });
  (function loop(now) {
    if (playing && APP.moving()) { pos += (now - last) / 1000 * 40; last = now; if (pos >= DUR) { pos = DUR; setPlay(false); } render(); }
    else last = now;
    requestAnimationFrame(loop);
  })(performance.now());

  // questions
  var qs = $('#aq-qs'), steps = APP.$$('#aq-steps li'), ans = $('#aq-answer'), timers = [];
  function lit(ids, strong) {
    hlr.forEach(function (r, k) { r.setAttribute('opacity', ids.indexOf(k) > -1 ? (k === strong ? .34 : .16) : 0); });
    APP.$$('li', list).forEach(function (li, k) {
      li.classList.toggle('lit', ids.indexOf(k) > -1); li.classList.toggle('dimmed', ids.length > 0 && ids.indexOf(k) < 0);
    });
  }
  function stepOn(i) { steps.forEach(function (s, k) { s.classList.toggle('on', k === i); }); }
  function ask(n) {
    timers.forEach(clearTimeout); timers = [];
    var d = Q[n];
    APP.$$('.q', qs).forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === n)); });
    ans.innerHTML = ''; var p = document.createElement('p'); p.className = 'a-text'; p.textContent = 'Searching the recording…'; ans.appendChild(p);
    var fast = APP.reduced, gap = fast ? 0 : 650;
    function at(ms, f) { if (!ms) f(); else timers.push(setTimeout(f, ms)); }
    lit([]); stepOn(0);
    at(gap, function () { lit(d.hits.slice(0, 5)); });
    at(gap * 2, function () { stepOn(1); lit(d.hits.slice(0, 5), d.cite); });
    at(gap * 3, function () { stepOn(2); p.textContent = d.a; });
    at(gap * 4, function () {
      stepOn(3);
      if (d.cite > -1) {
        lit([d.cite], d.cite);
        var c = document.createElement('button'); c.type = 'button'; c.className = 'chip';
        var tt = T[d.cite]; c.innerHTML = '<i style="background:' + COL[tt[2]] + '"></i>' + SP[tt[2]] + ' · ' + fmt(tt[0]);
        c.setAttribute('aria-label', 'Cited: ' + SP[tt[2]] + ' at ' + fmt(tt[0]) + '. Jump to it');
        c.addEventListener('click', function () { seek(tt[0]); setPlay(true); });
        ans.appendChild(c);
      } else {
        lit([]);
        var n2 = document.createElement('p'); n2.className = 'cap'; n2.textContent = 'No passage supports an answer, so none is cited.'; ans.appendChild(n2);
      }
    });
  }
  Q.forEach(function (d, k) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'q'; b.textContent = d.q; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { ask(k); }); qs.appendChild(b);
  });
  render();
  window.__aqAsk = ask;
})();
