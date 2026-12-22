/* Document AI: flatbed scanner with a precision dial, LCD read-outs and a page that is read into regions. */
(function () {
  var $ = C.$, $$ = C.$$, el = C.el, P = D.PD, NS = 'http://www.w3.org/2000/svg';
  var SPEED = ['1.00×', '1.11×', '1.16×'];
  var sel = 0, scanning = false, TO = [], regEls = [];
  function mk(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  var regs = $('#regs');
  var TYPE_SUB = { Title: 3, Text: 0, Table: 1, Formula: 2 };
  P.R.forEach(function (r) {
    var g = mk('g', {}, regs);
    mk('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 4, 'class': 'rg t-' + r.type }, g);
    if (r.lines) r.lines.forEach(function (l) { mk('rect', { x: l[0], y: l[1], width: l[2], height: r.type === 'Title' ? 10 : 5, rx: 2, 'class': 'ln' + (r.type === 'Title' ? ' h' : '') }, g); });
    if (r.table) { for (var i = 0; i < 4; i++) mk('path', { d: 'M' + (r.x + 6) + ' ' + (r.y + 12 + i * 20) + 'H' + (r.x + r.w - 6), stroke: '#59656b', 'stroke-width': 1.5 }, g); mk('path', { d: 'M' + (r.x + 140) + ' ' + (r.y + 12) + 'V' + (r.y + 72), stroke: '#59656b', 'stroke-width': 1.5 }, g); for (var j = 0; j < 3; j++) { mk('rect', { x: r.x + 14, y: r.y + 18 + j * 20, width: 60, height: 5, rx: 2, 'class': 'ln' }, g); mk('rect', { x: r.x + 148, y: r.y + 18 + j * 20, width: 40, height: 5, rx: 2, 'class': 'ln' }, g); } }
    if (r.type === 'Formula') { var f = mk('text', { x: r.x + r.w / 2, y: r.y + 29, 'text-anchor': 'middle', 'font-size': 22, 'font-family': 'serif', fill: '#1c2a31' }, g); f.textContent = 'E = mc²'; }
    var tw = r.type.length * 6 + 40, tg = mk('g', { transform: 'translate(' + (r.x + r.w - tw - 2) + ' ' + (r.y - 8) + ')' }, g);
    var bg = mk('rect', { width: tw, height: 16, rx: 3, 'class': 'rtagbg', fill: '#1c2a31' }, tg), tx = mk('text', { x: 6, y: 11.5, 'class': 'rtag' }, tg);
    regEls.push({ r: r, rect: g.firstChild, bg: bg, tx: tx });
  });
  function tag(o) { var m = P.M[sel], v = m.sub[TYPE_SUB[o.r.type]]; o.tx.textContent = o.r.type + ' ' + v.toFixed(2); o.bg.setAttribute('width', o.tx.textContent.length * 5.6 + 12); }

  /* read-outs */
  function setNums(i, tween) {
    var m = P.M[i];
    function put(id, v, d) { var e = $(id); if (tween) D.tween(e, v, d); else e.textContent = v.toFixed(d); }
    put('#gb', m.gb, 2); put('#ov', m.overall, 2); put('#sc', m.sec, 2); $('#ph').textContent = m.ph;
    $('#dsz').textContent = i === 0 ? 'Original (BF16)' : m.name + ' ' + m.delta; $('#dsp').textContent = SPEED[i] + ' speed vs original';
    var sub = $('#sub'); sub.textContent = '';
    P.SUBN.forEach(function (n, k) {
      var v = m.sub[k], b = P.M[0].sub[k], row = el('div', 'sub-r'), bk = el('div', 'bk'), f = el('i'), u = el('u');
      f.style.width = ((v - 80) / 20 * 100) + '%'; u.style.left = ((b - 80) / 20 * 100) + '%'; bk.append(f, u);
      row.append(el('span', null, n), bk, el('b', null, v.toFixed(2))); sub.appendChild(row);
    });
    sub.appendChild(el('p', 'keyline', 'Bars start at 80. The red tick is the BF16 score. Tags on the page show this model\'s score for that kind of region.'));
    regEls.forEach(function (o) { if (o.tx.classList.contains('read')) tag(o); });
  }

  /* dial */
  var dial = $('#dial'), knob = $('#knob'), ANG = [-60, 0, 60], radios = $$('.dl');
  function setSel(i, user) {
    if (i === sel && user !== 'init') return; var was = sel; sel = i;
    knob.style.transform = 'rotate(' + ANG[i] + 'deg)'; dial.setAttribute('aria-valuenow', i); dial.setAttribute('aria-valuetext', ['Original, 16-bit', '8-bit, 20% smaller', '4-bit, 31% smaller'][i]);
    radios.forEach(function (b, k) { b.setAttribute('aria-checked', String(k === i)); });
    if (user !== 'init') Snd.play('detent'); setNums(i, user !== 'init');
  }
  radios.forEach(function (b) { b.addEventListener('click', function () { setSel(+b.dataset.i, true); }); });
  dial.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0; if (d) { e.preventDefault(); setSel(Math.max(0, Math.min(2, sel + d)), true); } });
  var drag = null, moved = false;
  function ang(e) { var r = dial.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height * .525); return Math.atan2(x, -y) * 180 / Math.PI; }
  dial.addEventListener('pointerdown', function (e) { drag = ang(e); moved = false; dial.setPointerCapture(e.pointerId); dial.classList.add('drag'); dial.focus(); });
  dial.addEventListener('pointermove', function (e) {
    if (drag == null) return; var a = Math.max(-75, Math.min(75, ang(e))); if (Math.abs(a - drag) > 3) moved = true;
    knob.style.transform = 'rotate(' + a + 'deg)'; var i = a < -30 ? 0 : a > 30 ? 2 : 1; if (i !== sel) setSel(i, true);
  });
  function end() { if (drag == null) return; drag = null; dial.classList.remove('drag'); knob.style.transform = 'rotate(' + ANG[sel] + 'deg)'; }
  dial.addEventListener('click', function () { if (moved) { moved = false; return; } setSel((sel + 1) % 3, true); });
  dial.addEventListener('pointerup', end); dial.addEventListener('pointercancel', end);

  /* scan */
  var md = $('#md'), bar = $('#bar'), glass = $('.glass'), go = $('#scan-go'), lid = $('#scan-lid'), body = $('#scannerbody');
  function mdText() { md.textContent = ''; var c = el('span', 'cur'); md.appendChild(c); return c; }
  function typeInto(txt, done) {
    var cur = md.querySelector('.cur'), i = 0; if (C.reduced) { cur.before(document.createTextNode(txt)); done(); return; }
    (function t() { if (i < txt.length) { cur.before(document.createTextNode(txt.charAt(i++))); if (i % 3 === 0) Snd.play('tick'); TO.push(setTimeout(t, 9)); } else done(); })();
  }
  function reset() { TO.forEach(clearTimeout); TO = []; regEls.forEach(function (o) { o.rect.classList.remove('read'); o.tx.classList.remove('read'); o.bg.classList.remove('read'); }); }
  function scan() {
    if (scanning) return; scanning = true; reset(); go.disabled = true; var wasOpen = body.classList.contains('open'); body.classList.add('open'); lid.setAttribute('aria-pressed', 'true'); mdText();
    var gh = glass.clientHeight, top = 12, bot = gh - 26, dur = C.reduced ? 1200 : 3000, st = performance.now(), nxt = 0, busy = false, q = [];
    bar.style.opacity = 1; Snd.sweep(dur / 1000);
    (function step() { var now = performance.now();
      var p = Math.min(1, (now - st) / dur), y = top + (bot - top) * p; bar.style.transform = 'translateY(' + y + 'px)';
      var py = (y - 12) / (glass.clientHeight - 24) * 380;
      while (nxt < regEls.length && py > regEls[nxt].r.y + regEls[nxt].r.h / 2) { var o = regEls[nxt++]; o.rect.classList.add('read'); tag(o); o.tx.classList.add('read'); o.bg.classList.add('read'); Snd.play('pop'); q.push(o.r.md + '\n\n'); flush(); }
      if (p < 1) setTimeout(step, 30); else { bar.style.opacity = 0; bar.style.transform = 'translateY(0)'; finish(); }
    })();
    function flush() { if (busy || !q.length) return; busy = true; typeInto(q.shift(), function () { busy = false; flush(); }); }
    function finish() { (function w() { if (busy || q.length) { TO.push(setTimeout(w, 60)); return; } scanning = false; go.disabled = false; if (!wasOpen) { body.classList.remove('open'); lid.setAttribute('aria-pressed', 'false'); } Snd.play('ok'); })(); }
  }
  go.addEventListener('click', function () { Snd.play('clunk'); scan(); });
  lid.addEventListener('click', function () { var o = lid.getAttribute('aria-pressed') !== 'true'; lid.setAttribute('aria-pressed', String(o)); body.classList.toggle('open', o); Snd.play(o ? 'clunk' : 'detent'); });
  md.textContent = '(Press Scan page. The page on the glass is read into Markdown here.)';
  setSel(0, 'init');
  var seen = false; new IntersectionObserver(function (en) { if (en[0].isIntersecting && !seen) { seen = true; setTimeout(scan, 500); } }, { threshold: .6 }).observe(body);
})();
