/* Audio Q&A: a sample meeting with real synthetic voices, a chat that answers with a playable citation, and the transcript. */
(function () {
  var $ = C.$, $$ = C.$$, el = C.el, A = D.AQ, T = A.T, NS = 'http://www.w3.org/2000/svg';
  var AD = [2.55, 3.5, 3.9, 2.36, 2.6, 4.18, 2.65, 2.29, 2.25, 1.55]; // seconds of speech per clip, measured from the files
  var GAP = 0.45, ST = [], t = 0;
  AD.forEach(function (d, i) { ST.push(t); t += d + (i < AD.length - 1 ? GAP : 0); });
  var LEN = t;
  function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function mk(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  $('#mf-len').textContent = fmt(LEN) + ' long, 3 speakers'; $('#ch-len').textContent = fmt(LEN);

  /* waveform: one bar group per clip, coloured by speaker, widths in real time */
  var w = $('#mwave'), W = 480, bars = [];
  T.forEach(function (l, i) {
    var x0 = ST[i] / LEN * W, x1 = (ST[i] + AD[i]) / LEN * W, n = Math.max(3, Math.floor((x1 - x0) / 3.6));
    for (var j = 0; j < n; j++) { var h = 6 + D.rnd(i * 50 + j) * 46 * (.45 + .55 * Math.sin((j + .5) / n * Math.PI)); bars.push(mk('rect', { x: x0 + j * 3.6, y: 32 - h / 2, width: 2.2, height: h, rx: 1, 'class': 'wv s' + l[2], 'data-i': i }, w)); }
  });
  var head = mk('line', { x1: 0, x2: 0, y1: 2, y2: 62, 'class': 'head' }, w);

  /* transcript */
  var log = $('#tlog'), rows = [];
  T.forEach(function (l, i) {
    var li = el('li'), b = el('button', 'tl press s' + l[2]); b.type = 'button';
    b.append(el('span', 'tm', fmt(ST[i])), el('span', 'who', A.SP[l[2]]), el('span', 'tx', l[3]));
    b.setAttribute('aria-label', A.SP[l[2]] + ' at ' + fmt(ST[i]) + ': ' + l[3] + '. Press to hear it.');
    b.addEventListener('click', function () { playLine(i); });
    li.appendChild(b); log.appendChild(li); rows.push(b);
  });

  /* playback of one clip, with the playhead moving through it */
  var cur = null, raf = 0;
  function mark(i) { rows.forEach(function (r, k) { r.classList.toggle('cur', k === i); }); bars.forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-i') === i); }); }
  function playLine(i) {
    if (cur) { cur.pause(); cur = null; } cancelAnimationFrame(raf);
    mark(i); var t0 = performance.now(), dur = AD[i];
    if (Snd.isOn()) { cur = new Audio('audio/l' + i + '.ogg'); var p = cur.play(); if (p && p.catch) p.catch(function () {}); }
    (function step() { var e = Math.min(dur, (performance.now() - t0) / 1000), x = (ST[i] + e) / LEN * W; head.setAttribute('x1', x); head.setAttribute('x2', x); if (e < dur) raf = requestAnimationFrame(step); })();
  }

  /* chat */
  var chips = $('.chat .chips'), qEl = $('#ch-q'), aEl = $('#ch-a'), tok = 0;
  A.Q.forEach(function (q, k) {
    var b = el('button', 'chip press', q.q); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { ask(k, b); }); chips.appendChild(b);
  });
  function ask(k, btn) {
    var my = ++tok, q = A.Q[k];
    $$('.chip', chips).forEach(function (c) { c.setAttribute('aria-pressed', String(c === btn)); });
    Snd.play('clunk'); qEl.hidden = false; qEl.textContent = q.q;
    aEl.className = 'ans wait'; aEl.textContent = ''; aEl.appendChild(el('p', 'ph', 'Searching the transcript…'));
    mark(-1);
    setTimeout(function () {
      if (my !== tok) return;
      aEl.className = 'ans'; aEl.textContent = '';
      aEl.appendChild(el('p', 'a', q.a));
      if (q.cite >= 0) {
        var l = T[q.cite], c = el('button', 'cite press s' + l[2]); c.type = 'button';
        c.append(el('i'), document.createTextNode(A.SP[l[2]] + ' · ' + fmt(ST[q.cite])), el('span', 'pl', '▶'));
        c.setAttribute('aria-label', 'Play the cited moment: ' + A.SP[l[2]] + ' at ' + fmt(ST[q.cite]));
        c.addEventListener('click', function () { playLine(q.cite); });
        aEl.append(c, el('p', 'quote', '“' + l[3] + '”'));
        mark(q.cite); log.scrollTop = Math.max(0, rows[q.cite].parentNode.offsetTop - log.offsetTop - 36);
      } else {
        aEl.classList.add('none'); aEl.appendChild(el('p', 'quote', 'No passage in the meeting answers this, so no citation is given.'));
      }
      Snd.print && Snd.print(0.5);
    }, D.reduced() ? 0 : 650);
  }
})();
