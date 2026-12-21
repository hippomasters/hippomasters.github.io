/* Vinyl Bar: a Waybar strip whose icon opens a panel modelled on the real app. Song, artist and playlist names are invented placeholders, as in the app's own screenshots. */
(function () {
  var $ = APP.$, icon = $('#vb-icon'), panel = $('#vb-panel'), hint = $('#vb-hint'), rec = $('#vb-record');
  var TR = [
    { t: 'Paper Lanterns', a: 'Juniper Vale', al: 'Low Tide Hours', d: 225, th: 0 },
    { t: 'Salt Air', a: 'Juniper Vale', al: 'Low Tide Hours', d: 242, th: 1 },
    { t: 'Window Seat', a: 'Marlow and Finch', al: 'Quiet Hours', d: 198, th: 2 },
    { t: 'Morning Static', a: 'The Long Wavelengths', al: 'Daylight Saving', d: 176, th: 3 },
    { t: 'Rainy Window', a: 'Ode to Orchard', al: 'Greenhouse Tapes', d: 211, th: 4 },
    { t: 'Orange Hour', a: 'Marlow and Finch', al: 'Quiet Hours', d: 231, th: 7 }
  ];
  var LIB = {
    playlists: [
      { n: 'Liked Songs', s: '248 songs', th: 0, tr: 0 }, { n: 'Late Night Drive', s: 'Playlist · 32 songs', th: 1, tr: 1 },
      { n: 'Focus Flow', s: 'Playlist · 58 songs', th: 2, tr: 2 }, { n: 'Sunday Kitchen', s: 'Playlist · 24 songs', th: 3, tr: 3 }, { n: 'Rainy Window', s: 'Playlist · 41 songs', th: 4, tr: 4 }
    ],
    albums: [
      { n: 'Low Tide Hours', s: 'Juniper Vale', th: 1, tr: 0 }, { n: 'Quiet Hours', s: 'Marlow and Finch', th: 2, tr: 2 },
      { n: 'Daylight Saving', s: 'The Long Wavelengths', th: 3, tr: 3 }, { n: 'Greenhouse Tapes', s: 'Ode to Orchard', th: 5, tr: 4 }
    ],
    recent: [0, 3, 2, 4, 1].map(function (i) { return { n: TR[i].t, s: TR[i].a, th: TR[i].th, tr: i }; })
  };
  var cur = 0, p = 96 / 225, playing = true, shuffle = false, repeat = false, vol = .66, tab = 'lib', pill = 'playlists', last = performance.now(), touched = false, query = '';
  var prog = $('#vb-prog'), thumb = $('#vb-thumb'), t0 = $('#vb-t0'), t1 = $('#vb-t1'), seek = $('#vb-seek'), volEl = $('#vb-vol'), list = $('#vb-list'), pp = $('#vb-pp');
  var PAUSE = 'M8.500 5.500v13M15.500 5.500v13', PLAY = 'M8 5.200v13.600l11-6.800z';
  function mmss(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function snd(n) { if (window.SND) SND.play(n); }
  function crackle() { if (window.SND) SND.crackle(playing && !panel.hidden && APP.live('vinyl-bar')); }

  function open(o) {
    panel.hidden = !o; icon.setAttribute('aria-expanded', String(o));
    hint.textContent = o ? 'Tap the icon again to close the panel.' : 'Tap the vinyl icon in the bar.';
    snd(o ? 'needle' : 'clunk'); crackle();
  }
  icon.addEventListener('click', function () { touched = true; open(panel.hidden); });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { open(false); icon.focus(); } });

  function paintNow() {
    var t = TR[cur];
    $('#vb-title').textContent = t.t; $('#vb-artist').textContent = t.a; $('#vb-album').textContent = t.al; t1.textContent = mmss(t.d);
    seek.setAttribute('aria-valuemax', String(t.d));
  }
  function paintBar() {
    var d = TR[cur].d; prog.style.width = (p * 100) + '%'; thumb.style.left = (p * 100) + '%'; t0.textContent = mmss(p * d); seek.setAttribute('aria-valuenow', String(Math.round(p * d)));
  }
  function paintPlay() {
    pp.setAttribute('aria-pressed', String(playing)); pp.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    var ic = $('#vb-pp-ico'); ic.setAttribute('d', playing ? PAUSE : PLAY);
    if (playing) { ic.setAttribute('stroke', 'currentColor'); ic.setAttribute('fill', 'none'); } else { ic.setAttribute('fill', 'currentColor'); ic.setAttribute('stroke', 'none'); }
    rec.style.animationPlayState = playing && !APP.paused ? '' : 'paused'; crackle();
  }
  function go(i) { cur = (i + TR.length) % TR.length; p = 0; paintNow(); paintBar(); }
  function next() { go(shuffle ? Math.floor(Math.random() * TR.length) : cur + 1); }
  pp.addEventListener('click', function () { playing = !playing; snd('clunk'); if (playing) snd('spinup'); paintPlay(); });
  $('#vb-next').addEventListener('click', function () { snd('tick'); next(); });
  $('#vb-prev').addEventListener('click', function () { snd('tick'); if (p * TR[cur].d > 3) { p = 0; paintBar(); } else go(cur - 1); });
  [['#vb-shuf', function () { shuffle = !shuffle; return shuffle; }], ['#vb-rep', function () { repeat = !repeat; return repeat; }]].forEach(function (x) {
    var b = $(x[0]); b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(x[1]())); snd('swtch'); });
  });
  $('#vb-heart').addEventListener('click', function (e) { var b = e.currentTarget; b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); snd('tick'); });
  $('#vb-dev').addEventListener('click', function (e) { var b = e.currentTarget; b.classList.toggle('tap'); snd('tick'); });

  function slider(el, get, set, fire) {
    var drag = false;
    function at(e) { var r = el.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); }
    el.addEventListener('pointerdown', function (e) { drag = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} set(at(e)); if (fire) fire(); });
    el.addEventListener('pointermove', function (e) { if (drag) set(at(e)); });
    ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { drag = false; }); });
    el.addEventListener('click', function (e) { set(at(e)); });
    el.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? .05 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -.05 : 0; if (d) { e.preventDefault(); set(Math.max(0, Math.min(1, get() + d))); } });
  }
  slider(seek, function () { return p; }, function (v) { p = v; paintBar(); }, function () { snd('tick'); });
  slider(volEl, function () { return vol; }, function (v) { vol = v; volEl.firstElementChild.style.width = v * 100 + '%'; volEl.lastElementChild.style.left = v * 100 + '%'; volEl.setAttribute('aria-valuenow', String(Math.round(v * 100))); }, function () { snd('tick'); });

  /* lists: library filters, search and queue */
  var ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function row(n, s, th, on, fn, chev) {
    var li = document.createElement('li'); if (on) li.className = 'on';
    var i = document.createElement('i'); i.className = 'th th' + th; var b = document.createElement('b'); b.textContent = n; var sp = document.createElement('span'); sp.textContent = s;
    li.append(i, b, sp); if (chev) { li.insertAdjacentHTML('beforeend', ARROW); }
    li.tabIndex = 0;
    function act() { snd('tick'); fn(li); }
    li.addEventListener('click', act); li.addEventListener('keydown', function (e) { if (e.key === 'Enter') act(); });
    return li;
  }
  function empty(t) { var li = document.createElement('li'); li.className = 'empty'; li.textContent = t; return li; }
  function playTrack(i) { go(i); playing = true; paintPlay(); drawList(); }
  var selLib = 0;
  function drawList() {
    list.textContent = '';
    $('#vb-pills').hidden = tab !== 'lib'; $('#vb-search').hidden = tab !== 'search';
    if (tab === 'lib') {
      LIB[pill].forEach(function (x, k) { list.appendChild(row(x.n, x.s, x.th, k === selLib, function () { selLib = k; playTrack(x.tr); }, true)); });
    } else if (tab === 'queue') {
      for (var k = 1; k <= 5; k++) { var i = (cur + k) % TR.length, t = TR[i]; list.appendChild(row(t.t, t.a + ' · ' + mmss(t.d), t.th, false, (function (ii) { return function () { playTrack(ii); }; })(i), false)); }
    } else {
      var q = query.trim().toLowerCase();
      if (!q) { list.appendChild(empty('Search songs, artists and albums.')); return; }
      var res = TR.map(function (t, i) { return i; }).filter(function (i) { var t = TR[i]; return (t.t + ' ' + t.a + ' ' + t.al).toLowerCase().indexOf(q) > -1; });
      if (!res.length) list.appendChild(empty('No results for “' + query.trim() + '”.'));
      res.forEach(function (i) { var t = TR[i]; list.appendChild(row(t.t, t.a + ' · ' + t.al, t.th, i === cur, function () { playTrack(i); }, false)); });
    }
  }
  APP.$$('.vp-tabs [data-tab]').forEach(function (b) { b.addEventListener('click', function () {
    tab = b.dataset.tab; APP.$$('.vp-tabs [data-tab]').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); }); snd('detent'); drawList();
    if (tab === 'search') $('#vb-q').focus({ preventScroll: true });
  }); });
  APP.$$('#vb-pills button').forEach(function (b) { b.addEventListener('click', function () {
    pill = b.dataset.p; selLib = -1; APP.$$('#vb-pills button').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); }); snd('detent'); drawList();
  }); });
  $('#vb-q').addEventListener('input', function (e) { query = e.target.value; drawList(); });
  $('#vb-search').addEventListener('submit', function (e) { e.preventDefault(); });

  var D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function clock() { var d = new Date(); $('#vb-clock').textContent = D[d.getDay()] + ' ' + d.getDate() + ' ' + M[d.getMonth()] + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  clock(); setInterval(clock, 20000);
  (function loop(now) {
    if (playing && APP.live('vinyl-bar') && !panel.hidden) {
      p += (now - last) / 1000 / TR[cur].d;
      if (p >= 1) { if (repeat) p = 0; else next(); }
      paintBar();
    }
    last = now; requestAnimationFrame(loop);
  })(last);
  APP.onView('vinyl-bar', function () { crackle(); });
  APP.onMotion(function () { paintPlay(); });
  if (window.SND) SND.onChange(function () { crackle(); });
  paintNow(); paintBar(); paintPlay(); drawList();
  // open it for the visitor once the demo step is on screen, unless they already tapped
  var done = false;
  APP.onStep('s-demo', function (stp) { if (stp.parentNode.id === 'vinyl-bar' && !done) { done = true; setTimeout(function () { if (!touched) open(true); }, APP.reduced ? 0 : 1600); } });
})();
