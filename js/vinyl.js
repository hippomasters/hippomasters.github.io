/* Vinyl Bar: a Waybar strip whose icon opens a panel styled after the real app. */
(function () {
  var $ = APP.$, icon = $('#vb-icon'), panel = $('#vb-panel'), hint = $('#vb-hint'), rec = $('#vb-record'), pp = $('#vb-pp'), prog = $('#vb-prog');
  var times = APP.$$('.vp-time > span'), TOTAL = 225, spinning = true, p = 96 / TOTAL, last = performance.now(), touched = false;
  var PAUSE = 'M8 5v14M16 5v14', PLAY = 'M7 4.500v15l12-7.500z';
  function mmss(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function open(o) {
    panel.hidden = !o; icon.setAttribute('aria-expanded', String(o));
    hint.textContent = o ? 'Tap the icon again to close the panel.' : 'Tap the vinyl icon in the bar.';
  }
  icon.addEventListener('click', function () { touched = true; open(panel.hidden); });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { open(false); icon.focus(); } });
  pp.addEventListener('click', function () {
    spinning = !spinning; pp.setAttribute('aria-pressed', String(spinning)); pp.setAttribute('aria-label', spinning ? 'Pause' : 'Play');
    var ic = $('#vb-pp-ico'); ic.setAttribute('d', spinning ? PAUSE : PLAY);
    if (spinning) { ic.setAttribute('stroke', 'currentColor'); ic.setAttribute('fill', 'none'); } else { ic.setAttribute('fill', 'currentColor'); ic.setAttribute('stroke', 'none'); }
    rec.style.animationPlayState = spinning ? '' : 'paused';
  });
  $('#vb-heart').addEventListener('click', function (e) { var b = e.currentTarget; b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
  APP.$$('#vb-list li').forEach(function (li) { li.addEventListener('click', function () { APP.$$('#vb-list li').forEach(function (x) { x.classList.toggle('on', x === li); }); }); });
  function clock() { var d = new Date(); $('#vb-clock').textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  clock(); setInterval(clock, 20000);
  function paint() { prog.style.width = (p * 100) + '%'; times[0].textContent = mmss(p * TOTAL); times[1].textContent = mmss(TOTAL); }
  (function loop(now) {
    if (spinning && APP.live('vinyl-bar') && !panel.hidden) { p = (p + (now - last) / 1000 / TOTAL) % 1; paint(); }
    last = now; requestAnimationFrame(loop);
  })(last);
  paint(); window.__vbReset = function () { p = 0; paint(); };
  // open it for the visitor once the demo step is on screen, unless they already tapped
  var done = false;
  APP.onStep('s-demo', function (stp) { if (stp.parentNode.id === 'vinyl-bar' && !done) { done = true; setTimeout(function () { if (!touched) open(true); }, APP.reduced ? 0 : 1800); } });
})();
/* transport buttons: shuffle and repeat toggle, previous and next restart the track */
(function () {
  var b = document.querySelectorAll('.vp-ctl button:not(.pp)');
  if (b.length < 4) return;
  [b[0], b[3]].forEach(function (x) { x.setAttribute('aria-pressed', 'false'); x.addEventListener('click', function () { x.setAttribute('aria-pressed', String(x.getAttribute('aria-pressed') !== 'true')); }); });
  [b[1], b[2]].forEach(function (x) { x.addEventListener('click', function () { if (window.__vbReset) window.__vbReset(); x.classList.add('tap'); setTimeout(function () { x.classList.remove('tap'); }, 200); }); });
})();
