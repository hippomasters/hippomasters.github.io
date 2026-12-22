/* A pixel cat drawn in code. Walks the page, perches on the section you are reading, follows the cursor, sleeps when idle, and can be petted. */
(function () {
  var cv = document.getElementById('cat'), ctx = cv.getContext('2d'), hearts = document.getElementById('hearts');
  var FUR = '#e8994a', DARK = '#b3622a', BELLY = '#f6dcb4', EYE = '#1b1209', NOSE = '#d1566b';
  function px(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }

  // poses face right in a 32x24 pixel grid; feet rest on y = 24
  function drawCat(pose, f, look, t) {
    ctx.clearRect(0, 0, 32, 24);
    var wag = Math.round(Math.sin(t / 260) * 1.2);
    if (pose === 'walk') {
      var ph = f % 4, bob = (ph === 1 || ph === 3) ? -1 : 0;
      // tail
      px(5, 9 + bob, 2, 2, FUR); px(4, 7 + bob, 2, 3, FUR); px(4, 6 + bob, 2, 1, DARK);
      // legs (far pair darker)
      var a = [0, 1, 0, -1][ph], b = [0, -1, 0, 1][ph];
      px(9 + a, 17, 2, 7 - 0, DARK); px(18 - a, 17, 2, 7, DARK);
      px(7 + b, 17, 2, 7, FUR); px(20 - b, 17, 2, 7, FUR);
      px(6, 10 + bob, 16, 8, FUR); px(8, 16 + bob, 12, 2, BELLY);
      px(9, 11 + bob, 2, 3, DARK); px(13, 11 + bob, 2, 3, DARK); px(17, 11 + bob, 2, 3, DARK);
      head(20, 5 + bob, look, false);
    } else if (pose === 'sit' || pose === 'pet') {
      var happy = pose === 'pet';
      // tail curls on floor
      px(2, 22, 8, 2, FUR); px(1, 21, 2, 2, FUR); px(1 + (wag > 0 ? 0 : 0), 20, 1, 1, DARK);
      px(8, 13, 9, 11, FUR); px(7, 18, 3, 6, DARK);
      px(14, 9, 6, 15, FUR); px(16, 13, 3, 11, BELLY);
      px(18, 21, 2, 3, FUR); px(15, 21, 2, 3, DARK);
      head(14, 2, look, happy);
    } else if (pose === 'sleep') {
      px(4, 15, 20, 9, FUR); px(6, 14, 14, 2, FUR);
      px(7, 15, 2, 4, DARK); px(11, 15, 2, 4, DARK); px(15, 15, 2, 4, DARK);
      px(2, 20, 6, 3, FUR); px(1, 21, 2, 2, DARK);
      // head tucked
      px(19, 16, 9, 8, FUR); px(20, 14, 2, 3, FUR); px(26, 14, 2, 3, FUR); px(21, 14, 1, 1, NOSE);
      px(21, 20, 2, 1, EYE); px(25, 20, 2, 1, EYE); px(24, 22, 1, 1, NOSE);
      px(19, 22, 9, 2, BELLY);
      ctx.fillStyle = '#a2b0ba'; var z = Math.floor(t / 700) % 3;
      px(26, 9 - z, 3, 1, '#a2b0ba'); px(28, 10 - z, 1, 1, '#a2b0ba'); px(26, 11 - z, 3, 1, '#a2b0ba');
      if (z > 0) { px(22, 6 - z, 2, 1, '#74838e'); px(23, 7 - z, 1, 1, '#74838e'); px(22, 8 - z, 2, 1, '#74838e'); }
    } else if (pose === 'jump') {
      px(4, 9, 2, 2, FUR); px(3, 7, 2, 3, FUR); px(3, 6, 2, 1, DARK);
      px(6, 9, 16, 7, FUR); px(8, 15, 12, 1, BELLY);
      px(6, 15, 3, 6, FUR); px(10, 16, 2, 3, DARK); px(18, 16, 2, 3, DARK); px(20, 14, 5, 2, FUR);
      head(20, 4, look, false);
    }
  }
  function head(x, y, look, happy) {
    px(x, y + 2, 9, 7, FUR); px(x + 1, y + 1, 7, 1, FUR);
    px(x + 1, y - 1, 2, 3, FUR); px(x + 6, y - 1, 2, 3, FUR); px(x + 2, y, 1, 1, NOSE); px(x + 6, y, 1, 1, NOSE);
    px(x + 3, y + 1, 1, 1, DARK); px(x + 5, y + 1, 1, 1, DARK);
    var lx = Math.max(-1, Math.min(1, look)) ;
    if (happy) { px(x + 1, y + 4, 2, 1, EYE); px(x + 5, y + 4, 2, 1, EYE); px(x, y + 3, 1, 1, EYE); }
    else { px(x + 2 + (lx > 0 ? 1 : 0), y + 3, 1, 2, EYE); px(x + 6 + (lx > 0 ? 0 : (lx < 0 ? -1 : 0)), y + 3, 1, 2, EYE); }
    px(x + 4, y + 5, 2, 1, NOSE); px(x + 8, y + 5, 1, 1, '#f3e6d0'); px(x + 3, y + 7, 4, 2, BELLY);
  }

  // ---- behaviour ----
  var S = { x: innerWidth - 200, y: 0, vx: 0, dir: 1, mode: 'sit', since: 0, target: null, perch: null, jump: null, lastAct: performance.now(), mx: -1, my: -1, mt: 0, petUntil: 0, nextWander: 0 };
  var perches = APP.$$('[data-perch]');
  /* the cat lives on the header bar, in the gap between the name and the links, so it is never over text */
  var bar = document.getElementById('top-bar'), brand = APP.$('.brand'), navEl = APP.$('#top-nav'), tools = APP.$('.tools');
  function dims() { var m = innerWidth < 760; return { W: m ? 48 : 64, H: m ? 36 : 48, sp: m ? 40 : 60 }; }
  function floorY() { var d = dims(); return bar.getBoundingClientRect().bottom - d.H + 1; }
  function gap() {
    var d = dims(), a = brand.getBoundingClientRect().right + 14, nv = navEl.getBoundingClientRect(), tl = tools.getBoundingClientRect();
    var b = (nv.width > 0 ? nv.left : tl.left) - d.W - 14;
    if (b < a) b = a; return [a, b];
  }
  function pickPerch() { return null; } // the cat stays on the floor, bottom-right, clear of content
  function pickPerchUnused() {
    var d = dims(), best = null, bd = 1e9;
    if (S.perch) { var rr = S.perch.getBoundingClientRect(); if (rr.top > 70 && rr.top < innerHeight - d.H - 24 && rr.height > 60) return S.perch; }
    perches.forEach(function (p) {
      var r = p.getBoundingClientRect();
      if (r.top > 70 && r.top < innerHeight - d.H - 24 && r.bottom > r.top + 60) { var dd = Math.abs(r.top - innerHeight * .42); if (dd < bd) { bd = dd; best = p; } }
    });
    return best;
  }
  function range(p) {
    var d = dims();
    if (!p) return gap();
    var r = p.getBoundingClientRect(), l = r.left + 8;
    if (innerWidth > 1000 && !p.classList.contains('lattice')) l = r.left + r.width * 0.55; // keep clear of the left-hand text
    return [Math.max(8, l), Math.min(innerWidth - d.W - 8, r.right - d.W - 8)];
  }
  function act() { S.lastAct = performance.now(); if (S.mode === 'sleep') { S.mode = 'sit'; S.since = performance.now(); } }
  addEventListener('pointermove', function (e) { S.mx = e.clientX; S.my = e.clientY; S.mt = performance.now(); if (e.pointerType !== 'touch') act(); });
  addEventListener('scroll', function () { S.lastAct = performance.now(); }, { passive: true });
  addEventListener('keydown', act);

  function pet() {
    act(); S.mode = 'pet'; S.petUntil = performance.now() + 1600; S.vx = 0;
    var d = dims();
    for (var i = 0; i < 3; i++) setTimeout(function () {
      var h = document.createElement('i'); h.className = 'heart';
      h.style.left = (S.x + d.W * .5 + (Math.random() * 40 - 20)) + 'px'; h.style.top = (S.y + 6) + 'px';
      hearts.appendChild(h); setTimeout(function () { h.remove(); }, 1200);
    }, i * 160);
  }
  cv.addEventListener('click', pet);
  cv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pet(); } });

  var last = performance.now(), frame = 0, ft = 0;
  function targetY(p) {
    var d = dims(); return p ? p.getBoundingClientRect().top - d.H + 4 : floorY();
  }
  function tick(now) {
    var dt = Math.min(64, now - last); last = now;
    var d = dims(), moving = APP.moving();
    cv.style.width = d.W + 'px'; cv.style.height = d.H + 'px';
    if (!moving) { S.mode = S.mode === 'pet' && now < S.petUntil ? 'pet' : 'sit'; }
    // choose perch
    if (moving && !S.jump) {
      var np = pickPerch();
      if (np !== S.perch) {
        S.perch = np; var r = range(np), ty = targetY(np);
        S.jump = { t0: now, y0: S.y, x0: S.x, x1: Math.max(r[0], Math.min(r[1], S.x)), dur: 650 };
        S.mode = 'jump';
      }
    }
    var wantY = moving ? targetY(S.perch) : floorY();
    if (S.jump) {
      var p = Math.min(1, (now - S.jump.t0) / S.jump.dur), e = p * p * (3 - 2 * p);
      S.x = S.jump.x0 + (S.jump.x1 - S.jump.x0) * e;
      S.y = S.jump.y0 + (wantY - S.jump.y0) * e - Math.sin(p * Math.PI) * 60;
      if (p >= 1) { S.jump = null; S.mode = 'sit'; S.since = now; }
    } else {
      S.y = wantY;
      var r2 = range(moving ? S.perch : null);
      // cursor follow
      var mouseLive = now - S.mt < 3500 && S.mx >= 0;
      var cx = S.x + d.W / 2;
      if (S.mode === 'pet') { if (now > S.petUntil) { S.mode = 'sit'; S.since = now; } }
      else if (S.mode === 'sleep') { /* stays */ }
      else if (moving) {
        if (mouseLive && S.mx > r2[0] - 100 && S.mx < r2[1] + d.W + 100) S.target = Math.max(r2[0], Math.min(r2[1], S.mx - d.W / 2 - (S.mx > cx ? 70 : -70)));
        else if (now > S.nextWander && S.mode !== 'walk') { S.target = r2[0] + Math.random() * (r2[1] - r2[0]); S.nextWander = now + 4000 + Math.random() * 5000; }
        if (S.target != null) {
          var dx = S.target - S.x;
          if (Math.abs(dx) > 6) { S.mode = 'walk'; S.dir = dx > 0 ? 1 : -1; S.x += S.dir * d.sp * dt / 1000; }
          else { S.target = null; S.mode = 'sit'; S.since = now; }
        }
        S.x = Math.max(r2[0], Math.min(r2[1], S.x));
        if (S.mode === 'sit' && now - S.lastAct > 18000) S.mode = 'sleep';
      }
    }
    ft += dt; if (ft > 120) { ft = 0; frame++; }
    var look = S.mx < 0 ? 0 : (S.mx > S.x + d.W / 2 ? 1 : -1);
    var pose = S.mode === 'walk' ? 'walk' : S.mode;
    var facing = S.mode === 'walk' ? S.dir : (S.mx >= 0 && S.mode !== 'sleep' ? look || S.dir : S.dir);
    ctx.save();
    if (facing < 0) { ctx.translate(32, 0); ctx.scale(-1, 1); }
    drawCat(pose, frame, 1, now);
    ctx.restore();
    cv.style.transform = 'translate3d(' + Math.round(S.x) + 'px,' + Math.round(S.y) + 'px,0)';
    requestAnimationFrame(tick);
  }
  // toggle
  var btn = document.getElementById('cat-btn');
  function setCat(on) { document.body.classList.toggle('nocat', !on); btn.setAttribute('aria-pressed', String(on)); btn.classList.toggle('off', !on); try { localStorage.setItem('cat', on ? '1' : '0'); } catch (e) {} }
  btn.addEventListener('click', function () { setCat(document.body.classList.contains('nocat')); });
  try { if (localStorage.getItem('cat') === '0') setCat(false); } catch (e) {}
  S.x = gap()[0] + 20; S.y = floorY();
  requestAnimationFrame(tick);
})();
