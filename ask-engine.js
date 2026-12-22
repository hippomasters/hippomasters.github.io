/* Keyword search over CORPUS: BM25 scoring with light stemming and a few synonyms, a project-name boost, then an extractive answer.
   The answer is the matching note itself, quoted word for word, with its source. No network, no language model. If the notes do not cover the question, it refuses. */
(function () {
  var STOP = ('a an the and or of to in on for with is are was were be been being it its this that these those do does did you your yours i my me we our us what whats how why when who whom which where can could would should will shall about from at by as into than then so if not no yes ' +
    'tell show give please much many any some more most very also just like get got has have had having there their they them he him his she her aditya adityas up make made makes come comes avoid stop prevent kind exactly really').split(' ');
  var SYN = {
    hallucinat: 'guess citation answerable refuse', invent: 'guess citation refuse', fabricat: 'guess citation refuse', halluc: 'guess citation refuse', madeup: 'guess citation refuse', trust: 'citation check verify', reliab: 'check verify citation',
    faster: 'speed throughput seconds', fast: 'speed seconds', quick: 'speed seconds', slow: 'speed latency', small: 'size smaller shrink', compress: 'quantization gptq size', quantiz: 'gptq weights bits',
    accura: 'score error backtest results', precis: 'score results', error: 'miss backtest score', miss: 'miss error',
    pollut: 'pm2.5 delhi air', air: 'pm2.5 delhi', forecast: 'forecast predicts backtest', predict: 'forecast',
    speech: 'transcribe cohere diarization whisper', recogni: 'transcribe speech', key: 'keyboard', backlight: 'keyboard rgb colours', rgb: 'keyboard colours zones', light: 'keyboard backlight',
    music: 'spotify', song: 'spotify', player: 'spotify', playlist: 'spotify library',
    stack: 'stack python pytorch', tool: 'stack', technolog: 'stack', skill: 'stack', language: 'stack python', framework: 'stack langchain',
    test: 'tests evaluation benchmark backtest', eval: 'evaluation benchmark', metric: 'results evaluation score', benchmark: 'evaluation benchmark results',
    hire: 'student engineer roles', role: 'engineer student', degree: 'student b.tech', study: 'student b.tech', educat: 'student b.tech', univers: 'student nmims', college: 'student nmims',
    llm: 'language model ollama qwen', rag: 'retrieval hybrid rerank', search: 'retrieval keyword vector', retriev: 'hybrid rerank search',
    cloud: 'local gpu private', server: 'local gpu', weather: 'weather era5 jma open-meteo', privacy: 'local private', private: 'local gpu', offline: 'local gpu', local: 'local gpu',
    ocr: 'document paddleocr pages', pdf: 'document pages', scan: 'document pages',
    install: 'install dkms make pip', safe: 'safety checks', secur: 'safety security',
    hardwar: 'laptop supported', laptop: 'laptop supported hardware', gpu: 'gpu rtx hardware',
    github: 'github repository contact', contact: 'contact github hugging', email: 'contact', reach: 'contact',
    limit: 'limitation limits', weak: 'limits limitation', problem: 'limitation limits', fail: 'limitation limits'
  };
  var PROJ = [
    { re: /audio|meeting|transcri|speaker|recording|whisper|diariz/, p: 'Audio Q&A RAG' },
    { re: /document|ocr|paddle|gptq|quantiz|compress|omnidoc|capstone|vllm/, p: 'PaddleOCR-VL Quantization' },
    { re: /delhi|pm2|pollut|air\b|forecast|cpcb|aqi/, p: 'Delhi PM2.5 forecast' },
    { re: /vinyl|spotify|waybar|spotifyd|panel/, p: 'Vinyl Bar' },
    { re: /okeylit|omen|keyboard|rgb|backlight|wmi|kernel|dkms/, p: 'OKeyLitCtl' }
  ];
  function stem(w) {
    if (w.length > 6 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 5) w = w.replace(/(ing|ed|es)$/, '');
    if (w.length > 3) w = w.replace(/s$/, '');
    return w;
  }
  function tok(s) {
    var out = [];
    s.toLowerCase().replace(/pm2\.5/g, 'pm25').replace(/q&a/g, 'qa').replace(/µg\/m³/g, 'ugm3').replace(/[^a-z0-9+_ ]/g, ' ').split(/\s+/).forEach(function (w) {
      if (w && STOP.indexOf(w) < 0) out.push(stem(w));
    });
    return out;
  }
  function expand(q) {
    q = q.replace(/made[- ]up|(making|make|makes|made) (things|stuff|facts|answers|stories) up/ig, 'hallucination');
    var base = tok(q), extra = [], lq = q.toLowerCase().replace(/[^a-z0-9. ]/g, ' ');
    var alt = {};
    lq.split(/\s+/).forEach(function (w) { Object.keys(SYN).forEach(function (k) { if (w.indexOf(k) === 0) { var t = tok(SYN[k]); extra = extra.concat(t); var s = tok(w)[0]; if (s) alt[s] = (alt[s] || []).concat(t); } }); });
    if (/hallucinat|invent|fabricat/i.test(q)) extra = extra.concat(tok('guess citation answerable refuse verify'));
    if (/who are you|about you|yourself|background/i.test(q)) extra = extra.concat(tok('student engineer nmims'));
    var projects = []; PROJ.forEach(function (x) { if (x.re.test(lq)) projects.push(x.p); });
    return { base: base, extra: extra, projects: projects, alt: alt };
  }
  var docs = CORPUS.map(function (d) {
    var main = tok(d.t + ' ' + d.p), kw = tok(d.k || ''), tf = {};
    main.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
    kw.forEach(function (w) { tf[w] = (tf[w] || 0) + .6; });
    return { tf: tf, len: main.length + kw.length * .6 };
  });
  var N = docs.length, avg = docs.reduce(function (a, d) { return a + d.len; }, 0) / N, df = {};
  docs.forEach(function (d) { Object.keys(d.tf).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
  function bm25(terms, d, wt) {
    var s = 0;
    terms.forEach(function (w) { var f = d.tf[w]; if (!f) return; var idf = Math.log(1 + (N - df[w] + .5) / (df[w] + .5)); s += wt * idf * (f * 2.2) / (f + 1.2 * (.25 + .75 * d.len / avg)); });
    return s;
  }
  window.AskMine = {
    answer: function (q) {
      var ex = expand(q), uniq = ex.base.filter(function (w, i, a) { return a.indexOf(w) === i; });
      var grams = []; for (var i = 0; i < ex.base.length - 1; i++) grams.push(ex.base[i] + ' ' + ex.base[i + 1]);
      var scored = docs.map(function (d, i) {
        var s = bm25(uniq, d, 1) + bm25(ex.extra, d, .45), c = 0;
        uniq.forEach(function (w) { if (d.tf[w] || (ex.alt[w] || []).some(function (a) { return d.tf[a]; })) c++; });
        return { i: i, kw: s, cov: uniq.length ? c / uniq.length : 0 };
      });
      scored.sort(function (a, b) { return b.kw - a.kw; });
      var pool = scored.slice(0, 10).filter(function (x) { return x.kw > 0; });
      var rare = null, rareIdf = 0; // the rarest question word that appears in the notes
      uniq.forEach(function (w) { if (df[w]) { var idf = Math.log(1 + (N - df[w] + .5) / (df[w] + .5)); if (idf > rareIdf) { rareIdf = idf; rare = w; } } });
      pool.forEach(function (x) { // rerank: phrase overlap, project named in the question, the rarest word
        if (rare && docs[x.i].tf[rare] >= 1) x.score0 = 1.5;
        var d = CORPUS[x.i], txt = tok(d.t).join(' '), b = 0;
        grams.forEach(function (g) { if (txt.indexOf(g) > -1) b += 1.2; });
        if (ex.projects.indexOf(d.p) > -1) b += 1.6;
        var kws = tok(d.k || ''); uniq.forEach(function (w) { if (kws.indexOf(w) > -1) b += .9; });
        if (/^\s*(what is|what's|what are|tell me about|explain|describe)\b/i.test(q) && (d.k || '').indexOf('overview') > -1) b += 2.5;
        x.score = x.kw + b + (x.score0 || 0);
      });
      pool.sort(function (a, b) { return b.score - a.score; });
      var top = pool.slice(0, 3), t0 = top[0];
      var ok = !!t0 && uniq.length > 0 && t0.score >= 2.2 && (t0.cov >= .5 || (uniq.length >= 4 && t0.cov >= .34 && t0.score >= 5));
      if (!ok) return { answerable: false, cites: [], answer: 'My project notes do not cover that.', terms: uniq };
      var keep = [t0];
      if (top[1] && top[1].score >= t0.score * .66 && CORPUS[top[1].i].p === CORPUS[t0.i].p) keep.push(top[1]);
      return { answerable: true, cites: keep.map(function (x) { return x.i; }), answer: keep.map(function (x) { return CORPUS[x.i].t; }).join(' '), terms: uniq, score: t0.score };
    }
  };
})();
