/* OKeyLitCtl: an HP OMEN keyboard in four lighting zones, with the live command, write, read-back and compare. */
(function () {
  var $ = C.$, $$ = C.$$, el = C.el, NS = 'http://www.w3.org/2000/svg', svg = $('#kb');
  var ZN = ['Right', 'Center', 'Left', 'WASD'], sel = 0, refused = false, caps = [], busy = false, TO = [];
  function mk(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  var R = [
    ['Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'Del'],
    ['`~', '1!', '2@', '3#', '4$', '5%', '6^', '7&', '8*', '9(', '0)', '-_', '=+', ['Back', 2]],
    [['Tab', 1.5], 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[{', ']}', ['\\|', 1.5]],
    [['Caps', 1.75], 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';:', '\'"', ['Enter', 2.25]],
    [['Shift', 2.25], 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',<', '.>', '/?', ['Shift', 1.75], '↑'],
    [['Ctrl', 1.25], 'Fn', ['Win', 1.25], ['Alt', 1.25], ['', 5.25], 'Alt', 'Ctrl', '←', '↓', '→']
  ];
  var NP = [[['Num', 1, 1], ['/', 1, 1], ['*', 1, 1], ['−', 1, 1]], [['7', 1, 1], ['8', 1, 1], ['9', 1, 1], ['+', 1, 2]], [['4', 1, 1], ['5', 1, 1], ['6', 1, 1]], [['1', 1, 1], ['2', 1, 1], ['3', 1, 1], ['Ent', 1, 2]], [['0', 2, 1], ['.', 1, 1]]];
  var P = 44, GAP = 4, X0 = 20, Y0 = 20;
  var well = mk('rect', { x: 6, y: 6, width: 900, height: 344, rx: 10, 'class': 'kb-well' }, svg);
  var defs = mk('defs', {}, svg), f = mk('filter', { id: 'ledglow', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs); mk('feGaussianBlur', { stdDeviation: 5 }, f);
  var glow = mk('g', { 'class': 'led-glow', filter: 'url(#ledglow)', opacity: .6 }, svg), keysG = mk('g', {}, svg);
  function zoneOf(label, x) { if ('WASD'.indexOf(label) > -1 && label.length === 1) return 3; if (x >= 10) return 0; return x < 5 ? 2 : 1; }
  function key(label, x, y, w, h, z, numpad) {
    var px = X0 + x * P, py = Y0 + y * P, W = w * P - GAP, H = h * P - GAP, g = mk('g', { 'class': 'kcap', 'data-z': z, 'data-k': label.replace(/[^A-Za-z0-9]/g, '') || label }, keysG);
    var led = mk('rect', { x: px - 2, y: py - 2, width: W + 4, height: H + 4, rx: 7, 'class': 'kc-led', style: 'fill:var(--z' + z + ')' }, glow);
    var led2 = mk('rect', { x: px - 1, y: py - 1, width: W + 2, height: H + 2, rx: 6, 'class': 'kc-base kc-led', style: 'fill:var(--z' + z + ')' }, g);
    var top = mk('rect', { x: px + 3, y: py + 2, width: W - 6, height: H - 7, rx: 4, 'class': 'kc-top' }, g);
    var l1 = label, l2 = '';
    if (label.length === 2 && !/^[A-Za-z]/.test(label) || (label.length === 2 && /^\d/.test(label))) { l1 = label.charAt(0); l2 = label.charAt(1); }
    var big = l1.length > 3; var t = mk('text', { x: px + W / 2, y: py + H / 2 + (l2 ? 7 : 3), 'class': 'kc-leg', 'font-size': big ? 8.5 : (l1.length > 1 ? 9.5 : 12) }, g); t.textContent = l1;
    if (l2) { var t2 = mk('text', { x: px + W / 2, y: py + 14, 'class': 'kc-leg2' }, g); t2.textContent = l2; }
    if (z === 3) top.setAttribute('style', 'fill:#3a4a52');
    g.setAttribute('tabindex', -1); caps.push({ g: g, led: led, led2: led2, z: z, k: g.getAttribute('data-k') });
    g.addEventListener('pointerdown', function () { g.classList.add('press'); Snd.play('key'); setTimeout(function () { g.classList.remove('press'); }, 110); selectZone(z); });
    g.addEventListener('click', function () { selectZone(z); g.classList.add('press'); setTimeout(function () { g.classList.remove('press'); }, 110); });
  }
  R.forEach(function (row, ri) { var x = 0; row.forEach(function (k) { var lab = Array.isArray(k) ? k[0] : k, w = Array.isArray(k) ? k[1] : 1; key(lab, x, ri, w, 1, zoneOf(lab, x + w / 2), false); x += w; }); });
  var nx = 15.7; NP.forEach(function (row, ri) { var x = 0; row.forEach(function (k) { key(k[0], nx + x, ri + 1, k[1], k[2], 0, true); x += k[1]; }); });
  [['Left', 20, 240, 2], ['Center', 240, 460, 1], ['Right', 460, 887, 0]].forEach(function (z) { mk('path', { d: 'M' + (z[1] + 4) + ' 298v6h' + (z[2] - z[1] - 8) + 'v-6', fill: 'none', stroke: '#78909a', 'stroke-width': 2 }, svg); var t = mk('text', { x: (z[1] + z[2]) / 2, y: 322, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, style: 'fill:var(--z' + z[3] + ')' }, svg); t.textContent = z[0] + ' zone'; });
  mk('text', { x: 20, y: 346, 'font-size': 13, 'font-weight': 600, fill: '#9db0b8', 'class': 'zn-note' }, svg).textContent = 'The four WASD keys are their own zone. Firmware order: Right, Center, Left, WASD.';
  /* physical keys press the caps too */
  document.addEventListener('keydown', function (e) {
    if (/INPUT|SELECT|TEXTAREA/.test((e.target.tagName || '')) || e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key.length === 1 ? e.key.toUpperCase() : e.key, id = k.replace(/[^A-Za-z0-9]/g, '');
    caps.forEach(function (c) { if (c.k === id && !c.g.classList.contains('press')) { c.g.classList.add('press'); if (r$.inView) Snd.play('key'); setTimeout(function () { c.g.classList.remove('press'); }, 110); } });
  });
  var r$ = { inView: false }; new IntersectionObserver(function (en) { r$.inView = en[0].isIntersecting; }, { threshold: .2 }).observe(svg);

  /* controls */
  var zbox = $('#zones'), swb = $('#sw'), hex = $('#hex'), nat = $('#native'), term = $('#term'), vl = $$('#verify li');
  ZN.forEach(function (n, i) { var b = el('button', 'zb press'); b.type = 'button'; b.setAttribute('role', 'radio'); b.append(el('b', null, n), el('code'), el('i')); b.addEventListener('click', function () { Snd.play('detent'); selectZone(i); }); zbox.appendChild(b); });
  C.PRE.forEach(function (h) { var b = el('button'); b.type = 'button'; b.style.setProperty('--c', '#' + h); b.setAttribute('aria-label', 'Colour #' + h); b.addEventListener('click', function () { Snd.play('key'); set(h); }); swb.appendChild(b); });
  function cmd() { return 'okeylitctl colors ' + C.zones.join(','); }
  function render() {
    $$('.zb', zbox).forEach(function (b, i) { b.setAttribute('aria-checked', String(i === sel)); b.querySelector('code').textContent = C.zones[i]; b.querySelector('i').style.setProperty('--zc', refused ? '#2a343c' : '#' + C.zones[i]); });
    $$('#sw button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.style.getPropertyValue('--c').slice(1).toUpperCase() === C.zones[sel])); });
    if (document.activeElement !== hex) { hex.value = C.zones[sel]; hex.classList.remove('bad'); } nat.value = '#' + C.zones[sel].toLowerCase();
    caps.forEach(function (c) { var o = refused; c.g.classList.toggle('off', o); c.led.style.opacity = o ? 0 : 1; c.g.classList.toggle('zsel', c.z === sel && !o); });
    glow.setAttribute('opacity', refused ? 0 : (document.documentElement.getAttribute('data-theme') === 'dark' ? .9 : .5));
    svg.setAttribute('aria-label', 'HP OMEN keyboard. ' + ZN.map(function (n, i) { return n + ' ' + C.zones[i]; }).join(', '));
  }
  function showCmd(extra) { term.textContent = ''; var l = el('span'); l.append(el('span', 'p', '$ '), document.createTextNode(cmd() + '\n')); term.appendChild(l); if (extra) term.appendChild(extra); }
  function reset() { TO.forEach(clearTimeout); TO = []; busy = false; vl.forEach(function (li) { li.classList.remove('on', 'bad'); }); $('#cmp-t').textContent = 'waiting'; $('#run').disabled = false; showCmd(refused ? null : el('span', 'd', 'Not run yet. Press "Run on the laptop".')); }
  function selectZone(i) { sel = i; render(); }
  function set(h) { C.setZone(sel, h, 'ok'); }
  C.onZones.push(function (i, from) { if (from !== 'ok' || true) { if (from === 'hero') sel = i; render(); reset(); } });
  hex.addEventListener('input', function () { var v = hex.value.replace('#', '').toUpperCase(); if (/^[0-9A-F]{6}$/.test(v)) { hex.classList.remove('bad'); C.setZone(sel, v, 'ok'); Snd.play('tick'); } else hex.classList.add('bad'); });
  hex.addEventListener('blur', function () { render(); });
  nat.addEventListener('input', function () { C.setZone(sel, nat.value.slice(1), 'ok'); });
  $('#model').addEventListener('change', function (e) { refused = e.target.value === 'other'; Snd.play(refused ? 'no' : 'ok'); render(); reset(); if (refused) { var s = el('span', 'no', 'This laptop is not on the tested list.\n'); showCmd(s); } });
  $('#run').addEventListener('click', function () {
    if (busy) return; Snd.play('clunk'); reset(); busy = true; var b = $('#run'); b.disabled = true; var d = C.reduced ? 120 : 650;
    var out = el('span'); term.appendChild(out);
    function line(c, t) { out.appendChild(el('span', c, t + '\n')); }
    if (refused) { TO.push(setTimeout(function () { line('no', 'Refusing to write: this laptop has not been tested.'); line('d', 'Nothing was written.'); vl.forEach(function (l) { l.classList.add('bad'); }); $('#cmp-t').textContent = 'refused, nothing written'; Snd.play('no'); busy = false; b.disabled = false; }, d)); return; }
    TO.push(setTimeout(function () { line('d', 'write     colour bytes for 4 zones'); vl[0].classList.add('on'); Snd.play('key'); }, d * .6));
    TO.push(setTimeout(function () { line('d', 'read back ' + C.zones.join(',')); vl[1].classList.add('on'); Snd.play('key'); }, d * 1.6));
    TO.push(setTimeout(function () { line('ok', 'compare   4 of 4 zones match'); vl[2].classList.add('on'); $('#cmp-t').textContent = '4 of 4 zones match'; Snd.play('ok'); busy = false; b.disabled = false; }, d * 2.6));
  });
  $('#copy').addEventListener('click', function () {
    var t = cmd(), done = function () { var b = $('#copy'); b.classList.add('done'); $('#copy-t').textContent = 'Copied'; Snd.play('ok'); setTimeout(function () { b.classList.remove('done'); $('#copy-t').textContent = 'Copy'; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); }
  });
  function fit() { svg.setAttribute('viewBox', innerWidth < 760 ? '0 0 700 356' : '0 0 912 356'); } fit(); addEventListener('resize', fit);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  render(); reset();
})();
