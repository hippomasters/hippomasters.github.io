/* Audio Q&A: a 34 second sample meeting with real spoken audio (three synthetic voices), a waveform drawn from the audio itself,
   a live transcript and cited answers that jump to the moment. The answer shape matches the real system: answer, citations, answerable. */
(function () {
  var $ = APP.$, NS = 'http://www.w3.org/2000/svg';
  var SP = ['Speaker A', 'Speaker B', 'Speaker C'], COL = ['var(--a)', 'var(--b)', 'var(--c)'];
  var REFUSAL = 'The recording does not contain the answer to this question.';
  var Q = [
    { q: 'Who owns the budget review?', hits: [2, 5, 8, 0, 3], cite: 2, a: 'Speaker C owns the budget review and will send the numbers on Thursday.' },
    { q: 'When does the release go out?', hits: [6, 7, 4, 8, 3], cite: 6, a: 'The release goes out the Monday after QA signs off.' },
    { q: 'What price did the vendor quote?', hits: [2, 5, 7, 3, 1], cite: -1, a: REFUSAL }
  ];
  var D = null, T = [], DUR = 34.17, audio = new Audio(), loaded = false, playing = false, stopAt = null, timers = [];
  var svg = $('#aq-svg'), ts = $('#aq-ts'), pb = $('#aq-play'), ico = $('#aq-play-ico');
  var X0 = 30, W = 926, LANE = [32, 74, 116], LH = 38, RY = 148;
  var PLAY = 'M8 5v14l11-7z', PAUSE = 'M7 5h3.500v14H7zM13.500 5H17v14h-3.500z';
  function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }

  var bars = [], hl = [], ph, phTop, lines = [], playedMask;
  function build() {
    svg.textContent = '';
    var g = el('g', {});
    [0, 1, 2].forEach(function (l) {
      el('line', { x1: X0, x2: X0 + W, y1: LANE[l], y2: LANE[l], stroke: 'var(--line)', 'stroke-width': 1 }, g);
      var t = el('text', { x: 10, y: LANE[l] + 4, 'class': 'lane-l', 'text-anchor': 'middle' }, g); t.textContent = 'ABC'[l]; t.style.fill = COL[l];
    });
    T.forEach(function (x, i) { // diarization segments
      var xs = X0 + x.start / DUR * W, w = (x.end - x.start) / DUR * W;
      hl.push(el('rect', { x: xs - 2, width: w + 4, y: LANE[x.spk] - LH / 2 - 2, height: LH + 4, rx: 5, fill: COL[x.spk], opacity: .1 }, g));
    });
    var pk = D.peaks, pps = D.pps;
    for (var i = 0; i < pk.length; i++) {
      var t = i / pps, k = -1;
      for (var j = 0; j < T.length; j++) if (t >= T[j].start - .02 && t <= T[j].end) { k = j; break; }
      if (k < 0) continue;
      var h = Math.max(1.6, pk[i] / 100 * (LH - 4)), x = X0 + t / DUR * W;
      var r = el('rect', { x: x, width: Math.max(.9, W / pk.length - .35), y: LANE[T[k].spk] - h / 2, height: h, rx: .5, fill: COL[T[k].spk] }, g);
      r.dataset.t = t; bars.push(r);
    }
    // ruler
    el('line', { x1: X0, x2: X0 + W, y1: RY, y2: RY, stroke: 'var(--line2)', 'stroke-width': 1 });
    for (var s = 0; s <= Math.floor(DUR); s++) {
      var xx = X0 + s / DUR * W, major = s % 5 === 0;
      el('line', { x1: xx, x2: xx, y1: RY, y2: RY + (major ? 8 : 4), stroke: 'var(--line2)', 'stroke-width': 1 });
      if (major) { var tx = el('text', { x: xx, y: RY + 22, 'text-anchor': 'middle' }); tx.textContent = fmt(s); }
    }
    ph = el('line', { y1: 8, y2: RY, stroke: 'var(--t1)', 'stroke-width': 1.6 });
    phTop = el('path', { d: 'M-6 0h12l-6 9z', fill: 'var(--t1)' });
  }
  function transcript() {
    ts.textContent = '';
    T.forEach(function (x, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tl'; b.dataset.sp = x.spk;
      b.setAttribute('aria-label', SP[x.spk] + ' at ' + fmt(x.start) + ': ' + x.text);
      var tm = document.createElement('span'); tm.className = 'tm'; tm.textContent = fmt(x.start);
      var wrap = document.createElement('span'), sp = document.createElement('span'); sp.className = 'sp'; sp.textContent = SP[x.spk];
      wrap.append(sp, document.createTextNode(x.text)); b.append(tm, wrap);
      b.addEventListener('click', function () { seek(x.start); play(true, null); });
      ts.appendChild(b); lines.push(b);
    });
  }

  var pos = 0, curLine = -1;
  function render() {
    var x = X0 + pos / DUR * W; ph.setAttribute('x1', x); ph.setAttribute('x2', x); phTop.setAttribute('transform', 'translate(' + x + ' 0)');
    $('#aq-clock').textContent = fmt(pos) + ' of ' + fmt(DUR);
    for (var i = 0; i < bars.length; i++) bars[i].setAttribute('opacity', +bars[i].dataset.t <= pos ? 1 : .42);
    var c = -1; for (var j = 0; j < T.length; j++) if (pos >= T[j].start && pos < T[j].end + .3) c = j;
    if (c !== curLine) {
      if (curLine > -1) lines[curLine].classList.remove('now');
      curLine = c;
      if (c > -1) { lines[c].classList.add('now'); if (playing) { var top = lines[c].offsetTop - ts.clientHeight / 2 + lines[c].clientHeight / 2; ts.scrollTo({ top: top, behavior: APP.reduced ? 'auto' : 'smooth' }); } }
    }
  }
  function seek(s) { pos = Math.max(0, Math.min(DUR, s)); if (loaded) { try { audio.currentTime = pos; } catch (e) {} } render(); }
  function setPlayUI(p) { playing = p; ico.setAttribute('d', p ? PAUSE : PLAY); pb.setAttribute('aria-pressed', String(p)); pb.setAttribute('aria-label', p ? 'Pause the recording' : 'Play the recording'); }
  function play(on, until) {
    stopAt = until;
    if (!on) { audio.pause(); setPlayUI(false); return; }
    if (pos >= DUR - .05) seek(0);
    var pr = audio.play(); setPlayUI(true);
    if (pr && pr.catch) pr.catch(function () { setPlayUI(false); });
    if (window.SND && !SND.enabled()) $('#aq-status').textContent = 'Sound is off. Turn it on with the speaker button in the header.';
  }
  pb.addEventListener('click', function () { if (window.SND) SND.play('tick'); play(!playing, null); });
  audio.addEventListener('ended', function () { setPlayUI(false); });
  function applyMute() { audio.muted = !(window.SND ? SND.enabled() : true); }
  if (window.SND) SND.onChange(function () { applyMute(); }); applyMute();

  var dragging = false;
  function fromEvent(e) { var r = svg.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * 960; return (vx - X0) / W * DUR; }
  svg.addEventListener('pointerdown', function (e) { dragging = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} seek(fromEvent(e)); stopAt = null; });
  svg.addEventListener('pointermove', function (e) { if (dragging) seek(fromEvent(e)); });
  ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function () { dragging = false; }); });
  svg.addEventListener('click', function (e) { seek(fromEvent(e)); stopAt = null; });

  (function loop() {
    if (playing) {
      pos = audio.currentTime || pos;
      if (stopAt != null && pos >= stopAt) { audio.pause(); setPlayUI(false); stopAt = null; }
      render();
    }
    requestAnimationFrame(loop);
  })();
  APP.onView('audio-qa', function (on) { if (!on && playing) play(false); });

  var qs = $('#aq-qs'), st = $('#aq-status'), ans = $('#aq-answer'), cite = $('#aq-cite');
  function lit(ids, strong, cited) {
    hl.forEach(function (r, k) { r.setAttribute('opacity', ids.indexOf(k) > -1 ? (k === strong ? .34 : .18) : .08); });
    lines.forEach(function (l, k) { l.classList.toggle('cited', cited === k); });
  }
  function ask(n) {
    timers.forEach(clearTimeout); timers = [];
    var d = Q[n];
    APP.$$('.q', qs).forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === n)); });
    ans.textContent = ''; cite.textContent = ''; lit([], -1, -1);
    var gap = APP.reduced ? 0 : 700;
    function at(ms, f) { if (!ms) f(); else timers.push(setTimeout(f, ms)); }
    st.textContent = 'Searching 10 passages by keyword and meaning';
    at(gap, function () { st.textContent = 'Keeping the best five'; lit(d.hits.slice(0, 5), -1, -1); });
    at(gap * 2, function () { st.textContent = 'Writing the answer from those five'; lit(d.hits.slice(0, 5), d.cite, -1); });
    at(gap * 3, function () { ans.textContent = d.a; st.textContent = d.cite > -1 ? 'Checking citation [1] against the five passages' : 'Checking for a citation'; });
    at(gap * 4, function () {
      if (d.cite > -1) {
        var tt = T[d.cite];
        st.textContent = 'Answerable. 1 citation, found among the retrieved passages.';
        lit([d.cite], d.cite, d.cite);
        var top = lines[d.cite].offsetTop - 8; ts.scrollTo({ top: top, behavior: APP.reduced ? 'auto' : 'smooth' });
        var c = document.createElement('button'); c.type = 'button'; c.className = 'chip';
        var dot = document.createElement('i'); dot.style.background = COL[tt.spk];
        c.append(dot, document.createTextNode('Play ' + SP[tt.spk] + ' at ' + fmt(tt.start)));
        c.setAttribute('aria-label', 'Cited: ' + SP[tt.spk] + ' at ' + fmt(tt.start) + '. Play this moment');
        c.addEventListener('click', function () { seek(tt.start); play(true, tt.end + .15); });
        var qt = document.createElement('p'); qt.className = 'aq-quote'; qt.textContent = '“' + tt.text + '”';
        cite.append(c, qt);
        if (window.SND) SND.play('answer');
      } else {
        lit([], -1, -1); st.textContent = 'Not answerable. No citation, so the app refuses.';
        if (window.SND) SND.play('refuse');
      }
    });
  }
  Q.forEach(function (d, k) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'q'; b.textContent = d.q; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { if (window.SND) SND.play('tick'); ask(k); }); qs.appendChild(b);
  });

  function init(j) {
    D = j; DUR = j.dur;
    T = j.turns.map(function (t) { return { start: t.start, end: t.end, spk: 'ABC'.indexOf(t.sp), text: t.text }; });
    build(); transcript(); lit([], -1, -1); render();
    audio.preload = 'auto'; audio.src = 'assets/audio/meeting.mp3'; loaded = true;
    var auto = false;
    APP.onStep('s-demo', function (stp) { if (stp.parentNode.id === 'audio-qa' && !auto) { auto = true; setTimeout(function () { ask(0); }, APP.reduced ? 0 : 900); } });
    window.__aqAsk = ask;
  }
  fetch('assets/audio/meeting.json').then(function (r) { return r.json(); }).then(init).catch(function () { st.textContent = 'The sample recording did not load. Reload the page to try again.'; });
})();
