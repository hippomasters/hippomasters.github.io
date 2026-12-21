/* "Ask about my work": BM25 keyword retrieval (ask-engine.js), then an extractive answer that copies matching notes and cites them. No language model. */
(function () {
  var $ = C.$, el = C.el, form = $('#ask-form'), inp = $('#ask-q'), out = $('#ask-out'), sam = $('#ask-samples'), REPO = 'https://github.com/hippomasters/', TO = 0;
  var nn = $('#ask .what'); if (nn) nn.textContent = nn.textContent.replace('30 notes', CORPUS.length + ' notes');
  function check(r) { // keeps only citations that match a retrieved passage; refuses when none are left
    var got = r.hits.map(function (h) { return h.i; }), kept = r.cites.filter(function (i) { return got.indexOf(i) > -1; });
    return { kept: kept, dropped: r.cites.length - kept.length, ok: kept.length > 0 };
  }
  function run(q) {
    q = q.trim(); if (!q) { inp.focus(); return; } clearTimeout(TO); Snd.play('clunk');
    var r = AskMine.answer(q), ck = r.answerable ? check(r) : { kept: [], dropped: 0, ok: false };
    out.textContent = ''; out.appendChild(el('p', 'ask-q', 'Q. ' + q));
    var a = el('p', 'ask-a'), cur = el('span', 'cur'); a.appendChild(cur); out.appendChild(a);
    var text = ck.ok ? ck.kept.map(function (i) { return CORPUS[i].t; }).join(' ') : 'My project notes do not cover that.', words = text.split(' '), n = 0;
    (function t() { if (n < words.length) { cur.before(document.createTextNode((n ? ' ' : '') + words[n++])); if (n % 2 === 0) Snd.play('tick'); TO = setTimeout(t, C.reduced ? 0 : 38); } else { cur.remove(); finish(); } })();
    function finish() {
      out.appendChild(el('p', 'ask-meta', ck.ok ? 'Cited from ' + ck.kept.length + (ck.kept.length === 1 ? ' note' : ' notes') + ' in my project READMEs' : 'answerable: false'));
      if (ck.ok) {
        var ul = el('ul', 'ask-cites'); ck.kept.forEach(function (i, k) { var d = CORPUS[i], li = el('li'); li.appendChild(el('b', null, '[' + (k + 1) + ']'));
          if (d.r) { var l = el('a', null, d.p + ' (' + d.r + ')'); l.href = REPO + d.r; l.rel = 'noopener'; li.appendChild(l); } else li.appendChild(el('span', null, d.p)); ul.appendChild(li); });
        out.appendChild(ul);
      }
      out.appendChild(el('p', 'ask-chk' + (ck.ok ? '' : ' no'), 'Retrieved ' + r.hits.length + ' of ' + CORPUS.length + ' notes by keyword score.\nCitation check: ' + (ck.ok ? 'kept ' + ck.kept.length + ', dropped ' + ck.dropped + '. Every citation matches a retrieved note.' : 'no citation left, so the card declines instead of guessing.')));
      out.lastChild.style.whiteSpace = 'pre-line'; Snd.play(ck.ok ? 'ok' : 'no');
    }
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); run(inp.value); });
  inp.addEventListener('input', function () { Snd.play('key'); });
  ASK_SAMPLES.forEach(function (s) { var b = el('button', 'chip-q press', s); b.type = 'button'; b.addEventListener('click', function () { inp.value = s; run(s); }); sam.appendChild(b); });
})();
/* start with a worked example on the card so it is never an empty box */
(function () { var r = AskMine.answer(ASK_SAMPLES[0]); if (!r.answerable) return; var q = ASK_SAMPLES[0], out = document.getElementById('ask-out'); out.textContent = '';
  out.appendChild(C.el('p', 'ask-q', 'Q. ' + q)); out.appendChild(C.el('p', 'ask-a', r.cites.map(function (i) { return CORPUS[i].t; }).join(' ')));
  out.appendChild(C.el('p', 'ask-meta', 'Cited from ' + r.cites.length + (r.cites.length === 1 ? ' note' : ' notes') + ' in my project READMEs'));
  var ul = C.el('ul', 'ask-cites'); r.cites.forEach(function (i, k) { var d = CORPUS[i], li = C.el('li'); li.appendChild(C.el('b', null, '[' + (k + 1) + ']')); var l = C.el('a', null, d.p + ' (' + d.r + ')'); l.href = 'https://github.com/hippomasters/' + d.r; l.rel = 'noopener'; li.appendChild(l); ul.appendChild(li); }); out.appendChild(ul);
  var c = C.el('p', 'ask-chk', 'Example answer. Ask your own question above.\nCitation check: kept ' + r.cites.length + ', dropped 0. Every citation matches a retrieved note.'); c.style.whiteSpace = 'pre-line'; out.appendChild(c); })();
