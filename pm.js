/* Delhi PM2.5: a phone-style 7-day forecast, a real map of Delhi with the stations, and the city trace running into the forecast. Data is fetched live, with a bundled copy as fallback. */
(function () {
  var $ = C.$, $$ = C.$$, el = C.el, NS = 'http://www.w3.org/2000/svg';
  var LIVE = 'https://raw.githubusercontent.com/hippomasters/delhi-pm25-forecast/main/report/', FILES = ['forecast', 'city_daily', 'stations'];
  var CATS = [{ n: 'Good', max: 30, lo: '0–30', c: '#35b34a', on: '#0b1f0e' }, { n: 'Satisfactory', max: 60, lo: '31–60', c: '#9fcb3c', on: '#10200c' }, { n: 'Moderate', max: 90, lo: '61–90', c: '#f2c500', on: '#2a2100' },
    { n: 'Poor', max: 120, lo: '91–120', c: '#f28c28', on: '#2a1400' }, { n: 'Very poor', max: 250, lo: '121–250', c: '#e5483c', on: '#fff' }, { n: 'Severe', max: 1e9, lo: 'over 250', c: '#a3204f', on: '#fff' }];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  /* map projection used by data/delhi-map.json (equirectangular, bbox lon 76.8388 to 77.3453, lat 28.4046 to 28.8834) */
  var BB = [76.8388351, 28.4046285, 77.3453379, 28.8834464], VW = 928.3, VH = 1000;
  function px(lon) { return (lon - BB[0]) / (BB[2] - BB[0]) * VW; } function py(lat) { return (BB[3] - lat) / (BB[3] - BB[1]) * VH; }
  function cat(v) { v = Math.round(v); for (var i = 0; i < CATS.length; i++) if (v <= CATS[i].max) return CATS[i]; return CATS[5]; }
  function parse(t) { var L = t.trim().split(/\r?\n/), h = L.shift().split(','); return L.map(function (l) { var p = l.split(','), o = {}; h.forEach(function (k, i) { o[k] = p[i]; }); return o; }); }
  function get(u) { var c = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (c) c.abort(); }, 6000); return fetch(u, { cache: 'no-store', signal: c && c.signal }).then(function (r) { clearTimeout(to); if (!r.ok) throw new Error(r.status); return r.text(); }); }
  function load() { return Promise.all(FILES.map(function (f) { return get(LIVE + f + '.csv'); })).then(function (t) { return { live: true, t: t }; }).catch(function () { return Promise.all(FILES.map(function (f) { return get('data/' + f + '.csv'); })).then(function (t) { return { live: false, t: t }; }); }); }
  function mk(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function dl(d) { var p = d.split('-'); return +p[2] + ' ' + MON[+p[1] - 1]; }
  function dly(d) { return dl(d) + ' ' + d.slice(0, 4); }
  function dow(d) { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(d + 'T00:00:00Z').getUTCDay()]; }

  var lg = $('#legend'); CATS.forEach(function (c) { var s = el('span'); s.style.background = c.c; s.style.color = c.on; s.append(document.createTextNode(c.n), el('small', null, c.lo)); lg.appendChild(s); });

  var F = [], H = [], ST = [], rows = [];

  /* phone: seven days, each with its value tile and the likely range over the category bands */
  function buildPhone() {
    var ul = $('#pm-days'); ul.textContent = ''; rows = [];
    var top = Math.max(300, Math.ceil(Math.max.apply(null, F.map(function (f) { return +f.High90; })) / 50) * 50);
    F.forEach(function (f, i) {
      var v = Math.round(+f.PM25), c = cat(v), li = el('li'), b = el('button', 'day press'); b.type = 'button';
      b.setAttribute('aria-label', dow(f.Date) + ' ' + dl(f.Date) + ': ' + v + ' micrograms per cubic metre, ' + c.n + ', likely range ' + f.Low90 + ' to ' + f.High90);
      var d = el('span', 'd'); d.append(el('b', null, i === 0 ? 'Today' : dow(f.Date)), el('small', null, dl(f.Date)));
      var t = el('span', 'tile', String(v)); t.style.background = c.c; t.style.color = c.on;
      var m = el('span', 'mid'), l1 = el('span', 'l1'); l1.append(el('b', null, c.n), el('em', null, f.Low90 + '–' + f.High90));
      var rb = el('span', 'rb'), bands = el('span', 'bands'), lo = 0;
      CATS.forEach(function (k) { var hi = Math.min(k.max, top); if (lo < top) { var s = el('i'); s.style.left = lo / top * 100 + '%'; s.style.width = (hi - lo) / top * 100 + '%'; s.style.background = k.c; bands.appendChild(s); } lo = k.max; });
      var rg = el('span', 'rng'); rg.style.left = (+f.Low90 / top * 100) + '%'; rg.style.width = ((+f.High90 - +f.Low90) / top * 100) + '%';
      var pt = el('span', 'pt'); pt.style.left = (v / top * 100) + '%';
      rb.append(bands, rg, pt); m.append(l1, rb); b.append(d, t, m); li.appendChild(b); ul.appendChild(li); rows.push(b);
      b.addEventListener('click', function () { rows.forEach(function (r) { r.classList.toggle('sel', r === b); }); $('#trace-read').textContent = dow(f.Date) + ' ' + dly(f.Date) + ': ' + v + ' µg/m³, ' + c.n + ', likely ' + f.Low90 + ' to ' + f.High90 + ' µg/m³.'; if (window.Snd) Snd.play('detent'); });
    });
  }

  /* map: OSM boundary, Yamuna and highways, stations at their real coordinates */
  function buildMap(M) {
    var s = $('#dmap'); s.textContent = ''; s.setAttribute('viewBox', '-30 -30 ' + (VW + 60) + ' ' + (VH + 60));
    mk('path', { d: M.boundary, 'class': 'bd' }, s);
    var cp = mk('clipPath', { id: 'dclip' }, mk('defs', {}, s)); mk('path', { d: M.boundary }, cp);
    mk('path', { d: M.roads, 'class': 'rd', 'clip-path': 'url(#dclip)' }, s);
    mk('path', { d: M.yamuna, 'class': 'yam' }, s);
    var pl = mk('g', { 'class': 'pl' }, s);
    var lab = { 'Connaught Place': [-20, 44, 'end'], 'IGI Airport': [-18, 40, 'end'], 'Red Fort': [-20, -18, 'end'] };
    Object.keys(M.places).forEach(function (k) {
      var p = M.places[k], o = lab[k] || [16, -12, 'start'];
      mk('path', { d: 'M' + p.x + ' ' + (p.y - 13) + 'l11 13l-11 13l-11-13z' }, pl);
      var t = mk('text', { x: p.x + o[0], y: p.y + o[1], 'text-anchor': o[2] }, pl); t.textContent = k;
    });
    var yl = mk('text', { x: 860, y: 600, 'class': 'yl', transform: 'rotate(38 860 600)' }, s); yl.textContent = 'Yamuna';
    var date = ST[0] ? ST[0].Date : '';
    ST.map(function (t) { return { t: t, x: px(+t.Longitude), y: py(+t.Latitude) }; }).sort(function (a, b) { return a.y - b.y; }).forEach(function (p) {
      var v = Math.round(+p.t.PM25), ct = cat(v), g = mk('g', { 'class': 'pin', tabindex: 0, role: 'button', 'aria-label': p.t.Station + ': ' + v + ' micrograms per cubic metre, ' + ct.n }, s);
      mk('circle', { cx: p.x, cy: p.y, r: 13, fill: ct.c, 'class': 'hd' }, g);
      function sel() { $$('.pin', s).forEach(function (q) { q.classList.remove('sel'); }); g.classList.add('sel'); $('#pin-read').textContent = p.t.Station + ': ' + v + ' µg/m³, ' + ct.n + ', ' + dly(p.t.Date) + '.'; if (window.Snd) Snd.play('pop'); }
      g.addEventListener('click', sel); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(); } });
    });
    $('#map-t').textContent = ST.length + ' stations reporting';
    $('#map-s').textContent = 'Latest reading, ' + (date ? dly(date) : '');
  }

  /* chart: the city average for the last 88 days, then the forecast with its likely range */
  function buildTrace() {
    var s = $('#trace'); s.textContent = ''; var W = 640, Ht = 220, L = 40, Rr = 8, T = 22, B = 24, hist = H.slice(-88);
    var pts = hist.map(function (h) { return { d: h.Date, v: +h.PM25, f: false }; }), last = pts[pts.length - 1];
    F.forEach(function (f) { pts.push({ d: f.Date, v: +f.PM25, f: true, lo: +f.Low90, hi: +f.High90 }); });
    var ymax = Math.ceil(Math.max.apply(null, pts.map(function (p) { return p.hi || p.v; })) / 100) * 100;
    function x(i) { return L + i / (pts.length - 1) * (W - L - Rr); } function y(v) { return T + (1 - v / ymax) * (Ht - T - B); }
    var lo = 0; CATS.forEach(function (c) { var hi = Math.min(c.max, ymax); if (lo < ymax) mk('rect', { x: L, y: y(hi), width: W - L - Rr, height: y(lo) - y(hi), fill: c.c, 'class': 'band' }, s); lo = c.max; });
    for (var v = 0; v <= ymax; v += 50) { mk('path', { d: 'M' + L + ' ' + y(v) + 'H' + (W - Rr), 'class': 'gridl' + (v % 100 ? '' : ' m') }, s); if (v % 100 === 0) { var t = mk('text', { x: L - 6, y: y(v) + 3, 'text-anchor': 'end', 'class': 'axt' }, s); t.textContent = v; } }
    var yl = mk('text', { x: L, y: 12, 'class': 'axt' }, s); yl.textContent = 'µg/m³';
    pts.forEach(function (p, i) { if (p.d.slice(8) === '01') { mk('path', { d: 'M' + x(i) + ' ' + T + 'V' + (Ht - B), 'class': 'gridl m' }, s); var t2 = mk('text', { x: x(i) + 3, y: Ht - 8, 'class': 'axt' }, s); t2.textContent = MON[+p.d.slice(5, 7) - 1]; } });
    var hl = pts.filter(function (p) { return !p.f; }).map(function (p, i) { return x(i) + ',' + y(p.v); }).join(' '); mk('polyline', { points: hl, 'class': 'pen' }, s);
    var n0 = hist.length - 1, fp = pts.slice(n0).map(function (p, i) { return x(n0 + i) + ',' + y(p.v); }).join(' ');
    var up = pts.slice(n0 + 1).map(function (p, i) { return x(n0 + 1 + i) + ',' + y(p.hi); }), dn = pts.slice(n0 + 1).map(function (p, i) { return x(n0 + 1 + i) + ',' + y(p.lo); }).reverse();
    mk('polygon', { points: x(n0) + ',' + y(last.v) + ' ' + up.join(' ') + ' ' + dn.join(' '), fill: 'rgba(212,56,44,.16)' }, s); mk('polyline', { points: fp, 'class': 'pen f' }, s);
    mk('text', { x: x(n0 + 1) - 4, y: T + 12, 'class': 'axt', 'text-anchor': 'end', fill: '#a92a20' }, s).textContent = 'forecast →';
    var ch = mk('line', { y1: T, y2: Ht - B, 'class': 'cross', visibility: 'hidden' }, s), dot = mk('circle', { r: 4, fill: '#fff', stroke: '#1c2a31', 'stroke-width': 2, visibility: 'hidden' }, s), rd = $('#trace-read');
    function at(e) { var r = s.getBoundingClientRect(), xx = (e.clientX - r.left) / r.width * W, i = Math.round((xx - L) / (W - L - Rr) * (pts.length - 1)); i = Math.max(0, Math.min(pts.length - 1, i)); var p = pts[i], c = cat(p.v);
      ch.setAttribute('x1', x(i)); ch.setAttribute('x2', x(i)); ch.setAttribute('visibility', 'visible'); dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(p.v)); dot.setAttribute('visibility', 'visible');
      rd.textContent = dow(p.d) + ' ' + dly(p.d) + ': ' + Math.round(p.v) + ' µg/m³, ' + c.n + (p.f ? ' (forecast, likely ' + p.lo + ' to ' + p.hi + ')' : ' (recorded city average)'); }
    s.addEventListener('pointermove', at); s.addEventListener('pointerdown', at);
    s.addEventListener('pointerleave', function () { ch.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); });
  }

  Promise.all([load(), Promise.resolve(window.DELHI_MAP)]).then(function (r) {
    var d = r[0]; F = parse(d.t[0]); H = parse(d.t[1]); ST = parse(d.t[2]);
    $('#pm-made').textContent = 'Forecast made ' + dl(F[0].forecast_issued.slice(0, 10)) + (d.live ? ', live' : '');
    buildPhone(); buildTrace(); buildMap(r[1]);
  }).catch(function () { $('#pm-made').textContent = 'Forecast unavailable'; });
})();
