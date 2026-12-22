/* Core: theme, sound and motion toggles, hero keys, lamp, stack drawers, stage chips, cat. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  window.C = { $: $, $$: $$, el: function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; },
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    paused: function () { return document.documentElement.classList.contains('paused'); },
    zones: ['FF5A36', '2F9BFF', '3DDC84', 'FFD23F'], onZones: [] };
  var root = document.documentElement;

  /* theme */
  var tb = $('#t-theme');
  function theme(t, save) {
    root.setAttribute('data-theme', t); if (save) { try { localStorage.setItem('c-theme', t); } catch (e) {} }
    tb.setAttribute('aria-pressed', String(t === 'dark')); tb.setAttribute('aria-label', t === 'dark' ? 'Switch to day desk' : 'Switch to night desk');
    tb.firstElementChild.firstElementChild.setAttribute('href', t === 'dark' ? '#i-sun' : '#i-moon');
  }
  theme(root.getAttribute('data-theme'), false);
  function flip() { Snd.play('switch'); theme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true); }
  tb.addEventListener('click', flip); $('#lamp').addEventListener('click', flip);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) { var s = null; try { s = localStorage.getItem('c-theme'); } catch (x) {} if (!s) theme(e.matches ? 'dark' : 'light', false); });

  /* sound toggle */
  var sb = $('#t-snd');
  function sndUi(on) { sb.setAttribute('aria-pressed', String(on)); sb.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); sb.title = on ? 'Sound on' : 'Sound off'; sb.firstElementChild.firstElementChild.setAttribute('href', on ? '#i-vol' : '#i-mute'); }
  sndUi(Snd.isOn()); Snd.onChange(sndUi);
  sb.addEventListener('click', function () { var n = !Snd.isOn(); Snd.set(n); if (n) { Snd.unlock(); setTimeout(function () { Snd.play('ok'); }, 40); } });

  /* motion toggle */
  var mb = $('#t-mot');
  function motUi() { var p = C.paused(); mb.setAttribute('aria-pressed', String(p)); mb.setAttribute('aria-label', p ? 'Resume motion' : 'Pause motion'); mb.title = mb.getAttribute('aria-label'); mb.firstElementChild.firstElementChild.setAttribute('href', p ? '#i-motion-on' : '#i-motion'); }
  motUi();
  mb.addEventListener('click', function () { root.classList.toggle('paused'); try { localStorage.setItem('c-motion', C.paused() ? 'off' : 'on'); } catch (e) {} motUi(); Snd.play('switch'); });

  /* zone colours: shared by the hero keys and the OKeyLitCtl keyboard */
  var PRE = ['FF5A36', 'FFB347', '3DDC84', '2F9BFF', 'B36BFF', 'FF4FA3', 'FFD23F', 'FFFFFF'];
  C.setZone = function (i, hex, from) { C.zones[i] = hex.toUpperCase(); paintZones(); C.onZones.forEach(function (f) { f(i, from); }); };
  function paintZones() { C.zones.forEach(function (h, i) { root.style.setProperty('--z' + i, '#' + h); }); $$('.zk').forEach(function (b) { b.querySelector('i').style.setProperty('--zc', '#' + C.zones[+b.dataset.z]); }); }
  paintZones();
  $$('.zk').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = +b.dataset.z, n = (PRE.indexOf(C.zones[i]) + 1) % PRE.length; Snd.play('key'); C.setZone(i, PRE[n], 'hero');
    });
  });
  C.PRE = PRE;

  /* stage chips: one open at a time per group */
  function stages(listId, outId) {
    var out = $(outId); $$('.stg', $(listId)).forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        $$('.stg', $(listId)).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', String(on)); out.textContent = on ? b.dataset.d : 'Press a stage to see what it does.'; Snd.play(on ? 'clunk' : 'detent');
      });
    });
  }
  stages('#pipe', '#stg-d'); stages('#pipe2', '#stg-d2');

  /* stack drawers */
  var STACK = [
    ['Speech and retrieval', ['Cohere Transcribe 2.0', 'NVIDIA Nemotron-3-Diarization', 'SQLite FTS5', 'sqlite-vec', 'Qwen3-Reranker', 'Ollama', 'LangChain']],
    ['Compression and serving', ['PaddleOCR-VL-1.6', 'PP-DocLayoutV3', 'GPTQ', 'vLLM', 'Hugging Face', 'DocLayNet', 'OmniDocBench']],
    ['Forecasting', ['Python', 'PyTorch', 'LightGBM', 'Dynamic harmonic regression', 'CPCB station data']],
    ['Linux and systems', ['C on the Linux kernel', 'DKMS', 'WMI', 'GTK 4 and libadwaita', 'Waybar', 'GitHub Actions']]
  ];
  var dr = $('#drawers');
  STACK.forEach(function (s, k) {
    var d = C.el('div', 'drw'), h = C.el('button', 'drw-h press'), b = C.el('div', 'drw-b');
    h.type = 'button'; h.setAttribute('aria-expanded', String(k === 0)); h.id = 'dh' + k; b.id = 'db' + k; h.setAttribute('aria-controls', b.id);
    var lab = C.el('span', 'lab', s[0]), pull = C.el('span', 'pull'); h.append(lab, pull); b.hidden = k !== 0;
    s[1].forEach(function (t) { b.appendChild(C.el('span', null, t)); });
    h.addEventListener('click', function () { var o = h.getAttribute('aria-expanded') !== 'true'; h.setAttribute('aria-expanded', String(o)); b.hidden = !o; Snd.play(o ? 'clunk' : 'detent'); if (o) $$('span', b).forEach(function (x, i) { x.style.animationDelay = i * 30 + 'ms'; }); });
    d.append(h, b); dr.appendChild(d);
  });

  $('#to-top').addEventListener('click', function () { Snd.play('clunk'); window.scrollTo({ top: 0, behavior: C.reduced ? 'auto' : 'smooth' }); history.replaceState(null, '', '#top'); });

  /* cat on the cabinet: sleeps; a click wakes it, pets it, and it purrs hearts */
  var cv = $('#cat'), cx = cv.getContext('2d'), hearts = $('#hearts');
  var FUR = '#e8994a', DK = '#b3622a', BEL = '#f6dcb4', EYE = '#1b1209', NOSE = '#d1566b';
  function px(x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(x, y, w, h); }
  var mode = 'sleep', since = 0, zt = 0;
  function draw(t) {
    cx.clearRect(0, 0, 32, 24);
    if (mode === 'sleep') {
      px(4, 15, 20, 9, FUR); px(6, 14, 14, 2, FUR); px(7, 15, 2, 4, DK); px(11, 15, 2, 4, DK); px(15, 15, 2, 4, DK);
      px(2, 20, 6, 3, FUR); px(1, 21, 2, 2, DK); px(19, 16, 9, 8, FUR); px(20, 14, 2, 3, FUR); px(26, 14, 2, 3, FUR); px(21, 14, 1, 1, NOSE);
      px(21, 20, 2, 1, EYE); px(25, 20, 2, 1, EYE); px(24, 22, 1, 1, NOSE); px(19, 22, 9, 2, BEL);
      var z = Math.floor(t / 800) % 3; px(26, 10 - z, 3, 1, '#9aa9b3'); px(28, 11 - z, 1, 1, '#9aa9b3'); px(26, 12 - z, 3, 1, '#9aa9b3');
    } else {
      var happy = mode === 'pet';
      px(2, 22, 8, 2, FUR); px(1, 21, 2, 2, FUR); px(8, 13, 9, 11, FUR); px(7, 18, 3, 6, DK); px(14, 9, 6, 15, FUR); px(16, 13, 3, 11, BEL); px(18, 21, 2, 3, FUR); px(15, 21, 2, 3, DK);
      var x = 14, y = 2; px(x, y + 2, 9, 7, FUR); px(x + 1, y + 1, 7, 1, FUR); px(x + 1, y - 1, 2, 3, FUR); px(x + 6, y - 1, 2, 3, FUR); px(x + 2, y, 1, 1, NOSE); px(x + 6, y, 1, 1, NOSE);
      if (happy) { px(x + 1, y + 4, 2, 1, EYE); px(x + 5, y + 4, 2, 1, EYE); } else { px(x + 2, y + 3, 1, 2, EYE); px(x + 6, y + 3, 1, 2, EYE); }
      px(x + 4, y + 5, 2, 1, NOSE); px(x + 3, y + 7, 4, 2, BEL);
    }
  }
  function loop(t) { if (!C.paused()) { if (mode !== 'sleep' && t - since > (mode === 'pet' ? 1800 : 9000)) { mode = mode === 'pet' ? 'sit' : 'sleep'; since = t; } draw(t); } requestAnimationFrame(loop); }
  requestAnimationFrame(loop); draw(0);
  function pet() {
    mode = 'pet'; since = performance.now(); Snd.play('meow');
    for (var i = 0; i < 3; i++) setTimeout(function () { var h = C.el('i', 'heart'); h.style.left = (40 + Math.random() * 40) + 'px'; h.style.top = '12px'; hearts.appendChild(h); setTimeout(function () { h.remove(); }, 1200); }, i * 160);
  }
  cv.addEventListener('click', pet);
  cv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pet(); } });

  /* glass tap sound on any generic .press that has none of its own */
  document.addEventListener('click', function (e) { var b = e.target.closest('.btn,.nav a,.ship a,.tool:not(#t-snd):not(#t-mot):not(#t-theme)'); if (b) Snd.play('pop'); }, true);
})();
/* test hook: ?probe writes section offsets into the page for the screenshot script */
if (/[?&]probe/.test(location.search)) addEventListener('load', function () { setTimeout(function () { var o = {}; Array.prototype.forEach.call(document.querySelectorAll('section[id]'), function (s) { var r = s.getBoundingClientRect(); o[s.id] = [Math.round(r.top + scrollY), Math.round(r.height)]; }); o.H = document.documentElement.scrollHeight; o.OF = []; o.O2 = []; Array.prototype.forEach.call(document.querySelectorAll('body *'), function (e) { if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && o.O2.length < 12) o.O2.push((e.id ? '#' + e.id : e.tagName + '.' + String(e.className.baseVal || e.className).split(' ')[0]) + ' ' + e.scrollWidth + '/' + e.clientWidth + ' ' + getComputedStyle(e).overflowX); }); Array.prototype.forEach.call(document.querySelectorAll('body *'), function (e) { var r = e.getBoundingClientRect(); if (r.right > innerWidth + 2 && r.width > 0 && o.OF.length < 14 && getComputedStyle(e).position !== 'fixed') o.OF.push((e.id ? '#' + e.id : e.tagName + '.' + String(e.className.baseVal || e.className).split(' ')[0]) + ' ' + Math.round(r.right)); }); o.SW = document.documentElement.scrollWidth; var p = document.createElement('pre'); p.id = 'probe'; p.textContent = JSON.stringify(o); document.body.appendChild(p); }, 1500); });
/* desk ruler: one numeral per centimetre */
(function () { var r = document.getElementById('rulerd'); if (!r) return; function fill() { Array.prototype.slice.call(r.querySelectorAll('.ru-n')).forEach(function (n) { n.remove(); }); var w = r.clientWidth; for (var i = 1; i * 37.8 < w - 40; i++) { var s = document.createElement('span'); s.className = 'ru-n'; s.textContent = i; s.style.left = (i * 37.8) + 'px'; r.appendChild(s); } } fill(); addEventListener('resize', fill); })();
