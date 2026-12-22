/* PaddleOCR-VL Quantization: an example page read into Markdown, and the three model files. */
(function () {
  var $ = C.$, $$ = C.$$;
  var page = $('#ocr-page'), out = $('#ocr-md'), btn = $('#ocr-read'), regs = $$('[data-r]', page);
  var MD = [
    '# Quarterly stock report\n\n',
    'Stock levels at the three warehouses were checked on 30 June. Orders above the reorder point are shipped within two days.\n\n',
    '| Warehouse | Units |\n|---|---|\n| Pune | 1,240 |\n| Nagpur | 860 |\n| Indore | 1,015 |\n\n',
    '$$R = D \\times L + S$$\n'
  ];
  var run = 0;
  function read() {
    var my = ++run; out.textContent = ''; regs.forEach(function (r) { r.classList.remove('on', 'done'); });
    page.classList.add('scanning'); Snd.sweep && Snd.sweep(1.4);
    var k = 0;
    (function next() {
      if (my !== run) return;
      if (k >= MD.length) { page.classList.remove('scanning'); $('#ocr-n').textContent = 'Markdown, 4 regions'; return; }
      var r = regs[k]; r.classList.add('on'); var s = MD[k], i = 0;
      (function type() {
        if (my !== run) return;
        var n = D.reduced() ? s.length : Math.min(s.length, i + 4); out.textContent += s.slice(i, n); i = n;
        if (i < s.length) setTimeout(type, 16); else { r.classList.remove('on'); r.classList.add('done'); Snd.play('tick'); k++; setTimeout(next, D.reduced() ? 0 : 180); }
      })();
    })();
  }
  btn.addEventListener('click', function () { Snd.play('clunk'); read(); });
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { read(); io.disconnect(); } }); }, { threshold: .5 });
  io.observe(page);

})();
