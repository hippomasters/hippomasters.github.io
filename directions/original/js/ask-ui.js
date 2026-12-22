/* "Ask about my work": keyword search over the project notes. Shows the quoted note and where it comes from. */
(function () {
  var form = document.getElementById('ask-form'); if (!form) return;
  var inp = document.getElementById('ask-q'), out = document.getElementById('ask-out'), sam = document.getElementById('ask-samples');
  var REPO = 'https://github.com/hippomasters/';
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function run(q) {
    q = q.trim(); if (!q) return;
    var r = AskMine.answer(q); out.textContent = '';
    out.appendChild(el('p', 'ask-a', r.answer));
    if (r.answerable) {
      out.appendChild(el('p', 'ask-meta', r.cites.length === 1 ? 'Quoted from 1 note' : 'Quoted from ' + r.cites.length + ' notes'));
      var ul = el('ul', 'ask-cites');
      r.cites.forEach(function (i, n) {
        var d = CORPUS[i], li = el('li'); li.appendChild(el('b', null, '[' + (n + 1) + ']'));
        var link = d.r ? REPO + d.r : 'https://github.com/hippomasters';
        var a = el('a', null, d.r ? d.p + ', repository ' + d.r : 'GitHub profile'); a.href = link; a.rel = 'noopener'; li.appendChild(a);
        ul.appendChild(li);
      });
      out.appendChild(ul);
    } else {
      out.appendChild(el('p', 'ask-meta', 'Nothing to quote'));
      out.appendChild(el('p', 'ask-hint', 'Try a question about Audio Q&A, Document AI, the Delhi forecast, Vinyl Bar, OKeyLitCtl or the stack.'));
    }
    if (window.SND) SND.play(r.answerable ? 'answer' : 'refuse');
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); run(inp.value); });
  ASK_SAMPLES.forEach(function (s) {
    var b = el('button', 'chip-q', s); b.type = 'button';
    b.addEventListener('click', function () { inp.value = s; run(s); });
    sam.appendChild(b);
  });
})();
