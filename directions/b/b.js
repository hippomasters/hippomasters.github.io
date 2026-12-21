/* Direction B: the page behaves like the systems it describes. */
(function () {
  var $ = function (s) { return document.querySelector(s); }, NS = 'http://www.w3.org/2000/svg', paused = D.reduced();
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  function node(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var mt = $('#mt'); mt.addEventListener('click', function () { paused = !paused; mt.setAttribute('aria-pressed', String(paused)); mt.setAttribute('aria-label', paused ? 'Resume motion' : 'Pause motion'); mt.title = mt.getAttribute('aria-label'); });
  if (paused) { mt.setAttribute('aria-pressed', 'true'); mt.setAttribute('aria-label', 'Resume motion'); }
  var COL = { 'Audio Q&A': '#62a8ff', 'Document AI': '#ff8a73', 'Delhi PM2.5 forecast': '#7fd6a6', 'Vinyl Bar': '#e9c46a', 'OKeyLitCtl': '#c3a6ff', 'About': '#8b98a5' };

  /* hero: working retrieval */
  var mem = $('#mem'), cells = CORPUS.map(function (d, i) { var c = node('i'); c.style.setProperty('--c', COL[d.p]); mem.appendChild(c); return c; });
  $('#idxn').textContent = '· ' + CORPUS.length + ' passages';
  var pipe = [].slice.call(document.querySelectorAll('#pipe li')), rank = $('#rank'), ans = $('#ans'), timers = [];
  function runAsk(q) {
    q = q.trim(); if (!q) return; timers.forEach(clearTimeout); timers = [];
    var t0 = performance.now(), r = AskMine.answer(q), ms = performance.now() - t0, gap = D.reduced() ? 0 : 420;
    cells.forEach(function (c) { c.className = ''; c.textContent = ''; }); rank.textContent = ''; ans.textContent = ''; pipe.forEach(function (p) { p.className = ''; });
    function at(n, f) { if (!gap) f(); else timers.push(setTimeout(f, gap * n)); }
    at(0, function () { pipe[0].className = 'on'; r.hits.forEach(function (h, n) { cells[h.i].className = 'hit'; cells[h.i].textContent = n + 1; }); });
    at(1, function () { pipe[0].className = ''; pipe[1].className = 'on'; var mx = r.hits.length ? r.hits[0].score : 1;
      r.hits.forEach(function (h, n) { var li = node('li'), b = node('b', null, '#' + (n + 1)), d = node('div'); d.appendChild(node('div', null, CORPUS[h.i].t)); var bar = node('div', 'bar'); bar.style.width = '0'; d.appendChild(bar); li.append(b, d); rank.appendChild(li); setTimeout(function () { bar.style.width = (h.score / mx * 100) + '%'; }, 30); }); });
    at(2, function () { pipe[1].className = ''; pipe[2].className = 'on'; ans.appendChild(node('p', 'a', r.answer)); });
    at(3, function () {
      pipe[2].className = ''; pipe[3].className = 'on';
      var m = node('p', 'm'); m.appendChild(node('span', null, r.answerable ? 'answerable: true' : 'answerable: false'));
      m.appendChild(node('span', null, 'retrieved in ' + ms.toFixed(1) + ' ms, in your browser'));
      r.cites.forEach(function (i, n) { var d = CORPUS[i]; if (d.r) { var a = node('a', null, '[' + (n + 1) + '] ' + d.p); a.href = 'https://github.com/hippomasters/' + d.r; a.rel = 'noopener'; m.appendChild(a); } else m.appendChild(node('span', null, '[' + (n + 1) + '] ' + d.p)); });
      ans.appendChild(m);
    });
  }
  $('#bf').addEventListener('submit', function (e) { e.preventDefault(); runAsk($('#bq').value); });
  var bs = $('#bs'); ASK_SAMPLES.forEach(function (s) { var b = node('button', null, s); b.type = 'button'; b.addEventListener('click', function () { $('#bq').value = s; runAsk(s); }); bs.appendChild(b); });
  $('#bq').value = ASK_SAMPLES[0]; runAsk(ASK_SAMPLES[0]);

  /* Audio inspector */
  var A = D.AQ, T = A.T, turns = $('#turns'), qb = $('#qb'), stages = [].slice.call(document.querySelectorAll('#stages li')), js = $('#json'), tm = [];
  var rows = T.map(function (t, k) { var li = node('li'); li.append(node('b', null, '[' + (k + 1) + ']'), node('em', null, A.SP[t[2]] + ' · ' + D.fmt(t[0])), node('span', null, t[3])); turns.appendChild(li); return li; });
  function jline(k, v, cls) { var d = node('span'); d.appendChild(node('span', 'k', '"' + k + '"')); d.appendChild(document.createTextNode(': ')); d.appendChild(node('span', cls, v)); return d; }
  function showJson(d, final) {
    js.textContent = '';
    if (!final) { js.appendChild(document.createTextNode('waiting…')); return; }
    var ob = document.createTextNode('{\n  ');
    js.append(ob, jline('answer', JSON.stringify(d.a), 's'), document.createTextNode(',\n  '), jline('citations', d.cite > -1 ? '[' + (d.cite + 1) + ']' : '[]', 'n'), document.createTextNode(',\n  '), jline('answerable', String(d.cite > -1), 'b'), document.createTextNode('\n}'));
  }
  function askA(n) {
    tm.forEach(clearTimeout); tm = []; var d = A.Q[n], gap = D.reduced() ? 0 : 600;
    [].forEach.call(qb.children, function (b, k) { b.setAttribute('aria-pressed', String(k === n)); });
    rows.forEach(function (r) { r.className = ''; }); stages.forEach(function (s) { s.className = ''; }); showJson(d, false);
    function at(m, f) { if (!gap) f(); else tm.push(setTimeout(f, gap * m)); }
    function st(i) { stages.forEach(function (s, k) { s.className = k < i ? 'done' : (k === i ? 'on' : ''); }); }
    st(0);
    at(1, function () { st(1); d.hits.forEach(function (k) { rows[k].className = 'hit'; }); });
    at(2, function () { st(2); rows.forEach(function (r, k) { if (d.hits.indexOf(k) < 0) r.className = 'dim'; }); });
    at(3, function () { st(3); showJson(d, true); });
    at(4, function () { stages.forEach(function (s) { s.className = 'done'; }); if (d.cite > -1) rows[d.cite].className = 'cite'; });
  }
  A.Q.forEach(function (d, k) { var b = node('button', null, d.q); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { askA(k); }); qb.appendChild(b); });
  window.__askA = askA; askA(1);

  /* Document inspector */
  var P = D.PD, pgr = $('#pgr'), TC = { Title: '#62a8ff', Text: '#7fd6a6', Table: '#e9c46a', Formula: '#c3a6ff' }, sel = null, rj = $('#rj'), ro = $('#ro'), regs = [];
  P.R.forEach(function (r, i) {
    var g = el('g', {}, pgr);
    (r.lines || []).forEach(function (l) { el('rect', { x: l[0], y: l[1], width: l[2], height: l[3] || 5, rx: 2.5, fill: '#33424f' }, g); });
    if (r.table) { for (var q = 0; q < 4; q++) el('line', { x1: 24, x2: 276, y1: 154 + q * 22, y2: 154 + q * 22, stroke: '#33424f' }, g); [24, 120, 276].forEach(function (x) { el('line', { x1: x, x2: x, y1: 154, y2: 220, stroke: '#33424f' }, g); }); }
    var b = el('rect', { 'class': 'reg', x: r.x, y: r.y, width: r.w, height: r.h, rx: 3, stroke: TC[r.type], tabindex: 0, role: 'button', 'aria-label': r.type + ' region' }, g);
    function pick() { regs.forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); showReg(i); }
    b.addEventListener('click', pick); b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    regs.push(b);
  });
  function showReg(i) {
    var r = P.R[i]; rj.textContent = '';
    rj.append(document.createTextNode('{\n  '), jline('type', JSON.stringify(r.type.toLowerCase()), 's'), document.createTextNode(',\n  '), jline('bbox', '[' + [r.x, r.y, r.w, r.h].join(', ') + ']', 'n'), document.createTextNode(',\n  '), jline('reading_order', String(i + 1), 'n'), document.createTextNode('\n}'));
    ro.textContent = r.md;
  }
  regs[2].classList.add('sel'); showReg(2);
  var cv = $('#hist'), cx = cv.getContext('2d'), cur = 0, sg = $('#sg');
  function hist() {
    var dpr = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(); if (!r.width) return; cv.width = r.width * dpr; cv.height = r.height * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var W = r.width, H = r.height, bits = P.M[cur].bits, L = bits === 16 ? 0 : Math.pow(2, bits);
    cx.clearRect(0, 0, W, H); var cols = Math.floor(W / 3), mx = 0, dens = [];
    function dn(x) { return Math.exp(-x * x / (2 * .18 * .18)) * .85 + Math.exp(-(x - .22) * (x - .22) / (2 * .07 * .07)) * .15; }
    for (var i = 0; i < cols; i++) { var x = (i / (cols - 1)) * 2 - 1; if (L) { var q = Math.round((x + 1) / 2 * (L - 1)) / (L - 1) * 2 - 1; x = q; } dens.push(dn(x)); mx = Math.max(mx, dens[i]); }
    for (var j = 0; j < cols; j++) { var h = dens[j] / mx * (H - 24); cx.fillStyle = L ? '#62a8ff' : '#33424f'; cx.fillRect(j * 3, H - 6 - h, 2, h); }
    if (!L) { cx.fillStyle = '#62a8ff'; for (var j2 = 0; j2 < cols; j2 += 1) { var h2 = dens[j2] / mx * (H - 24); cx.fillRect(j2 * 3, H - 6 - h2, 2, 1.5); } }
  }
  function set(i) {
    cur = i; var m = P.M[i]; [].forEach.call(sg.children, function (b, k) { b.setAttribute('aria-checked', String(k === i)); });
    D.tween($('#gb'), m.gb, 2); D.tween($('#ov'), m.overall, 2); D.tween($('#sc'), m.sec, 2); $('#dl').textContent = m.delta; $('#ph').textContent = m.ph;
    $('#levels').textContent = m.bits === 16 ? 'Each weight stored in 16 bits.' : 'Each weight snaps to one of ' + Math.pow(2, m.bits) + ' levels.'; hist();
  }
  [].forEach.call(sg.children, function (b) { b.addEventListener('click', function () { set(+b.dataset.i); }); });
  window.addEventListener('resize', hist); window.addEventListener('load', hist); set(0); window.__setB = set;
})();
/* clicking a transcript row shows that passage as a record */
(function () {
  var js = document.getElementById('json'), rows = document.querySelectorAll('#turns li'), T = D.AQ.T;
  [].forEach.call(rows, function (li, k) {
    li.tabIndex = 0;
    function open() {
      js.textContent = '{\n  "passage": ' + (k + 1) + ',\n  "speaker": "' + D.AQ.SP[T[k][2]] + '",\n  "start": "' + D.fmt(T[k][0]) + '",\n  "text": ' + JSON.stringify(T[k][3]) + '\n}';
      [].forEach.call(rows, function (x) { x.classList.toggle('sel', x === li); });
    }
    li.addEventListener('click', open); li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
})();
