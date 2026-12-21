/* OKeyLitCtl: four zones, firmware order Right, Center, Left, WASD. */
(function () {
  var $ = APP.$, NS = 'http://www.w3.org/2000/svg', svg = $('#ok-kb');
  svg.setAttribute('viewBox', '0 0 790 216');
  var ZONES = ['Right', 'Center', 'Left', 'WASD'];
  var SW = ['FF5A36', 'FFB347', '3DDC84', '2F9BFF', 'B36BFF', 'FF4FA3', 'FFFFFF'];
  var cur = ['FF5A36', '2F9BFF', '3DDC84', 'FFD23F'], sel = 0, refused = false, keys = [];
  var LET = { '1,2': 'W', '2,1': 'A', '2,2': 'S', '2,3': 'D' };
  function key(x, y, w, zone, label) {
    var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'zone'); g.dataset.z = zone;
    var r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', 32); r.setAttribute('rx', 5);
    g.appendChild(r);
    if (label) { var t = document.createElementNS(NS, 'text'); t.setAttribute('x', x + w / 2); t.setAttribute('y', y + 21); t.setAttribute('text-anchor', 'middle'); t.setAttribute('fill', '#0a0e11'); t.setAttribute('font-size', 14); t.setAttribute('font-weight', 700); t.setAttribute('font-family', 'JBMono, monospace'); t.textContent = label; g.appendChild(t); }
    svg.appendChild(g); keys.push(r); r.dataset.z = zone;
    g.addEventListener('click', function () { select(+zone); });
  }
  for (var row = 0; row < 5; row++) for (var col = 0; col < 14; col++) {
    var x = 10 + col * 44 + (row % 2) * 10, wasd = LET[row + ',' + col];
    var z = wasd ? 3 : col < 5 ? 2 : col < 10 ? 1 : 0;
    key(x, 12 + row * 40, 38, z, wasd);
  }
  for (var r2 = 0; r2 < 5; r2++) for (var c2 = 0; c2 < 3; c2++) key(650 + c2 * 44, 12 + r2 * 40, 38, 0);

  var zbox = $('#ok-zones'), swbox = $('#ok-sw'), cmd = $('#ok-cmd'), status = $('#ok-status'), vsteps = APP.$$('#ok-verify li'), timers = [];
  ZONES.forEach(function (n, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'zb'; b.dataset.i = i;
    b.innerHTML = '<span></span><code></code><i></i>'; b.firstChild.textContent = n;
    b.addEventListener('click', function () { select(i); }); zbox.appendChild(b);
  });
  SW.forEach(function (h) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sw'; b.style.background = '#' + h; b.dataset.h = h;
    b.setAttribute('aria-label', 'Colour #' + h); b.addEventListener('click', function () { setColor(h); }); swbox.appendChild(b);
  });
  var pick = document.createElement('input'); pick.type = 'color'; pick.setAttribute('aria-label', 'Custom colour'); pick.value = '#' + cur[0].toLowerCase();
  pick.addEventListener('input', function () { setColor(pick.value.slice(1).toUpperCase()); }); swbox.appendChild(pick);

  function render() {
    keys.forEach(function (r) {
      var z = +r.dataset.z; r.setAttribute('fill', refused ? '#2a343c' : '#' + cur[z]);
      r.setAttribute('opacity', refused ? .8 : (z === sel ? 1 : .8));
      r.setAttribute('stroke', z === sel && !refused ? '#e8eef2' : 'none'); r.setAttribute('stroke-width', 2);
    });
    APP.$$('.zb', zbox).forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === sel)); b.lastChild.style.background = refused ? '#2a343c' : '#' + cur[i]; b.querySelector('code').textContent = cur[i]; });
    APP.$$('.sw', swbox).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.h === cur[sel])); });
    cmd.textContent = 'sudo okeylitctl colors ' + cur.join(',\u200b');
    var gl = document.getElementById('kb-glow'), gc = [cur[2], cur[2], cur[1], cur[0]];
    for (var q = 0; q < 4; q++) gl.style.setProperty('--g' + q, refused ? '#2a343c' : '#' + gc[q]);
    svg.setAttribute('aria-label', 'Keyboard zones: ' + ZONES.map(function (n, i) { return n + ' ' + cur[i]; }).join(', '));
  }
  function verify() {
    timers.forEach(clearTimeout); timers = [];
    if (refused) { vsteps.forEach(function (s) { s.classList.remove('on'); }); return; }
    var gap = APP.reduced ? 0 : 360;
    status.textContent = 'Checking…';
    vsteps.forEach(function (s, i) { s.classList.remove('on'); timers.push(setTimeout(function () { s.classList.add('on'); }, gap * i)); });
    timers.push(setTimeout(function () { status.textContent = 'Read-back matches the colours you chose.'; }, gap * 3));
  }
  function select(i) { sel = i; pick.value = '#' + cur[i].toLowerCase(); render(); }
  function setColor(h) { if (refused) return; cur[sel] = h; render(); verify(); }
  $('#ok-copy').addEventListener('click', function (e) {
    var b = e.currentTarget; var ok = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(cmd.textContent.replace(/\u200b/g, '')).then(ok, ok); else ok();
  });
  var rb = $('#ok-refuse');
  rb.addEventListener('click', function () {
    refused = !refused; rb.setAttribute('aria-pressed', String(refused));
    rb.textContent = refused ? 'Back to a supported laptop' : 'Show an untested laptop';
    status.textContent = refused ? 'Refused before writing. This laptop is not on the tested list.' : 'Read-back matches the colours you chose.';
    render(); verify(); if (refused) status.textContent = 'Refused before writing. This laptop is not on the tested list.';
  });
  render(); vsteps.forEach(function (s) { s.classList.add('on'); });
})();
