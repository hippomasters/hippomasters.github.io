/* PaddleOCR-VL-1.6 precision explorer. All figures are the measured results. */
(function () {
  var M = [
    { id: 'BF16', bits: 16, levels: 0, gb: 1.92, overall: 96.38, sub: [96.83, 94.84, 97.45, 87.29], sec: 6.39, x: '1.00×', ph: 563, delta: '', 
      sum: 'Reference model in BF16.', lv: 'Each weight takes 16 bits.' },
    { id: 'W8A16', bits: 8, levels: 256, gb: 1.53, overall: 96.34, sub: [96.75, 94.86, 97.42, 87.23], sec: 5.58, x: '1.11×', ph: 645, delta: '−20%',
      sum: 'Weights 20% smaller and 1.11× faster, overall score 96.34 against 96.38.', lv: 'Each weight takes 8 bits: 256 levels, same score.' },
    { id: 'W4A16', bits: 4, levels: 16, gb: 1.33, overall: 93.74, sub: [96.03, 91.54, 93.65, 86.97], sec: 5.34, x: '1.16×', ph: 674, delta: '−31%',
      sum: 'Weights 31% smaller and 1.16× faster, text at 96.03.', lv: 'Each weight takes 4 bits: 16 levels in groups of 128.' }
  ];
  var NAMES = ['Text', 'Tables', 'Formulas', 'Reading order'];
  var $ = APP.$, cur = 0;
  var dots = $('#pd-dots');
  var MIN = 86, MAX = 98;
  NAMES.forEach(function (n, r) {
    var li = document.createElement('li');
    li.innerHTML = '<span>' + n + '</span><div class="rail">' + M.map(function (m, i) {
      return '<i data-i="' + i + '" style="left:' + ((m.sub[r] - MIN) / (MAX - MIN) * 100) + '%" title="' + m.id + ' ' + m.sub[r].toFixed(2) + '"></i>';
    }).join('') + '</div><b></b>';
    dots.appendChild(li);
  });

  var fcv = $('#pd-field'), fctx = fcv.getContext('2d'), fshown = 0;
  function drawField(levelsT) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), r = fcv.getBoundingClientRect();
    if (!r.width) return;
    fcv.width = r.width * dpr; fcv.height = r.height * dpr; fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var W = r.width, H = r.height, L = M[cur].levels;
    fctx.clearRect(0, 0, W, H);
    function f(x) { return .5 + .32 * Math.sin(x * 7.5 + 1) + .14 * Math.sin(x * 19 + 2); }
    function path(q) {
      fctx.beginPath();
      for (var px = 0; px <= W; px += 1) {
        var x = px / W, v = f(x); if (q && L) v = Math.round(v * (L - 1)) / (L - 1);
        var y = H - 8 - v * (H - 16); px ? fctx.lineTo(px, y) : fctx.moveTo(px, y);
      }
    }
    fctx.lineWidth = 1.5; fctx.strokeStyle = 'rgba(214,228,238,.35)'; path(false); fctx.stroke();
    if (L) {
      fctx.strokeStyle = 'rgba(214,228,238,.07)'; fctx.lineWidth = 1;
      for (var i = 0; i < L && L <= 16; i++) { var y = H - 8 - i / (L - 1) * (H - 16); fctx.beginPath(); fctx.moveTo(0, y); fctx.lineTo(W, y); fctx.stroke(); }
    }
    fctx.strokeStyle = '#ffb347'; fctx.lineWidth = 2; path(true); fctx.stroke();
  }

  var tween = null;
  function num(el, to, dec) {
    var from = parseFloat(el.textContent) || to, st = performance.now(), tok = (el._tok = (el._tok || 0) + 1);
    if (APP.reduced || from === to) { el.textContent = to.toFixed(dec); return; }
    (function step() {
      if (el._tok !== tok) return;
      var p = Math.max(0, Math.min(1, (performance.now() - st) / 600)), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (from + (to - from) * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    })();
    setTimeout(function () { if (el._tok === tok) el.textContent = to.toFixed(dec); }, 700);
  }
  function set(i) {
    cur = i; var m = M[i];
    document.querySelectorAll('#pd-seg input').forEach(function (r) { r.checked = (+r.value === i); });
    var rg = $('#pd-range'); rg.value = i; rg.setAttribute('aria-valuetext', m.bits + ' bits per weight, ' + m.id);
    num($('#pd-gb'), m.gb, 2); num($('#pd-overall'), m.overall, 2); num($('#pd-sec'), m.sec, 2);
    $('#pd-delta').textContent = m.delta; $('#pd-x').textContent = m.x; $('#pd-ph').textContent = m.ph;
    $('#pd-bar').style.width = (m.gb / 1.92 * 100) + '%';
    $('#pd-sum').textContent = m.sum; $('#pd-levels').textContent = m.lv;
    APP.$$('li', dots).forEach(function (li, r) {
      APP.$$('i', li).forEach(function (d, k) { d.classList.toggle('on', k === i); });
      li.querySelector('b').textContent = m.sub[r].toFixed(2);
    });
    $('#pd-page').style.setProperty('--d', (m.sec * .55).toFixed(2) + 's');
    pktPeriod = m.sec * 0.55 * 1000;
    drawField();
  }
  document.querySelectorAll('#pd-seg input').forEach(function (r) { r.addEventListener('change', function () { set(+r.value); }); });
  $('#pd-range').addEventListener('input', function (e) { set(+e.target.value); });

  // runway width -> animation travel
  function runway() { var rw = $('.runway'); $('#pd-page').style.setProperty('--run', (rw.clientWidth) + 'px'); }
  // pipeline packet
  var packet = $('#pd-packet'), stages = APP.$$('#pd-flow li'), flow = $('.flow'), pktPeriod = 3500, pktT = 0, last = performance.now();
  function pkt(now) {
    var dt = now - last; last = now;
    var wide = flow.clientWidth;
    if (APP.moving()) pktT = (pktT + dt / pktPeriod) % 1;
    else pktT = .99;
    var x = pktT * (wide - 10);
    packet.style.transform = 'translateX(' + x + 'px)';
    var s = Math.min(3, Math.floor(pktT * 4));
    stages.forEach(function (li, k) { li.classList.toggle('hot', k === s); });
    requestAnimationFrame(pkt);
  }
  window.addEventListener('resize', function () { runway(); drawField(); });
  runway(); set(0); requestAnimationFrame(pkt);
  window.addEventListener('load', function () { runway(); drawField(); });
})();
