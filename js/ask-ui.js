/* "Ask about my work": runs AskMine in the page and shows the cited result. */
(function () {
  var form = document.getElementById('ask-form'); if (!form) return;
  var inp = document.getElementById('ask-q'), out = document.getElementById('ask-out'), sam = document.getElementById('ask-samples');
  var REPO = 'https://github.com/hippomasters/';
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function run(q) {
    q = q.trim(); if (!q) return;
    var r = AskMine.answer(q); out.textContent = '';
    out.appendChild(el('p', 'ask-a', r.answer));
    var meta = el('p', 'ask-meta', r.answerable ? 'Cited from ' + r.cites.length + (r.cites.length === 1 ? ' passage' : ' passages') + ' in my project notes' : 'answerable: false');
    out.appendChild(meta);
    if (r.answerable) {
      var ul = el('ul', 'ask-cites');
      r.cites.forEach(function (i, n) {
        var d = CORPUS[i], li = el('li'); li.appendChild(el('b', null, '[' + (n + 1) + ']'));
        if (d.r) { var a = el('a', null, d.p); a.href = REPO + d.r; a.rel = 'noopener'; li.appendChild(a); } else li.appendChild(el('span', null, d.p));
        ul.appendChild(li);
      });
      out.appendChild(ul);
    }
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); run(inp.value); });
  ASK_SAMPLES.forEach(function (s) {
    var b = el('button', 'chip-q', s); b.type = 'button';
    b.addEventListener('click', function () { inp.value = s; run(s); });
    sam.appendChild(b);
  });
})();
