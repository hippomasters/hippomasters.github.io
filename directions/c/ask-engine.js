/* Small client-side retrieval over CORPUS: BM25 keyword scoring, a rerank pass, then an extractive cited answer. No network, no model. */
(function () {
  var STOP = 'a an the and or of to in on for with is are was were be been it its this that these those do does did you your i my me we our what how why when who which where can could would should will about from at by as into than then so if not no yes'.split(' ');
  var SYN = { hallucinat: 'guard citation answerable guess', making: 'guess', faster: 'speed', speed: 'faster', fast: 'speed', small: 'smaller shrink', compress: 'quantization smaller shrink', compressed: 'quantization smaller', quantize: 'quantization', accurate: 'miss error backtest score', accuracy: 'score miss error', precise: 'score', stack: 'stack python pytorch', tools: 'stack', technology: 'stack', skills: 'stack', languages: 'stack', ship: 'released', shipped: 'released published hugging', built: 'released', hired: 'student engineer', role: 'engineer student', who: 'student engineer', test: 'evaluation benchmark backtest', tested: 'evaluation benchmark', eval: 'evaluation', evaluate: 'evaluation benchmark', latency: 'median seconds', rag: 'retrieval hybrid rerank', retrieval: 'hybrid reranked search', llm: 'language model ollama', serving: 'vllm serving', serve: 'vllm serving', forecast: 'forecast predicts', pollution: 'pm2.5 delhi', air: 'pm2.5 delhi', kernel: 'kernel module wmi', keyboard: 'keyboard rgb zones', spotify: 'spotify panel', linux: 'linux desktop kernel' };
  function stem(w) { return w.replace(/(ing|ed|es|s)$/, function (m) { return w.length > 5 ? '' : m; }); }
  function tok(s) {
    var out = [];
    s.toLowerCase().replace(/[^a-z0-9.+µ ]/g, ' ').split(/\s+/).forEach(function (w) { if (w && STOP.indexOf(w) < 0) out.push(stem(w)); });
    return out;
  }
  function expand(q) {
    var base = tok(q), extra = [];
    if (/making .*up|hallucinat|invent|fabricat|trust|reliab|ground|wrong answer|lie/i.test(q)) extra = extra.concat(tok('guess citation answerable check supports unsupported says so'));
    if (/who are you|about you|yourself|background|study|student|degree/i.test(q)) extra = extra.concat(tok('student engineer nmims'));
    if (/how fast|speed|quick/i.test(q)) extra = extra.concat(tok('faster seconds pages hour median'));
    q.toLowerCase().replace(/[^a-z0-9. ]/g, ' ').split(/\s+/).forEach(function (w) { Object.keys(SYN).forEach(function (k) { if (w.indexOf(k) === 0) extra = extra.concat(tok(SYN[k])); }); });
    return { base: base, extra: extra };
  }
  var docs = CORPUS.map(function (d) { var t = tok(d.p + ' ' + d.t); return { t: t, len: t.length, tf: t.reduce(function (m, w) { m[w] = (m[w] || 0) + 1; return m; }, {}) }; });
  var N = docs.length, avg = docs.reduce(function (a, d) { return a + d.len; }, 0) / N, df = {};
  docs.forEach(function (d) { Object.keys(d.tf).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
  function bm25(terms, d, wt) {
    var s = 0;
    terms.forEach(function (w) { var f = d.tf[w]; if (!f) return; var idf = Math.log(1 + (N - df[w] + .5) / (df[w] + .5)); s += wt * idf * (f * 2.2) / (f + 1.2 * (.25 + .75 * d.len / avg)); });
    return s;
  }
  window.AskMine = {
    answer: function (q) {
      var ex = expand(q), grams = [];
      for (var i = 0; i < ex.base.length - 1; i++) grams.push(ex.base[i] + ' ' + ex.base[i + 1]);
      var scored = docs.map(function (d, i) { return { i: i, kw: bm25(ex.base, d, 1) + bm25(ex.extra, d, .5) }; });
      scored.sort(function (a, b) { return b.kw - a.kw; });
      var pool = scored.slice(0, 8).filter(function (x) { return x.kw > 0; });
      pool.forEach(function (x) { // rerank: phrase overlap and project-name match
        var txt = tok(CORPUS[x.i].t).join(' '), b = 0;
        grams.forEach(function (g) { if (txt.indexOf(g) > -1) b += 1.2; });
        var pn = tok(CORPUS[x.i].p); ex.base.forEach(function (w) { if (pn.indexOf(w) > -1) b += .8; });
        x.score = x.kw + b;
      });
      pool.sort(function (a, b) { return b.score - a.score; });
      var top = pool.slice(0, 3), cover = 0;
      if (top.length) { var dd = docs[top[0].i]; ex.base.forEach(function (w) { if (dd.tf[w]) cover++; }); ex.extra.forEach(function (w) { if (dd.tf[w]) cover += .5; }); }
      var ok = top.length && top[0].score >= 1.3 && (ex.base.length + ex.extra.length) > 0 && (ex.base.length < 3 || cover >= 1.5);
      if (!ok) return { answerable: false, hits: top, cites: [], answer: 'My projects do not cover that.', pool: pool.length, terms: ex.base };
      var keep = [top[0]];
      if (top[1] && top[1].score >= top[0].score * .72 && CORPUS[top[1].i].p === CORPUS[top[0].i].p) keep.push(top[1]);
      return { answerable: true, hits: top, cites: keep.map(function (x) { return x.i; }), answer: keep.map(function (x) { return CORPUS[x.i].t; }).join(' '), pool: pool.length, terms: ex.base };
    }
  };
})();
