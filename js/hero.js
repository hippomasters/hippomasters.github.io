/* Hero: the 234 weight matrices as a lattice, redrawn at 16, 8 and 4 bits. */
(function () {
  var cv = document.getElementById('lattice'), fmtEl = document.getElementById('lat-fmt');
  var ctx = cv.getContext('2d');
  var COLS = 18, ROWS = 13; // 18 x 13 = 234
  var FORMATS = [{ name: '16-bit', levels: 0 }, { name: '8-bit', levels: 256 }, { name: '4-bit', levels: 16 }];
  var fi = 0, t0 = performance.now(), lastSwitch = t0, mx = -1, my = -1, disp = [], W = 0, H = 0, dpr = 1;
  for (var i = 0; i < COLS * ROWS; i++) disp.push(0);

  function field(c, r, t) {
    var x = c / COLS, y = r / ROWS;
    var v = Math.sin(x * 6.1 + t * .0006) * .5 + Math.sin(y * 5.3 - t * .0005 + x * 2) * .35 + Math.sin((x + y) * 9 + t * .0004) * .15;
    return (v + 1) / 2;
  }
  function quant(v, L) { return L ? Math.round(v * (L - 1)) / (L - 1) : v; }
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function mix(a, b, t) { return Math.round(a + (b - a) * t); }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    var pad = 14, cw = (W - pad * 2) / COLS, ch = (H - pad * 2) / ROWS, L = FORMATS[fi].levels;
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
      var idx = r * COLS + c, v = quant(field(c, r, t), L);
      disp[idx] += (v - disp[idx]) * (APP.moving() ? .14 : 1);
      var d = disp[idx], px = pad + c * cw, py = pad + r * ch;
      var near = mx < 0 ? 0 : Math.max(0, 1 - Math.hypot(px + cw / 2 - mx, py + ch / 2 - my) / 90);
      var k = Math.min(1, d + near * .35);
      var s = (.46 + d * .46 + near * .1);
      var w = (cw - 4) * s + 2, h = (ch - 4) * s + 2;
      ctx.fillStyle = 'rgb(' + mix(40, 255, k) + ',' + mix(52, 179, k) + ',' + mix(62, 71, k) + ')';
      var rad = L === 16 ? 2 : 4;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(px + (cw - w) / 2, py + (ch - h) / 2, w, h, rad) : ctx.rect(px + (cw - w) / 2, py + (ch - h) / 2, w, h);
      ctx.fill();
    }
  }
  function setFmt(i) {
    fi = i; fmtEl.textContent = FORMATS[i].name; lastSwitch = performance.now();
    if (!APP.moving()) draw(performance.now());
  }
  function loop(now) {
    if (APP.moving()) {
      if (now - lastSwitch > 4200) setFmt((fi + 1) % 3);
      draw(now);
    }
    requestAnimationFrame(loop);
  }
  cv.addEventListener('click', function () { setFmt((fi + 1) % 3); });
  cv.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; if (!APP.moving()) draw(performance.now()); });
  cv.addEventListener('pointerleave', function () { mx = my = -1; });
  window.addEventListener('resize', function () { resize(); draw(performance.now()); });
  APP.onMotion(function () { draw(performance.now()); });
  resize(); for (var k = 0; k < 40; k++) draw(1000); // settle
  draw(1000);
  requestAnimationFrame(loop);
})();
