/* Vinyl Bar mock: a Waybar strip whose icon opens the panel. */
(function () {
  var $ = APP.$, icon = $('#vb-icon'), panel = $('#vb-panel'), hint = $('#vb-hint'), rec = $('#vb-record'), pp = $('#vb-pp'), prog = $('#vb-prog');
  var spinning = true, p = 0.18, last = performance.now();
  function open(o) {
    panel.hidden = !o; icon.setAttribute('aria-expanded', String(o));
    hint.textContent = o ? 'Tap the icon in the bar to close the panel.' : 'Tap the vinyl icon in the bar.';
  }
  icon.addEventListener('click', function () { open(panel.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { open(false); icon.focus(); } });
  pp.addEventListener('click', function () {
    spinning = !spinning; pp.textContent = spinning ? 'Pause' : 'Play'; pp.setAttribute('aria-pressed', String(spinning));
    rec.style.animationPlayState = spinning ? '' : 'paused';
  });
  function clock() { var d = new Date(); $('#vb-clock').textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  clock(); setInterval(clock, 20000);
  (function loop(now) {
    if (spinning && APP.moving() && !panel.hidden) { p = (p + (now - last) / 200000) % 1; prog.style.width = (p * 100) + '%'; }
    last = now; requestAnimationFrame(loop);
  })(last);
  prog.style.width = (p * 100) + '%';
})();
