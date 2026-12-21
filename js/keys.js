/* OKeyLitCtl: a 100% keyboard with real legends in four zones, firmware order Right, Center, Left, WASD.
   Zone borders follow the README: Right includes Backspace, Enter and the numpad; WASD is the W, A, S, D keys. Terminal text follows the real CLI (colors, status). */
(function () {
  var $ = APP.$, NS = 'http://www.w3.org/2000/svg', svg = $('#ok-kb');
  var ZONES = ['Right', 'Center', 'Left', 'WASD'];
  var SW = ['FF5A36', 'FFB347', 'FFD23F', '3DDC84', '2F9BFF', 'B36BFF', 'FF4FA3', 'FFFFFF'];
  var ORIGINAL = '580BC3,D00FEF,4D0998,AF0AA1';
  var cur = ['FF5A36', '2F9BFF', '3DDC84', 'FFD23F'], sel = 0, refused = false, keys = [], timers = [];
  function mk(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }

  /* layout in key units: [x, w, main legend, shift legend] per row */
  var U = 42, OX = 37, OY = 14, GAP = 3;
  function r(list) { var x = 0, out = []; list.forEach(function (k) { if (typeof k === 'number') { x += k; return; } var w = k[1] || 1; out.push({ x: x, w: w, l: k[0], s: k[2] }); x += w; }); return out; }
  var ROWS = [
    r([['Esc'], 1, ['F1'], ['F2'], ['F3'], ['F4'], .5, ['F5'], ['F6'], ['F7'], ['F8'], .5, ['F9'], ['F10'], ['F11'], ['F12']]),
    r([['`', 1, '~'], ['1', 1, '!'], ['2', 1, '@'], ['3', 1, '#'], ['4', 1, '$'], ['5', 1, '%'], ['6', 1, '^'], ['7', 1, '&'], ['8', 1, '*'], ['9', 1, '('], ['0', 1, ')'], ['-', 1, '_'], ['=', 1, '+'], ['Backspace', 2]]),
    r([['Tab', 1.5], ['Q'], ['W'], ['E'], ['R'], ['T'], ['Y'], ['U'], ['I'], ['O'], ['P'], ['[', 1, '{'], [']', 1, '}'], ['\\', 1.5, '|']]),
    r([['Caps', 1.75], ['A'], ['S'], ['D'], ['F'], ['G'], ['H'], ['J'], ['K'], ['L'], [';', 1, ':'], ["'", 1, '"'], ['Enter', 2.25]]),
    r([['Shift', 2.25], ['Z'], ['X'], ['C'], ['V'], ['B'], ['N'], ['M'], [',', 1, '<'], ['.', 1, '>'], ['/', 1, '?'], ['Shift', 2.75]]),
    r([['Ctrl', 1.25], ['Win', 1.25], ['Alt', 1.25], ['', 6.25], ['Alt', 1.25], ['Fn', 1.25], ['Menu', 1.25], ['Ctrl', 1.25]])
  ];
  var NAV = [[['PrtSc'], ['ScrLk'], ['Pause']], [['Ins'], ['Home'], ['PgUp']], [['Del'], ['End'], ['PgDn']], null, [null, ['up'], null], [['left'], ['down'], ['right']]];
  var PAD = [null, [['Num'], ['/'], ['*'], ['-']], [['7'], ['8'], ['9'], ['+', 1, null, 2]], [['4'], ['5'], ['6']], [['1'], ['2'], ['3'], ['Ent', 1, null, 2]], [['0', 2], ['.']]];
  var WASD = { W: 1, A: 1, S: 1, D: 1 };
  var ROWY = [0, 1.5, 2.5, 3.5, 4.5, 5.5];

  function zoneOf(cx, row, lg, isMain) {
    if (isMain && row > 0 && WASD[lg] && (row === 2 || row === 3)) return 3;
    if (!isMain) return 0;
    return cx < 5.6 ? 2 : cx < 10.2 ? 1 : 0;
  }
  function addKey(x, y, w, h, zone, lg, sh, glyph) {
    var g = mk('g', { 'class': 'zone', tabindex: -1 });
    var px = OX + x * U, py = OY + y * U, W = w * U - GAP, H = h * U - GAP;
    mk('rect', { x: px, y: py + 3, width: W, height: H, rx: 5, fill: '#050606' }, g);
    var cap = mk('rect', { 'class': 'cap', x: px, y: py, width: W, height: H, rx: 5, fill: '#191c1d', 'stroke-width': 1.4 }, g);
    var tint = mk('rect', { x: px + 2.5, y: py + 2.5, width: W - 5, height: H - 5, rx: 3.5, opacity: .16 }, g);
    var els = { cap: cap, tint: tint, texts: [] };
    function T(txt, cx, cy, small) { var t = mk('text', { x: cx, y: cy, 'class': 'lg' + (small ? ' sm' : '') }, g); t.textContent = txt; els.texts.push(t); return t; }
    if (glyph) {
      var cx = px + W / 2, cy = py + H / 2, d = { up: 'M0 -5L5 4H-5z', down: 'M0 5L5 -4H-5z', left: 'M-5 0L4 -5V5z', right: 'M5 0L-4 -5V5z' }[glyph];
      var p = mk('path', { d: d, transform: 'translate(' + cx + ' ' + cy + ')' }, g); els.texts.push(p);
    } else if (lg) {
      var big = lg.length > 1;
      if (sh) { T(sh, px + W / 2, py + H / 2 - 4, true); T(lg, px + W / 2, py + H / 2 + 10); }
      else T(lg, px + (big && w >= 1.5 && lg.length > 3 ? 11 : W / 2), py + H / 2 + 4.5, big && lg.length > 2).setAttribute('text-anchor', big && w >= 1.5 && lg.length > 3 ? 'start' : 'middle');
    }
    els.zone = zone; els.sel = false; keys.push(els);
    g.addEventListener('click', function () { select(zone); if (window.SND) SND.play('key'); });
    return els;
  }
  ROWS.forEach(function (row, ri) { row.forEach(function (k) { addKey(k.x, ROWY[ri], k.w, 1, zoneOf(k.x + k.w / 2, ri, k.l, true), k.l, k.s, null); }); });
  var NX = 15.5, PX = 19;
  NAV.forEach(function (row, ri) { if (!row) return; var y = ROWY[ri >= 4 ? ri : ri]; row.forEach(function (k, ci) {
    if (!k) return; var g = ['up', 'down', 'left', 'right'].indexOf(k[0]) > -1 ? k[0] : null;
    addKey(NX + ci, ri === 4 ? 4.5 : ri === 5 ? 5.5 : ROWY[ri], 1, 1, 0, g ? null : k[0], null, g);
  }); });
  PAD.forEach(function (row, ri) { if (!row) return; var x = 0; row.forEach(function (k) { var w = k[1] || 1, h = k[3] || 1; addKey(PX + x, ROWY[ri], w, h, 0, k[0], null, null); x += w; }); });

  // zone brackets under the board, in firmware order
  var BY = OY + 6.45 * U;
  function bracket(x0, x1, y, label, zone) {
    var a = OX + x0 * U, b = OX + x1 * U - GAP;
    mk('path', { d: 'M' + a + ' ' + (y - 6) + 'v6H' + b + 'v-6', 'class': 'br' });
    var t = mk('text', { x: (a + b) / 2, y: y + 17, 'class': 'brt' }); t.textContent = label;
  }
  bracket(0, 5.6, BY, 'Left, value 3');
  bracket(5.6, 10.2, BY, 'Center, value 2');
  bracket(10.2, 23, BY, 'Right, value 1, with the nav keys and numpad');
  bracket(1.75, 4.75, BY + 30, 'WASD, value 4');

  var zbox = $('#ok-zones'), swbox = $('#ok-sw'), term = $('#ok-term'), status = $('#ok-status'), vsteps = APP.$$('#ok-verify li');
  ZONES.forEach(function (n, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'zb';
    var s = document.createElement('span'), sm = document.createElement('small'), c = document.createElement('code'), bar = document.createElement('i');
    s.textContent = n; sm.textContent = 'Value ' + (i + 1); b.append(s, sm, c, bar);
    b.addEventListener('click', function () { select(i); if (window.SND) SND.play('detent'); }); zbox.appendChild(b);
  });
  SW.forEach(function (h) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sw'; b.style.background = '#' + h; b.dataset.h = h;
    b.setAttribute('aria-label', 'Colour #' + h); b.addEventListener('click', function () { setColor(h); }); swbox.appendChild(b);
  });
  var pick = document.createElement('input'); pick.type = 'color'; pick.setAttribute('aria-label', 'Custom colour'); pick.value = '#' + cur[0].toLowerCase();
  pick.addEventListener('input', function () { setColor(pick.value.slice(1).toUpperCase()); }); swbox.appendChild(pick);

  function line(cls, t) { var s = document.createElement('span'); if (cls) s.className = cls; s.textContent = t; return s; }
  function swatches(arr) { var f = document.createDocumentFragment(); arr.forEach(function (h, i) { var s = document.createElement('i'); s.className = 'sw2'; s.style.background = '#' + h; f.appendChild(s); }); return f; }
  var PROMPT = 'aditya@omen:~$ ';
  function renderTerm() {
    term.textContent = '';
    var l1 = document.createElement('span'); l1.append(line('p', PROMPT), document.createTextNode('sudo okeylitctl colors ' + cur.join(',') + '\n'));
    term.appendChild(l1);
    if (refused) return;
    var l2 = document.createElement('span'); l2.append(line('p', PROMPT), document.createTextNode('sudo okeylitctl status\n')); term.appendChild(l2);
    term.append(document.createTextNode('State:    on\nColors:   ' + cur.join(',') + '  '), swatches(cur), document.createTextNode('\n'), line('k', 'Original: ' + ORIGINAL + '  '), swatches(ORIGINAL.split(',')));
  }
  function render() {
    keys.forEach(function (k) {
      var col = refused ? '#4a5552' : '#' + cur[k.zone], on = k.zone === sel && !refused;
      k.cap.setAttribute('stroke', col); k.tint.setAttribute('fill', col); k.tint.setAttribute('opacity', on ? .34 : .16);
      k.cap.setAttribute('stroke-width', on ? 2.2 : 1.2);
      k.texts.forEach(function (t) { t.setAttribute('fill', col); t.setAttribute('opacity', on ? 1 : .85); });
    });
    APP.$$('.zb', zbox).forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === sel)); b.lastChild.style.background = refused ? '#4a5552' : '#' + cur[i]; b.querySelector('code').textContent = cur[i]; });
    APP.$$('.sw', swbox).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.h === cur[sel])); });
    svg.setAttribute('aria-label', 'Keyboard zones: ' + ZONES.map(function (n, i) { return n + ' ' + cur[i]; }).join(', '));
    renderTerm();
  }
  function verify() {
    timers.forEach(clearTimeout); timers = [];
    if (refused) { vsteps.forEach(function (s) { s.classList.remove('on'); }); return; }
    var gap = APP.reduced ? 0 : 360;
    status.textContent = 'Checking…';
    vsteps.forEach(function (s, i) { s.classList.remove('on'); timers.push(setTimeout(function () { s.classList.add('on'); if (window.SND && gap) SND.play('tick'); }, gap * i)); });
    timers.push(setTimeout(function () { status.textContent = 'Read-back matches the colours you chose.'; if (window.SND && gap) SND.play('answer'); }, gap * 3));
  }
  function select(i) { sel = i; pick.value = '#' + cur[i].toLowerCase(); render(); }
  function setColor(h) { if (refused) return; cur[sel] = h; render(); verify(); if (window.SND) SND.play('key'); }
  $('#ok-copy').addEventListener('click', function (e) {
    var b = e.currentTarget, txt = 'sudo okeylitctl colors ' + cur.join(',');
    b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy command'; }, 1400);
    if (window.SND) SND.play('confirm');
    try { if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(function () {}); } catch (x) {}
  });
  var rb = $('#ok-refuse');
  rb.addEventListener('click', function () {
    refused = !refused; rb.setAttribute('aria-pressed', String(refused));
    rb.textContent = refused ? 'Back to a supported laptop' : 'Try an unsupported laptop';
    render(); verify();
    status.textContent = refused ? 'Refused before writing. This laptop is not on the tested list.' : 'Read-back matches the colours you chose.';
    if (window.SND) { SND.play('swtch'); if (refused) SND.play('refuse', .12); }
  });
  render(); vsteps.forEach(function (s) { s.classList.add('on'); });
})();
