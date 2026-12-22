/* Delhi PM2.5: forecast card with seven glass tubes, a dial gauge, a chart-recorder trace and a station pin board. Data is fetched live, with a bundled copy as fallback. */
(function () {
  var $ = C.$, $$ = C.$$, el = C.el, NS = 'http://www.w3.org/2000/svg';
  var LIVE = 'https://raw.githubusercontent.com/hippomasters/delhi-pm25-forecast/main/report/', FILES = ['forecast', 'city_daily', 'stations'];
  var CATS = [{ n: 'Good', max: 30, lo: '0–30', c: '#35b34a' }, { n: 'Satisfactory', max: 60, lo: '31–60', c: '#9fcb3c' }, { n: 'Moderate', max: 90, lo: '61–90', c: '#f2c500' },
    { n: 'Poor', max: 120, lo: '91–120', c: '#f28c28' }, { n: 'Very poor', max: 250, lo: '121–250', c: '#e5483c' }, { n: 'Severe', max: 1e9, lo: 'over 250', c: '#a3204f' }];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function cat(v) { v = Math.round(v); for (var i = 0; i < CATS.length; i++) if (v <= CATS[i].max) return CATS[i]; return CATS[5]; }
  function parse(t) { var L = t.trim().split(/\r?\n/), h = L.shift().split(','); return L.map(function (l) { var p = l.split(','), o = {}; h.forEach(function (k, i) { o[k] = p[i]; }); return o; }); }
  function get(u) { var c = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (c) c.abort(); }, 6000); return fetch(u, { cache: 'no-store', signal: c && c.signal }).then(function (r) { clearTimeout(to); if (!r.ok) throw new Error(r.status); return r.text(); }); }
  function load() { return Promise.all(FILES.map(function (f) { return get(LIVE + f + '.csv'); })).then(function (t) { return { live: true, t: t }; }).catch(function () { return Promise.all(FILES.map(function (f) { return get('data/' + f + '.csv'); })).then(function (t) { return { live: false, t: t }; }); }); }
  function mk(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function dl(d) { var p = d.split('-'); return +p[2] + ' ' + MON[+p[1] - 1]; }
  function dly(d) { return dl(d) + ' ' + d.slice(0, 4); }
  function dow(d) { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(d + 'T00:00:00Z').getUTCDay()]; }

  /* legend */
  var lg = $('#legend'); CATS.forEach(function (c) { var s = el('span'); s.style.background = c.c; s.append(document.createTextNode(c.n), el('small', null, c.lo)); lg.appendChild(s); });

  var F = [], H = [], ST = [], sel = 0, tubes = [];
  var SM = 300;

  function gaugeInit() {
    var g = $('#gauge'), cx = 120, cy = 130, R = 100, r0 = 74; g.textContent = '';
    function pt(v, r) { var a = Math.PI * (1 - Math.min(v, SM) / SM); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }
    mk('path', { d: 'M12 134A108 108 0 0 1 228 134Z', 'class': 'g-face' }, g);
    var lo = 0; CATS.forEach(function (c) {
      var hi = Math.min(c.max, SM); if (lo >= SM) return; var a = pt(lo, R), b = pt(hi, R), a2 = pt(hi, r0), b2 = pt(lo, r0);
      mk('path', { d: 'M' + a + 'A' + R + ' ' + R + ' 0 0 1 ' + b + 'L' + a2 + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + b2 + 'Z', fill: c.c, stroke: '#1c2a31', 'stroke-width': 1.5 }, g); lo = hi + 0;
    });
    [0, 30, 60, 90, 120, 250, 300].forEach(function (v) { var a = pt(v, r0 - 2), b = pt(v, r0 - 10), t = pt(v, r0 - 20); mk('path', { d: 'M' + a + 'L' + b, 'class': 'g-tick' }, g); var tx = mk('text', { x: t[0], y: t[1] + 3, 'class': 'g-num' }, g); tx.textContent = v; });
    var n = mk('g', { id: 'g-n' }, g); mk('path', { d: 'M120 130L120 48', 'class': 'g-needle' }, n); mk('circle', { cx: 120, cy: 130, r: 8, 'class': 'g-pin' }, g);
    n.style.transform = 'rotate(-90deg)';
  }
  gaugeInit();

  function readout() {
    var f = F[sel], v = +f.PM25, c = cat(v);
    $('#pm-day').textContent = f.DayLabel + ', forecast'; $('#pm-val').textContent = Math.round(v); var ce = $('#pm-cat'); ce.textContent = c.n; ce.style.color = c.c === '#a3204f' ? '#ff8fb1' : c.c;
    $('#pm-range').textContent = 'Likely range ' + f.Low90 + ' to ' + f.High90 + ' µg/m³ (90%)';
    $('#g-n').style.transform = 'rotate(' + (-90 + Math.min(v, SM) / SM * 180) + 'deg)';
    tubes.forEach(function (t, i) { t.setAttribute('aria-pressed', String(i === sel)); });
    $('#gauge').setAttribute('aria-label', 'Gauge: ' + f.DayLabel + ' forecast ' + Math.round(v) + ' micrograms per cubic metre, ' + c.n);
  }
  function pick(i, sound) { sel = i; readout(); if (sound) Snd.play('detent'); }

  function buildTubes() {
    var box = $('#tubes'); box.textContent = ''; tubes = [];
    var ax = el('div', 'axis'); ax.setAttribute('aria-hidden', 'true'); box.appendChild(ax);
    SM = Math.max(300, Math.ceil(Math.max.apply(null, F.map(function (f) { return +f.High90; })) / 50) * 50);
    [0, 100, 200, 300].filter(function (v) { return v <= SM; }).forEach(function (v) { var s = el('span', null, v); s.style.bottom = (3 + v / SM * 100 * 0.97) + '%'; ax.appendChild(s); });
    F.forEach(function (f, i) {
      var v = +f.PM25, c = cat(v), b = el('button', 'tube press'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', f.DayLabel + ': ' + Math.round(v) + ' micrograms per cubic metre, ' + c.n + ', likely range ' + f.Low90 + ' to ' + f.High90);
      var gl = el('span', 'glassv'), fl = el('span', 'fill'), rg = el('span', 'rng'); fl.style.setProperty('--c', c.c); fl.style.setProperty('--h', '0%');
      var lo = +f.Low90 / SM * 100, hi = Math.min(100, +f.High90 / SM * 100); rg.style.bottom = lo + '%'; rg.style.height = Math.max(2, hi - lo) + '%';
      gl.append(fl, rg); b.append(gl, el('span', 'v', Math.round(v)), el('span', 'rg2', f.Low90 + '–' + f.High90), el('span', 'dn', f.DayLabel)); box.appendChild(b); tubes.push(b);
      b.addEventListener('click', function () { pick(i, true); });
      setTimeout(function () { fl.style.setProperty('--h', Math.min(100, v / SM * 100) + '%'); }, 120 + i * 90);
    });
  }

  function buildTrace() {
    var s = $('#trace'); s.textContent = ''; var W = 640, Ht = 220, L = 40, Rr = 8, T = 10, B = 24, hist = H.slice(-88);
    var pts = hist.map(function (h) { return { d: h.Date, v: +h.PM25, f: false }; }), last = pts[pts.length - 1];
    F.forEach(function (f) { pts.push({ d: f.Date, v: +f.PM25, f: true, lo: +f.Low90, hi: +f.High90 }); });
    var ymax = Math.ceil(Math.max.apply(null, pts.map(function (p) { return p.hi || p.v; })) / 100) * 100;
    function x(i) { return L + i / (pts.length - 1) * (W - L - Rr); } function y(v) { return T + (1 - v / ymax) * (Ht - T - B); }
    var lo = 0; CATS.forEach(function (c) { var hi = Math.min(c.max, ymax); if (lo < ymax) mk('rect', { x: L, y: y(hi), width: W - L - Rr, height: y(lo) - y(hi), fill: c.c, 'class': 'band' }, s); lo = c.max; });
    for (var v = 0; v <= ymax; v += 50) { mk('path', { d: 'M' + L + ' ' + y(v) + 'H' + (W - Rr), 'class': 'gridl' + (v % 100 ? '' : ' m') }, s); if (v % 100 === 0) { var t = mk('text', { x: L - 6, y: y(v) + 3, 'text-anchor': 'end', 'class': 'axt' }, s); t.textContent = v; } }
    pts.forEach(function (p, i) { if (p.d.slice(8) === '01') { mk('path', { d: 'M' + x(i) + ' ' + T + 'V' + (Ht - B), 'class': 'gridl m' }, s); var t2 = mk('text', { x: x(i) + 3, y: Ht - 8, 'class': 'axt' }, s); t2.textContent = MON[+p.d.slice(5, 7) - 1]; } });
    var hl = pts.filter(function (p) { return !p.f; }).map(function (p, i) { return x(i) + ',' + y(p.v); }).join(' '); mk('polyline', { points: hl, 'class': 'pen' }, s);
    var n0 = hist.length - 1, fp = pts.slice(n0).map(function (p, i) { return x(n0 + i) + ',' + y(p.v); }).join(' ');
    var up = pts.slice(n0 + 1).map(function (p, i) { return x(n0 + 1 + i) + ',' + y(p.hi); }), dn = pts.slice(n0 + 1).map(function (p, i) { return x(n0 + 1 + i) + ',' + y(p.lo); }).reverse();
    mk('polygon', { points: x(n0) + ',' + y(last.v) + ' ' + up.join(' ') + ' ' + dn.join(' '), fill: 'rgba(212,56,44,.16)' }, s); mk('polyline', { points: fp, 'class': 'pen f' }, s);
    mk('text', { x: x(n0 + 1) + 4, y: T + 12, 'class': 'axt', fill: '#a92a20' }, s).textContent = 'forecast';
    var ch = mk('line', { y1: T, y2: Ht - B, 'class': 'cross', visibility: 'hidden' }, s), dot = mk('circle', { r: 4, fill: '#fff', stroke: '#1c2a31', 'stroke-width': 2, visibility: 'hidden' }, s), rd = $('#trace-read');
    function at(e) { var r = s.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W, i = Math.round((px - L) / (W - L - Rr) * (pts.length - 1)); i = Math.max(0, Math.min(pts.length - 1, i)); var p = pts[i], c = cat(p.v);
      ch.setAttribute('x1', x(i)); ch.setAttribute('x2', x(i)); ch.setAttribute('visibility', 'visible'); dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(p.v)); dot.setAttribute('visibility', 'visible');
      rd.textContent = dow(p.d) + ' ' + dly(p.d) + ': ' + Math.round(p.v) + ' µg/m³, ' + c.n + (p.f ? ' (forecast, range ' + p.lo + ' to ' + p.hi + ')' : ' (city average recorded)'); if (p.f) { var k = F.findIndex(function (f) { return f.Date === p.d; }); if (k >= 0 && k !== sel && e.type === 'pointerdown') pick(k, true); } }
    s.addEventListener('pointermove', at); s.addEventListener('pointerdown', at);
    s.addEventListener('pointerleave', function () { ch.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); });
  }

  function buildPins() {
    var s = $('#pins'); s.textContent = ''; var la = ST.map(function (t) { return +t.Latitude; }), lo = ST.map(function (t) { return +t.Longitude; });
    var a = Math.min.apply(null, la), b = Math.max.apply(null, la), c = Math.min.apply(null, lo), d = Math.max.apply(null, lo);
    var date = ST[0] ? ST[0].Date : '';
    var W = 320, Hh = 320, k = Math.cos((a + b) / 2 * Math.PI / 180), dx = (d - c) * k, dy = b - a, sc = Math.min((W - 70) / dx, (Hh - 70) / dy), ox = (W - dx * sc) / 2, oy = (Hh - dy * sc) / 2;
    mk('rect', { x: ox - 14, y: oy - 14, width: dx * sc + 28, height: dy * sc + 28, rx: 10, fill: 'rgba(246,220,180,.1)', stroke: 'rgba(246,220,180,.5)', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, s);
    var ccx = ox + (77.209 - c) * k * sc, ccy = oy + (b - 28.6139) * sc; mk('circle', { cx: ccx, cy: ccy, r: 3.5, fill: '#f6dcb4' }, s); mk('text', { x: 8, y: 300, 'font-size': 11, 'font-weight': 700, fill: '#f6dcb4' }, s).textContent = '◎ Connaught Place (city centre marker)'; mk('circle', { cx: ccx, cy: ccy, r: 9, fill: 'none', stroke: '#f6dcb4', 'stroke-width': 1.5, 'stroke-dasharray': '2 2' }, s);
    mk('text', { x: 300, y: 22, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#f6dcb4' }, s).textContent = 'N';
    mk('path', { d: 'M300 28V48M295 33L300 26L305 33', stroke: '#f6dcb4', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, s);
    mk('text', { x: 8, y: 316, 'font-size': 9, fill: '#f6dcb4' }, s).textContent = 'Stations placed by real latitude and longitude';
    ST.map(function (t) { return { t: t, y: oy + (b - +t.Latitude) * sc, x: ox + (+t.Longitude - c) * k * sc }; }).sort(function (p, q) { return p.y - q.y; }).forEach(function (p) {
      var v = +p.t.PM25, ct = cat(v), g = mk('g', { 'class': 'pin', tabindex: 0, role: 'button', 'aria-label': p.t.Station + ': ' + Math.round(v) + ' micrograms per cubic metre, ' + ct.n }, s);
      mk('line', { x1: p.x, y1: p.y, x2: p.x + 2, y2: p.y + 10 }, g); mk('circle', { cx: p.x, cy: p.y, r: 7, fill: ct.c, 'class': 'hd' }, g);
      function sel2() { $$('.pin', s).forEach(function (q) { q.classList.remove('sel'); }); g.classList.add('sel'); $('#pin-read').textContent = p.t.Station + ': ' + Math.round(v) + ' µg/m³, ' + ct.n + ', ' + dly(p.t.Date) + '.'; Snd.play('pop'); }
      g.addEventListener('click', sel2); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel2(); } });
    });
    $('#pin-read').textContent = ST.length + ' of the 25 stations reported on ' + (date ? dly(date) : 'the latest day') + '. Press a pin.';
  }

  load().then(function (r) {
    F = parse(r.t[0]); H = parse(r.t[1]); ST = parse(r.t[2]);
    var made = F[0].forecast_issued.slice(0, 10); $('#pm-made').textContent = dly(made); $('#pm-until').textContent = 'Uses data until ' + dly(F[0].DataUntil) + '. Days ' + dl(F[0].Date) + ' to ' + dl(F[F.length - 1].Date) + '.';
    var s = $('#pm-src'); s.textContent = r.live ? 'Live from GitHub' : 'Bundled copy'; if (r.live) s.classList.add('live');
    buildTubes(); sel = 0; readout(); buildTrace(); buildPins();
  }).catch(function () { $('#pm-src').textContent = 'No data'; $('#pm-until').textContent = 'The forecast files could not be read.'; });
})();
