/* Vinyl Bar: a small desktop with a Waybar strip. The vinyl icon opens a panel styled after the real app. */
(function () {
  var $ = C.$, $$ = C.$$, el = C.el;
  var TR = [
    { t: 'Paper Lanterns', a: 'Juniper Vale', al: 'Low Tide Hours', len: 225, c: '#c9703c' },
    { t: 'Salt and Static', a: 'Juniper Vale', al: 'Low Tide Hours', len: 201, c: '#4a7a8c' },
    { t: 'Late Bus Home', a: 'Marlow Quay', al: 'Night Shifts', len: 187, c: '#6b5b95' },
    { t: 'Kettle Weather', a: 'Ora Finch', al: 'Sunday Kitchen Sessions', len: 243, c: '#d9a441' },
    { t: 'Window Seat', a: 'Marlow Quay', al: 'Night Shifts', len: 214, c: '#3d8b6e' },
    { t: 'Green Light Hum', a: 'Ora Finch', al: 'Focus Rooms', len: 198, c: '#b5475a' }
  ];
  var PL = [['Liked Songs', '248 songs', '#e8dfc6'], ['Late Night Drive', 'Playlist · 32 songs', '#3a4a7c'], ['Focus Flow', 'Playlist · 58 songs', '#8a8f94'], ['Sunday Kitchen', 'Playlist · 24 songs', '#e0c9a0'], ['Rainy Window', 'Playlist · 41 songs', '#4d6b78']];
  var icon = $('#vb-icon'), panel = $('#vb-panel'), hint = $('#vb-hint'), rec = $('#vb-record'), pp = $('#vb-pp'), prog = $('#vb-prog'), list = $('#vb-list'), seek = $('#vb-seek'), q = $('#vb-q');
  var S = { i: 0, p: 84, playing: false, shuf: false, rep: false, view: 'lib', pl: 0, touched: false, q: '' };
  function mmss(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function open(o) { panel.hidden = !o; icon.setAttribute('aria-expanded', String(o)); hint.textContent = o ? 'Press the icon again to close the panel. Space plays and pauses.' : 'Press the vinyl icon in the bar.'; Snd.play(o ? 'switch' : 'detent'); fx(); }
  function fx() { if (S.playing && !panel.hidden) Snd.crackle(); else Snd.crackleStop(); }
  icon.addEventListener('click', function () { S.touched = true; open(panel.hidden); });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { open(false); icon.focus(); } });
  function setPlaying(p) {
    var was = S.playing; S.playing = p; pp.setAttribute('aria-pressed', String(p)); pp.setAttribute('aria-label', p ? 'Pause' : 'Play'); pp.querySelector('use').setAttribute('href', p ? '#i-pause' : '#i-play');
    rec.classList.toggle('go', p); icon.classList.toggle('spin', p); if (p && !was) Snd.play('needle'); else if (!p && was) Snd.play('detent'); fx();
  }
  pp.addEventListener('click', function () { setPlaying(!S.playing); });
  function loadTrack(i, play) {
    S.i = (i + TR.length) % TR.length; S.p = 0; var t = TR[S.i]; $('#vb-t').textContent = t.t; $('#vb-a').textContent = t.a; $('#vb-al').textContent = t.al; seek.setAttribute('aria-valuemax', t.len);
    $('.vlabel').style.background = 'conic-gradient(' + t.c + ',#ffd23f,' + t.c + ')'; $('#vb-heart').setAttribute('aria-pressed', String(S.i === 0)); paint(); renderList(); if (play) setPlaying(true);
  }
  $('#vb-next').addEventListener('click', function () { Snd.play('detent'); loadTrack(S.shuf ? Math.floor(Math.random() * TR.length) : S.i + 1, S.playing); });
  $('#vb-prev').addEventListener('click', function () { Snd.play('detent'); if (S.p > 3) { S.p = 0; paint(); } else loadTrack(S.i - 1, S.playing); });
  [['#vb-shuf', 'shuf'], ['#vb-rep', 'rep']].forEach(function (x) { $(x[0]).addEventListener('click', function (e) { S[x[1]] = !S[x[1]]; e.currentTarget.setAttribute('aria-pressed', String(S[x[1]])); Snd.play('detent'); }); });
  $('#vb-heart').addEventListener('click', function (e) { var b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Liked' : 'Not liked'); Snd.play('pop'); });
  function seekTo(e) { var r = seek.getBoundingClientRect(); S.p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * TR[S.i].len; paint(); }
  var sd = false, lp = 0; seek.addEventListener('pointerdown', function (e) { sd = true; lp = performance.now(); seek.setPointerCapture(e.pointerId); seekTo(e); Snd.play('detent'); }); seek.addEventListener('pointermove', function (e) { if (sd) seekTo(e); }); seek.addEventListener('pointerup', function () { sd = false; });
  seek.addEventListener('click', function (e) { if (performance.now() - lp > 500) { seekTo(e); Snd.play('detent'); } });
  seek.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0; if (d) { e.preventDefault(); S.p = Math.max(0, Math.min(TR[S.i].len, S.p + d)); paint(); } });
  function paint() { var L = TR[S.i].len; prog.style.width = (S.p / L * 100) + '%'; $('#vb-tc').textContent = mmss(S.p); $('.vp-time span:last-child').textContent = mmss(L); seek.setAttribute('aria-valuenow', Math.floor(S.p)); }
  var last = performance.now(); (function loop() { var now = performance.now(); if (S.playing && !panel.hidden) { S.p += (now - last) / 1000; if (S.p >= TR[S.i].len) { if (S.rep) S.p = 0; else loadTrack(S.shuf ? Math.floor(Math.random() * TR.length) : S.i + 1, true); } paint(); } last = now; setTimeout(loop, 100); })(last);

  function renderList() {
    list.textContent = ''; var v = S.view;
    if (v === 'lib') PL.forEach(function (p, k) { var b = el('button'); b.type = 'button'; if (k === S.pl) b.className = 'on'; var i = el('i'); i.style.setProperty('--cv', p[2]); var d = el('span'); d.append(el('b', null, p[0]), el('small', null, p[1])); b.append(i, d); b.addEventListener('click', function () { S.pl = k; Snd.play('pop'); $('#vb-hint').textContent = 'Opened ' + p[0] + '.'; renderList(); }); var li = el('li'); li.appendChild(b); list.appendChild(li); });
    else { var items = TR.map(function (t, k) { return [t, k]; }); if (v === 'search') { var f = S.q.trim().toLowerCase(); items = items.filter(function (x) { return !f || (x[0].t + ' ' + x[0].a + ' ' + x[0].al).toLowerCase().indexOf(f) > -1; }); } if (v === 'queue') items = items.slice(S.i + 1).concat(items.slice(0, S.i));
      if (!items.length) { var li0 = el('li'); li0.appendChild(el('small', null, 'No tracks match.')); list.appendChild(li0); }
      items.forEach(function (x) { var t = x[0], b = el('button'); b.type = 'button'; if (x[1] === S.i) b.className = 'on'; var i = el('i'); i.style.setProperty('--cv', t.c); var d = el('span'); d.append(el('b', null, t.t), el('small', null, t.a + ' · ' + mmss(t.len))); b.append(i, d); b.addEventListener('click', function () { loadTrack(x[1], true); }); var li = el('li'); li.appendChild(b); list.appendChild(li); }); }
  }
  $$('.vp-tabs button').forEach(function (b) { b.addEventListener('click', function () { $$('.vp-tabs button').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); }); S.view = b.dataset.v; q.hidden = S.view !== 'search'; Snd.play('detent'); renderList(); if (S.view === 'search') q.focus(); }); });
  q.addEventListener('input', function () { S.q = q.value; renderList(); });

  /* Waybar bits */
  var TITLES = ['Terminal', 'Browser', 'Editor', 'Vinyl Bar'];
  $$('.ws button').forEach(function (b, i) { b.addEventListener('click', function () { $$('.ws button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $('#wtitle').textContent = TITLES[i]; Snd.play('key'); }); });
  function clock() { var d = new Date(); $('#vb-clock').textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); } clock(); setInterval(clock, 20000);
  $$('.pk').forEach(function (b) { b.addEventListener('click', function () { $$('.pk').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $('#pk-d').textContent = b.dataset.d; Snd.play('clunk'); }); });
  loadTrack(0, false); S.p = 84; paint(); renderList();
  addEventListener('pagehide', function () { Snd.crackleStop(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) Snd.crackleStop(); else fx(); });
})();
/* open the panel once for the visitor when the monitor first scrolls into view, unless they already pressed the icon */
(function () {
  var mon = document.querySelector('.monitor'), done = false; if (!mon) return;
  new IntersectionObserver(function (en) { if (en[0].isIntersecting && !done) { done = true; setTimeout(function () { var ic = document.getElementById('vb-icon'), p = document.getElementById('vb-panel'); if (p.hidden && !window.__vbTouched) ic.click(); }, 700); } }, { threshold: .5 }).observe(mon);
  document.getElementById('vb-icon').addEventListener('pointerdown', function () { window.__vbTouched = true; });
})();
