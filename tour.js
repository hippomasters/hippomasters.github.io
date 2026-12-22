/* Desk cat companion: roams along the top edge of the project you are looking at, wanders, grooms and naps.
   If you linger on a project without touching it, the cat shows its main control once with a two-word hint.
   It never asks anything and never moves the page. The paw button in the top bar hides or shows it. */
(function () {
  var $ = C.$, $$ = C.$$, el = C.el;
  if (/[?&](static|only|probe)/.test(location.search)) return;
  var reduced = function () { return D.reduced() || C.paused(); };

  /* ---- pixel art: sit, paw, walk (two frames), sleep ---- */
  var wrap = el('div', 'guide'), cv = el('canvas'), bub = el('div', 'g-bub tip');
  cv.width = 32; cv.height = 24; cv.title = 'Pet the cat'; cv.setAttribute('role', 'button'); cv.setAttribute('tabindex', '0'); cv.setAttribute('aria-label', 'Desk cat. Press to pet it');
  bub.setAttribute('aria-live', 'polite'); bub.hidden = true;
  var hearts = el('div', 'g-hearts'); hearts.setAttribute('aria-hidden', 'true');
  wrap.append(bub, cv, hearts); document.body.appendChild(wrap);
  var cx = cv.getContext('2d'), FUR = '#e8994a', DK = '#b3622a', BEL = '#f6dcb4', EYE = '#1b1209', NOSE = '#d1566b';
  function p(x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(x, y, w, h); }
  var pose = 'sit', frame = 0;
  function draw() {
    cx.clearRect(0, 0, 32, 24);
    if (pose === 'walk') {
      var s = frame % 2;
      p(1, 9, 4, 2, FUR); p(0, 7, 2, 3, FUR); p(4, 10, 16, 8, FUR); p(6, 10, 2, 5, DK); p(10, 10, 2, 5, DK); p(14, 10, 2, 5, DK); p(6, 16, 12, 2, BEL);
      p(5 + s, 18, 2, 5, DK); p(9 - s, 18, 2, 5, FUR); p(14 + s, 18, 2, 5, DK); p(17 - s, 18, 2, 5, FUR);
      var x = 19, y = 5; p(x, y + 2, 9, 7, FUR); p(x + 1, y - 1, 2, 3, FUR); p(x + 6, y - 1, 2, 3, FUR); p(x + 2, y, 1, 1, NOSE); p(x + 6, y, 1, 1, NOSE);
      p(x + 5, y + 4, 1, 2, EYE); p(x + 8, y + 4, 1, 2, EYE); p(x + 8, y + 6, 1, 1, NOSE); p(x + 4, y + 7, 5, 2, BEL);
    } else if (pose === 'sleep') {
      p(4, 15, 20, 9, FUR); p(6, 14, 14, 2, FUR); p(7, 15, 2, 4, DK); p(11, 15, 2, 4, DK); p(15, 15, 2, 4, DK);
      p(2, 20, 6, 3, FUR); p(1, 21, 2, 2, DK); p(19, 16, 9, 8, FUR); p(20, 14, 2, 3, FUR); p(26, 14, 2, 3, FUR); p(21, 14, 1, 1, NOSE);
      p(21, 20, 2, 1, EYE); p(25, 20, 2, 1, EYE); p(24, 22, 1, 1, NOSE); p(19, 22, 9, 2, BEL);
      var z = Math.floor(frame / 6) % 3; p(26, 10 - z, 3, 1, '#9aa9b3'); p(28, 11 - z, 1, 1, '#9aa9b3'); p(26, 12 - z, 3, 1, '#9aa9b3');
    } else {
      var paw = pose === 'paw', happy = pose === 'happy';
      p(2, 22, 8, 2, FUR); p(1, 21, 2, 2, FUR); p(8, 13, 9, 11, FUR); p(7, 18, 3, 6, DK); p(14, 9, 6, 15, FUR); p(16, 13, 3, 11, BEL);
      if (paw) { p(20, 12, 6, 2, FUR); p(25, 11, 2, 2, BEL); } else p(18, 21, 2, 3, FUR);
      p(15, 21, 2, 3, DK);
      var a = 14, b = 2; p(a, b + 2, 9, 7, FUR); p(a + 1, b + 1, 7, 1, FUR); p(a + 1, b - 1, 2, 3, FUR); p(a + 6, b - 1, 2, 3, FUR); p(a + 2, b, 1, 1, NOSE); p(a + 6, b, 1, 1, NOSE);
      if (happy) { p(a + 1, b + 4, 2, 1, EYE); p(a + 5, b + 4, 2, 1, EYE); } else { p(a + 2, b + 3, 1, 2, EYE); p(a + 6, b + 3, 1, 2, EYE); }
      p(a + 4, b + 5, 2, 1, NOSE); p(a + 3, b + 7, 4, 2, BEL);
    }
  }

  /* ---- where the cat can be: the top edge of each project's main object ---- */
  function q(s) { return document.querySelector(s); }
  function click(s) { var e = typeof s === 'string' ? q(s) : s; if (e) e.click(); }
  var SPOTS = [
    { sec: '#hero', perch: '#hero .sheet', ctl: null },
    { sec: '#recorder', perch: '#recorder .mfile', ctl: null },
    { sec: '#recorder', perch: '#recorder .aq-stats', ctl: null },
    { sec: '#recorder', perch: '#recorder .chat', ctl: '#recorder .chat .chip', tip: 'Ask it something',
      show: function () { click('#recorder .chat .chip'); setTimeout(function () { click('#recorder .chat .cite'); }, 1300); } },
    { sec: '#scanner', perch: '#scanner .scan-pg', ctl: null },
    { sec: '#scanner', perch: '#scanner .ocr-out', ctl: '#ocr-read', tip: 'Watch it read', show: function () { click('#ocr-read'); } },
    { sec: '#scanner', perch: '#scanner .carts', ctl: null },
    { sec: '#scanner', perch: '#scanner .acc-row', ctl: null },
    { sec: '#station', perch: '#station .bs', ctl: null },
    { sec: '#station', perch: '#station .phone', ctl: null },
    { sec: '#station', perch: '#station .mapbox', ctl: '#dmap', tip: 'Tap a station',
      show: function () { var pins = $$('#dmap .pin'); if (pins.length) pins[Math.floor(pins.length / 2)].dispatchEvent(new MouseEvent('click', { bubbles: true })); } },
    { sec: '#station', perch: '#station .air-chart .paper-box', ctl: null },
    { sec: '#vinyl', perch: '#vinyl .monitor', ctl: '#vb-icon', tip: 'Open the panel', show: function () { var pn = q('#vb-panel'); if (pn && pn.hidden) click('#vb-icon'); } },
    { sec: '#keys', perch: '#keys .laptop', ctl: '#sw', tip: 'Pick a colour', show: function () { var s = $$('#sw button'); if (s[2]) s[2].click(); } },
    { sec: '#ask', perch: '#ask-form', ctl: '#ask-samples', tip: 'Ask about my work', show: function () { click('#ask-samples button'); } },
    { sec: '#ask', perch: '#ask .card-out', ctl: '#ask-samples', tip: 'Ask about my work', show: function () { click('#ask-samples button'); } }
  ];
  SPOTS.forEach(function (s) { s.el = q(s.perch); s.secEl = q(s.sec); });
  SPOTS = SPOTS.filter(function (s) { return s.el && s.secEl; });
  var touched = {}; /* sections the visitor already used */
  SPOTS.forEach(function (s) { s.secEl.addEventListener('pointerdown', function (e) { if (e.isTrusted) touched[s.sec] = true; }, true); });

  var CW = 96, CH = 72, HB = function () { var t = q('.top'); return t ? Math.max(0, t.getBoundingClientRect().bottom) : 0; };
  function visible(s) { var r = s.el.getBoundingClientRect(); return r.top > HB() + CH - 10 && r.top < innerHeight - 40 && r.width > 200; }
  function pick() { var best = null, bd = 1e9; SPOTS.forEach(function (s) { if (!visible(s)) return; var r = s.el.getBoundingClientRect(), d = Math.abs(r.top - innerHeight * .38) - (s.ctl && !S.shown[s.sec] ? 160 : 0); if (d < bd) { bd = d; best = s; } }); return best; }

  /* ---- behaviour ---- */
  var S = { spot: null, x: innerWidth - 160, tx: null, mode: 'sit', until: 0, dwell: 0, hidden: false, last: performance.now(), shown: {}, busy: false };
  try { S.hidden = localStorage.getItem('c-cat') === 'off'; } catch (e) {}
  function range(s) { var r = s.el.getBoundingClientRect(); return [Math.max(8, r.left + 6), Math.min(innerWidth - CW - 8, r.right - CW - 6)]; }
  function tip(t) { bub.textContent = t; bub.hidden = false; clearTimeout(tip.t); tip.t = setTimeout(function () { bub.hidden = true; }, 3200); }
  function set(mode, ms) { S.mode = mode; S.until = performance.now() + (ms || 0); }

  function demo(s) {
    if (S.busy || S.shown[s.sec] || touched[s.sec] || !s.ctl) return;
    var c = q(s.ctl); if (!c) return; var cr = c.getBoundingClientRect(), r = range(s);
    if (cr.bottom < HB() || cr.top > innerHeight) return;
    S.busy = true; S.shown[s.sec] = true;
    S.tx = Math.max(r[0], Math.min(r[1], cr.left + cr.width / 2 - CW / 2));
    (function wait() { if (S.tx === null || !S.spot || S.spot.sec !== s.sec) { if (S.spot && S.spot.sec === s.sec) { set('paw', 900); tip(s.tip); if (window.Snd) Snd.play('meow'); setTimeout(function () { if (!touched[s.sec]) s.show(); S.busy = false; }, 700); } else S.busy = false; return; } setTimeout(wait, 120); })();
  }

  function tick(now) {
    var dt = Math.min(64, now - S.last); S.last = now; frame++;
    if (S.hidden) { wrap.hidden = true; return requestAnimationFrame(tick); }
    var stackIn = (function () { var st = q('#stack'); if (!st) return false; var r = st.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; })();
    var sp = stackIn ? null : pick();
    if (!sp) { wrap.hidden = true; S.spot = null; S.busy = false; return requestAnimationFrame(tick); }
    wrap.hidden = false;
    if (sp !== S.spot) {                   /* arrived on a new project: land at the near end, then look around */
      var r0 = range(sp); S.x = S.spot ? Math.max(r0[0], Math.min(r0[1], S.x)) : r0[1]; S.spot = sp; S.dwell = now; S.tx = null; set('sit', 900); S.busy = false;
    }
    var r = range(sp), ed = sp.el.getBoundingClientRect();
    if (S.mode === 'happy' || S.mode === 'paw') { if (now > S.until) set('sit', 1500 + Math.random() * 2500); }
    else if (S.tx !== null && !reduced()) {
      var d = S.tx - S.x, v = 0.09 * dt; if (Math.abs(d) <= v) { S.x = S.tx; S.tx = null; set('sit', 1800 + Math.random() * 3000); } else { S.x += Math.sign(d) * v; S.mode = 'walk'; wrap.classList.toggle('left', d < 0); }
    } else if (now > S.until) {
      var idle = now - S.dwell, still = now - (S.act || 0), roll = Math.random();
      if (still > 30000 && S.mode !== 'sleep') set('sleep', 1e9);
      else if (S.mode !== 'sleep') {
        if (!S.busy && idle > 6000 && !S.shown[sp.sec] && !touched[sp.sec] && sp.ctl) demo(sp);
        else if (roll < .55) S.tx = r[0] + Math.random() * (r[1] - r[0]);
        else if (roll < .75) set('paw', 800);
        else set('sit', 2000 + Math.random() * 3000);
      }
    }
    if (reduced()) { S.tx = null; if (S.mode === 'walk') S.mode = 'sit'; }
    S.x = Math.max(r[0], Math.min(r[1], S.x));
    pose = S.mode === 'walk' ? 'walk' : S.mode;
    if (frame % (pose === 'walk' ? 8 : 1) === 0 || pose !== 'walk') draw();
    wrap.style.transform = 'translate(' + Math.round(S.x) + 'px,' + Math.round(ed.top - CH + 10) + 'px)';
    wrap.classList.toggle('flip', S.x < innerWidth / 2);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* any visitor movement wakes it */
  ['scroll', 'pointermove', 'keydown'].forEach(function (e) { addEventListener(e, function () { S.act = performance.now(); if (S.mode === 'sleep') set('sit', 1200); }, { passive: true }); });

  /* pet */
  function pet() { set('happy', 1600); S.tx = null; if (window.Snd) Snd.play('meow');
    for (var i = 0; i < 3; i++) setTimeout(function () { var h = el('i', 'heart'); h.style.left = (30 + Math.random() * 36) + 'px'; hearts.appendChild(h); setTimeout(function () { h.remove(); }, 1200); }, i * 160); }
  cv.addEventListener('click', pet);
  cv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pet(); } });

  /* paw button: hide or show the cat */
  var tools = q('.tools');
  if (tools) {
    var b = el('button', 'tool press'); b.type = 'button'; b.id = 't-tour'; b.title = 'Desk cat';
    b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="6" cy="10" r="2.2"/><circle cx="10" cy="6.5" r="2.2"/><circle cx="14" cy="6.5" r="2.2"/><circle cx="18" cy="10" r="2.2"/></g></svg>'; // static icon markup
    function ui() { b.setAttribute('aria-pressed', String(!S.hidden)); b.setAttribute('aria-label', S.hidden ? 'Show the desk cat' : 'Hide the desk cat'); }
    b.addEventListener('click', function () { S.hidden = !S.hidden; try { localStorage.setItem('c-cat', S.hidden ? 'off' : 'on'); } catch (e) {} ui(); if (window.Snd) Snd.play('switch'); });
    ui(); tools.insertBefore(b, tools.firstChild);
  }
  window.__cat = S;
})();
