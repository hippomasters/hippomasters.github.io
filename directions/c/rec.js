/* Audio Q&A: cassette recorder with real (synthetic) voices, a three-lane strip, and a receipt printer. */
(function () {
  var $ = C.$, $$ = C.$$, el = C.el, A = D.AQ, T = A.T, DUR = A.DUR, NS = 'http://www.w3.org/2000/svg';
  var AD = [2.55, 3.5, 3.9, 2.36, 2.6, 4.18, 2.65, 2.29, 2.25, 1.55]; // seconds of speech per line, measured from the files
  var cass = $('.cass'), wave = $('#wave'), head, status = $('#rc-status'), pbtn = $('#k-play');
  var S = window.__rec = { t: 0, playing: false, li: 0, t0: 0, off: 0, vol: .7, audios: {}, busy: false };
  function mk(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function lineAt(t) { for (var i = 0; i < T.length; i++) if (t <= T[i][1]) return i; return T.length - 1; }
  function X(t) { return t / DUR * 960; }

  /* strip */
  var LH = 56;
  for (var k = 0; k < 3; k++) mk('rect', { x: 0, y: k * LH, width: 960, height: LH - 2, 'class': 'lane-bg' }, wave);
  T.forEach(function (l, i) {
    var n = Math.max(3, Math.round((X(l[1]) - X(l[0])) / 6));
    for (var j = 0; j < n; j++) {
      var h = 6 + D.rnd(i * 40 + j) * 34 * (.5 + .5 * Math.sin(j / n * Math.PI)), cy = l[2] * LH + LH / 2 + 6;
      mk('rect', { x: X(l[0]) + j * 6 + 1, y: cy - h / 2, width: 4, height: h, rx: 1.5, 'class': 'wv s' + l[2] + ' l' + i }, wave);
    }
  });
  var flags = mk('g', {}, wave), citeBox = mk('rect', { 'class': 'cite-box', rx: 4, visibility: 'hidden' }, wave);
  head = mk('line', { id: 'head', y1: 0, y2: 168, x1: 0, x2: 0 }, wave);
  var ruler = $('#ruler'); [0, 300, 600, 900, 1200, 1450].forEach(function (s) { ruler.appendChild(el('span', null, D.fmt(s))); });
  function seekFromPointer(e) { var r = wave.getBoundingClientRect(), t = Math.max(0, Math.min(DUR, (e.clientX - r.left) / r.width * DUR)); jump(t, true); }
  var dragging = false;
  wave.addEventListener('pointerdown', function (e) { dragging = true; wave.setPointerCapture(e.pointerId); seekFromPointer(e); });
  wave.addEventListener('pointermove', function (e) { if (dragging) seekFromPointer(e); });
  wave.addEventListener('pointerup', function () { dragging = false; });

  /* transcript log */
  var log = $('#log'), logB = [];
  T.forEach(function (l, i) {
    var li = el('li'), b = el('button'); b.type = 'button'; b.className = 'press';
    b.append(el('span', 'sp', A.SP[l[2]]), el('span', 'tm', D.fmt(l[0])), el('span', 'tx', l[3]));
    b.setAttribute('aria-label', A.SP[l[2]] + ' at ' + D.fmt(l[0]) + ': ' + l[3] + '. Press to hear it.');
    b.addEventListener('click', function () { Snd.play('clunk'); jump(l[0], true); play(); });
    li.appendChild(b); log.appendChild(li); logB.push(b);
  });

  /* audio */
  function aud(i) { if (!S.audios[i]) { var a = new Audio('audio/l' + i + '.ogg'); a.preload = 'auto'; S.audios[i] = a; } return S.audios[i]; }
  function stopAudio() { Object.keys(S.audios).forEach(function (k) { S.audios[k].pause(); }); }
  function startLine(i, off) {
    stopAudio(); S.li = i; S.off = off; S.t0 = performance.now() - off * 1000;
    if (Snd.isOn()) { var a = aud(i); a.volume = S.vol; try { a.currentTime = off; } catch (e) {} var p = a.play(); if (p && p.catch) p.catch(function () {}); }
  }
  function tFor(i, off) { var l = T[i]; return l[0] + (l[1] - l[0]) * Math.min(1, off / AD[i]); }
  function offFor(t) { var i = lineAt(t), l = T[i]; return { i: i, off: Math.max(0, Math.min(AD[i] - .05, (t - l[0]) / (l[1] - l[0]) * AD[i])) }; }

  function show() {
    var m = Math.floor(S.t / 60), s = Math.floor(S.t % 60), d = [Math.floor(m / 10), m % 10, Math.floor(s / 10), s % 10], sp = $$('#cnt span');
    sp.forEach(function (e, i) { e.textContent = d[i]; }); $('#cnt').setAttribute('aria-label', 'Tape counter ' + D.fmt(S.t));
    var x = X(S.t); head.setAttribute('x1', x); head.setAttribute('x2', x);
    var p = S.t / DUR; $('#tapeL').setAttribute('r', (28 - 13 * p).toFixed(1)); $('#tapeR').setAttribute('r', (15 + 13 * p).toFixed(1));
    var cur = lineAt(S.t); logB.forEach(function (b, i) { var on = i === cur; if (on !== (b.getAttribute('aria-current') === 'true')) { if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); } });
    $$('.wv', wave).forEach(function (r) { r.classList.toggle('on', S.playing && r.classList.contains('l' + cur)); });
  }
  function jump(t, user) { S.t = Math.max(0, Math.min(DUR, t)); var o = offFor(S.t); S.li = o.i; S.off = o.off; if (S.playing) startLine(o.i, o.off); show(); if (user && !S.playing) status.textContent = 'At ' + D.fmt(S.t) + '. Press play to hear ' + A.SP[T[o.i][2]] + '.'; }
  function reels(mode) { cass.classList.toggle('run', mode === 'run'); cass.classList.toggle('fast', mode === 'fast'); if (mode === 'fast') Snd.whir(true); else if (mode === 'run') Snd.whir(false); else Snd.whirStop(); }
  function play() {
    if (S.playing) return; if (S.t >= DUR - 1) jump(0);
    var o = offFor(S.t); S.playing = true; pbtn.setAttribute('aria-pressed', 'true'); pbtn.setAttribute('aria-label', 'Pause');
    pbtn.querySelector('use').setAttribute('href', '#i-pause'); pbtn.lastElementChild.textContent = 'Pause'; startLine(o.i, o.off); reels('run');
    status.textContent = Snd.isOn() ? 'Playing the sample meeting with three synthetic voices.' : 'Playing with sound off. The tape and transcript still run.';
  }
  function pause() {
    if (!S.playing) return; S.playing = false; stopAudio(); pbtn.setAttribute('aria-pressed', 'false'); pbtn.setAttribute('aria-label', 'Play');
    pbtn.querySelector('use').setAttribute('href', '#i-play'); pbtn.lastElementChild.textContent = 'Play'; if (!S.busy) reels('off'); status.textContent = 'Paused at ' + D.fmt(S.t) + '.';
  }
  pbtn.addEventListener('click', function () { Snd.play('clunk'); if (S.playing) pause(); else play(); });
  function shift(d) { Snd.play('clunk'); var was = S.playing; if (was) stopAudio(); reels('fast'); jump(S.t + d, true); status.textContent = (d > 0 ? 'Forward ' : 'Back ') + Math.abs(d) + ' seconds, now at ' + D.fmt(S.t) + '.'; setTimeout(function () { if (!S.busy) reels(was || S.playing ? 'run' : 'off'); if (was && S.playing) startLine(S.li, S.off); }, 420); }
  $('#k-rew').addEventListener('click', function () { shift(-30); });
  $('#k-ff').addEventListener('click', function () { shift(30); });
  $('#k-stop').addEventListener('click', function () { Snd.play('clunk'); pause(); jump(0, true); status.textContent = 'Stopped and rewound.'; });
  $('#k-rec').addEventListener('click', function () { var b = $('#k-rec'); b.setAttribute('aria-pressed', 'true'); Snd.play('no'); status.textContent = 'Recording is not part of this demo. The real system takes a finished recording.'; setTimeout(function () { b.setAttribute('aria-pressed', 'false'); }, 900); });
  $('#vol').addEventListener('input', function (e) { S.vol = e.target.value / 100; Object.keys(S.audios).forEach(function (k) { S.audios[k].volume = S.vol; }); });
  $('#vol').addEventListener('change', function () { Snd.play('detent'); });
  Snd.onChange(function (on) { if (!S.playing) return; if (on) startLine(S.li, (performance.now() - S.t0) / 1000); else stopAudio(); });

  var needle = $('#needle'), lastNeedle = 0;
  function frame() {
    var now = performance.now();
    if (S.playing) {
      var e = (now - S.t0) / 1000;
      if (e >= AD[S.li]) { if (S.li >= T.length - 1) { S.t = DUR; pause(); show(); status.textContent = 'End of the recording.'; } else { startLine(S.li + 1, 0); S.t = T[S.li][0]; } }
      else S.t = tFor(S.li, e);
      show();
    }
    if (now - lastNeedle > 70) { lastNeedle = now; var lv = S.playing ? .25 + .6 * Math.abs(Math.sin(now / 130 + S.li)) * (.6 + .4 * Math.random()) : 0; needle.setAttribute('transform', 'rotate(' + (-38 + lv * 76).toFixed(1) + ' 60 60)'); }
  }
  setInterval(frame, 40);

  /* questions and the receipt */
  var stk = $('#stk'), rcp = $('#rcp'), led = $('#p-led'), qb = [];
  A.Q.forEach(function (q, k) {
    var b = el('button', 'stk press', q.q); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); qb.push(b);
    b.addEventListener('click', function () { ask(k); }); stk.appendChild(b);
  });
  var TO = [];
  function later(f, ms) { TO.push(setTimeout(f, C.reduced ? Math.min(ms, 200) : ms)); }
  function ask(k) {
    S.busy = true; var my = S.askId = (S.askId || 0) + 1; TO.forEach(clearTimeout); TO = []; pause(); reels('off'); var q = A.Q[k];
    qb.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === k)); }); Snd.play('clunk');
    flags.textContent = ''; citeBox.setAttribute('visibility', 'hidden'); logB.forEach(function (b) { b.classList.remove('cited'); });
    rcp.className = 'receipt'; rcp.textContent = ''; rcp.appendChild(el('p', 'r-idle', 'Searching the recording…')); led.classList.add('on');
    status.textContent = 'Looking for: ' + q.q;
    later(function () { // hybrid search + rerank: top 5 flags
      q.hits.forEach(function (li, r) {
        later(function () {
          var l = T[li], cx = (X(l[0]) + X(l[1])) / 2, cy = l[2] * LH + 12, g = mk('g', {}, flags);
          mk('circle', { cx: cx, cy: cy, r: 9, 'class': 'hit' }, g); var t = mk('text', { x: cx, y: cy + 4, 'class': 'hit-t' }, g); t.textContent = r + 1; Snd.play('tick');
        }, r * 130);
      });
      status.textContent = 'Top 5 passages found and reranked.';
    }, 350);
    later(function () { // LLM answer, citation check, tape seeks to the cited passage
      var tgt = q.cite >= 0 ? T[q.cite][0] : S.t; status.textContent = q.cite >= 0 ? 'Answer written. Winding the tape to the cited passage.' : 'The passages do not support an answer.';
      reels('fast'); var from = S.t, st = performance.now(), dur = q.cite >= 0 ? 1000 : 600;
      (function step() { if (my !== S.askId) return; var now = performance.now(), p = Math.min(1, (now - st) / dur); S.t = from + (tgt - from) * (1 - Math.pow(1 - p, 3)); show(); if (p < 1) setTimeout(step, 30); else { jump(tgt); reels('off'); } })(performance.now());
      if (q.cite >= 0) { var l = T[q.cite]; citeBox.setAttribute('x', X(l[0])); citeBox.setAttribute('width', X(l[1]) - X(l[0])); citeBox.setAttribute('y', l[2] * LH + 1); citeBox.setAttribute('height', LH - 4); citeBox.setAttribute('visibility', 'visible'); logB[q.cite].classList.add('cited'); }
    }, 1500);
    later(function () { printReceipt(q); }, 2700);
  }
  function printReceipt(q) {
    var feed = C.reduced ? 0.2 : 1.8; rcp.textContent = ''; rcp.style.setProperty('--feed', feed + 's');
    var ok = q.cite >= 0, l = ok ? T[q.cite] : null;
    rcp.appendChild(el('p', 'r-h', 'Audio Q&A, answer slip'));
    rcp.appendChild(el('p', 'r-q', q.q));
    rcp.appendChild(el('p', 'r-row', 'Top 5 passages after rerank')); var ul = el('ul', 'r-hits');
    q.hits.forEach(function (li, r) { var x = T[li], it = el('li', li === q.cite ? 'c' : ''); it.append(el('span', null, (r + 1) + '.'), el('span', null, A.SP[x[2]] + ' ' + D.fmt(x[0])), el('span')); ul.appendChild(it); });
    rcp.appendChild(ul);
    var a = el('p', 'r-a', q.a); rcp.appendChild(a);
    if (ok) {
      var c = el('p', 'r-cite'); c.appendChild(el('b', null, 'Cited: ')); c.appendChild(document.createTextNode(A.SP[l[2]] + ', ' + D.fmt(l[0]) + ' to ' + D.fmt(l[1]) + '. "' + l[3] + '"')); rcp.appendChild(c);
      rcp.appendChild(el('p', 'r-chk', 'answerable: true\nCitation check: 1 of 1 citations match a retrieved passage. Kept.'));
      var hb = el('button', 'r-hear press'); hb.type = 'button'; hb.textContent = 'Hear the cited passage';
      hb.addEventListener('click', function () { Snd.play('clunk'); jump(l[0], true); play(); }); rcp.appendChild(hb);
    } else {
      rcp.appendChild(el('p', 'r-chk no', 'answerable: false\nCitation check: no cited passage matches the answer. Refused instead of guessing.'));
    }
    rcp.querySelectorAll('.r-chk').forEach(function (n) { n.style.whiteSpace = 'pre-line'; });
    void rcp.offsetWidth; rcp.classList.add('feed'); Snd.print(feed);
    later(function () { S.busy = false; led.classList.remove('on'); status.textContent = ok ? 'Slip printed. ' + A.SP[l[2]] + ' at ' + D.fmt(l[0]) + '.' : 'Slip printed. The recording does not say.'; }, feed * 1000 + 100);
  }
  show();
})();
