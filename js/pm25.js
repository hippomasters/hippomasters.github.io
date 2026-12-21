/* Delhi PM2.5: fetches the live CSVs from the forecast repository, falls back to the bundled copy. */
(function () {
  var $ = APP.$, NS = 'http://www.w3.org/2000/svg';
  var LIVE = 'https://raw.githubusercontent.com/hippomasters/delhi-pm25-forecast/main/report/';
  var FILES = ['forecast', 'city_daily', 'stations'];
  var CATS = [
    { n: 'Good', max: 30, c: '#35b34a' }, { n: 'Satisfactory', max: 60, c: '#9fcb3c' }, { n: 'Moderate', max: 90, c: '#f2c500' },
    { n: 'Poor', max: 120, c: '#f28c28' }, { n: 'Very poor', max: 250, c: '#e5483c' }, { n: 'Severe', max: 1e9, c: '#a3204f' }
  ];
  function cat(v) { v = Math.round(v); for (var i = 0; i < CATS.length; i++) if (v <= CATS[i].max) return CATS[i]; return CATS[5]; }
  function parse(txt) {
    var L = txt.trim().split(/\r?\n/), h = L.shift().split(',');
    return L.map(function (l) { var p = l.split(','), o = {}; h.forEach(function (k, i) { o[k] = p[i]; }); return o; });
  }
  function get(url) {
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 7000);
    return fetch(url, { cache: 'no-store', signal: ctl && ctl.signal }).then(function (r) { clearTimeout(to); if (!r.ok) throw new Error(r.status); return r.text(); });
  }
  function load() {
    return Promise.all(FILES.map(function (f) { return get(LIVE + f + '.csv'); })).then(function (t) { return { live: true, t: t }; })
      .catch(function () { return Promise.all(FILES.map(function (f) { return get('data/' + f + '.csv'); })).then(function (t) { return { live: false, t: t }; }); });
  }
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function dlabel(d) { var x = new Date(d + 'T00:00:00Z'); return x.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][x.getUTCMonth()]; }
  function addDays(d, n) { var x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }

  var sel = 0, F = [], act = {}, dayEls = [], groups = [];
  function readout() {
    var f = F[sel], c = cat(+f.PM25), box = $('#air-read'); box.innerHTML = '';
    function add(cls, t, st) { var s = document.createElement('span'); s.className = cls; s.textContent = t; if (st) s.style.cssText = st; box.appendChild(s); return s; }
    add('r-d', f.DayLabel);
    add('r-n', f.PM25 + ' µg/m³');
    var rc = document.createElement('span'); rc.className = 'r-c'; var i = document.createElement('i'); i.style.setProperty('--c', c.c); i.style.background = c.c; rc.append(i, document.createTextNode(c.n)); box.appendChild(rc);
    add('r-r', 'Likely range ' + f.Low90 + '–' + f.High90 + ' µg/m³');
    if (act[f.Date] != null) add('r-r', 'Recorded afterwards: ' + Math.round(act[f.Date]) + ' µg/m³');
    groups.forEach(function (g, k) { g.classList.toggle('sel', k === sel); });
    dayEls.forEach(function (d, k) { d.classList.toggle('sel', k === sel); d.setAttribute('aria-pressed', String(k === sel)); });
  }
  function pick(i) { sel = i; readout(); }

  function chart(city) {
    var HIST = 14;
    var svg = $('#air-svg'); svg.innerHTML = '';
    var first = F[0].Date, last = F[F.length - 1].Date, start = addDays(first, -HIST), slots = HIST + F.length;
    var ml = 18, mr = 112, mt = 22, mb = 50, W = 1000, H = 380, pw = W - ml - mr, ph = H - mt - mb;
    var s1 = pw / (HIST + F.length * 2.4), s2 = s1 * 2.4, sw = s1;
    var vals = city.filter(function (r) { return r.Date >= start && r.Date <= last; }).map(function (r) { return +r.PM25; });
    var ymax = Math.max.apply(null, vals.concat(F.map(function (f) { return +f.High90; }), [260]));
    ymax = Math.ceil(ymax / 50) * 50;
    function Y(v) { return mt + ph - Math.min(v, ymax) / ymax * ph; }
    function X(i) { return i <= HIST ? ml + i * s1 : ml + HIST * s1 + (i - HIST) * s2; }
    // category bands
    var lo = 0;
    CATS.forEach(function (c) {
      var hi = Math.min(c.max, ymax); if (lo >= ymax) return;
      el('rect', { x: ml, y: Y(hi), width: pw, height: Y(lo) - Y(hi), fill: c.c, opacity: .09 }, svg);
      var t = el('text', { x: W - mr + 12, y: (Y(hi) + Y(lo)) / 2 + 4 }, svg); t.textContent = c.n; t.style.fill = c.c;
      lo = hi;
    });
    [30, 60, 90, 120, 250].forEach(function (v) {
      if (v < ymax) { el('line', { x1: ml, x2: ml + pw, y1: Y(v), y2: Y(v), 'class': 'grid' }, svg); }
    });
    // actual bars
    var n = 0;
    for (var i = 0; i < slots; i++) {
      var d = addDays(start, i), v = act[d];
      if (v == null) continue;
      var c = cat(v), isF = d >= first, bw = isF ? s2 * .2 : s1 * .64;
      var r = el('rect', { x: isF ? X(i) + s2 * .66 : X(i) + (s1 - bw) / 2, y: Y(v), width: bw, height: Y(0) - Y(v), rx: 2, fill: c.c, opacity: isF ? 1 : .88, 'class': 'bar-a' }, svg);
      r.style.setProperty('--i', n++); r.appendChild(Object.assign(document.createElementNS(NS, 'title'), { textContent: dlabel(d) + ': ' + Math.round(v) + ' µg/m³ recorded' }));
    }
    // forecast divider
    var fx = X(HIST);
    el('line', { x1: fx, x2: fx, y1: mt - 6, y2: mt + ph + 8, stroke: '#f1f4f6', 'stroke-width': 1, 'stroke-dasharray': '3 4', opacity: .6 }, svg);
    var t1 = el('text', { x: fx - 8, y: 12, 'text-anchor': 'end' }, svg); t1.textContent = 'Recorded'; 
    var t2 = el('text', { x: fx + 8, y: 12 }, svg); t2.textContent = 'Forecast'; t2.style.fill = '#f1f4f6'; t2.style.fontWeight = 600;
    // axis labels
    for (var k = 0; k < HIST; k += 7) { var tl = el('text', { x: X(k) + s1 / 2, y: H - 10, 'text-anchor': 'middle' }, svg); tl.textContent = dlabel(addDays(start, k)); }
    // forecast days
    groups = [];
    F.forEach(function (f, j) {
      var i = HIST + j, c = cat(+f.PM25), g = el('g', { 'class': 'fday', tabindex: 0, role: 'button', 'aria-label': f.DayLabel + ', ' + f.PM25 + ' micrograms per cubic metre, ' + c.n + ', likely range ' + f.Low90 + ' to ' + f.High90 }, svg);
      el('rect', { 'class': 'hit', x: X(i), y: mt - 4, width: s2, height: ph + 8, rx: 6, fill: 'transparent' }, g);
      el('rect', { x: X(i) + s2 * .12, y: Y(+f.High90), width: s2 * .46, height: Y(+f.Low90) - Y(+f.High90), rx: 5, fill: c.c, 'fill-opacity': .18, stroke: c.c, 'stroke-width': 1.2, 'class': 'band' }, g);
      el('circle', { cx: X(i) + s2 * .35, cy: Y(+f.PM25), r: 7, fill: c.c, stroke: '#0b0f13', 'stroke-width': 2.5 }, g);
      var parts = f.DayLabel.split(' ');
      [[parts[0], H - 24, '#b9c5cd'], [parts[1] || '', H - 8, '#f1f4f6']].forEach(function (pp) {
        var tl2 = el('text', { x: X(i) + s2 / 2, y: pp[1], 'text-anchor': 'middle' }, g); tl2.textContent = pp[0]; tl2.style.fill = pp[2]; tl2.style.fontSize = '12px'; tl2.style.fontWeight = 600;
      });
      g.addEventListener('mouseenter', function () { pick(j); }); g.addEventListener('focus', function () { pick(j); }); g.addEventListener('click', function () { pick(j); });
      groups.push(g);
    });

  }
  function days() {
    var box = $('#air-days'); box.innerHTML = ''; dayEls = [];
    F.forEach(function (f, j) {
      var c = cat(+f.PM25), b = document.createElement('button'); b.type = 'button'; b.className = 'day' + (/Very|Severe/.test(c.n) ? ' light' : '');
      b.style.setProperty('--c', c.c);
      [['d1', f.DayLabel], ['d2', f.PM25], ['d3', c.n], ['d4', f.Low90 + '–' + f.High90]].forEach(function (p) { var s = document.createElement('span'); s.className = p[0]; s.textContent = p[1]; b.appendChild(s); });
      b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { pick(j); }); box.appendChild(b); dayEls.push(b);
    });
  }
  function map(st) {
    var svg = $('#air-map'); svg.innerHTML = '';
    var la = st.map(function (s) { return +s.Latitude; }), lo = st.map(function (s) { return +s.Longitude; });
    var minLa = Math.min.apply(null, la), maxLa = Math.max.apply(null, la), minLo = Math.min.apply(null, lo), maxLo = Math.max.apply(null, lo);
    var k = Math.cos(28.6 * Math.PI / 180), w = (maxLo - minLo) * k, h = maxLa - minLa, S = Math.min(300 / w, 244 / h), ox = (360 - w * S) / 2, oy = (300 - h * S) / 2;
    var cap = $('#air-map-cap'), d0 = st[0].Date, def = st.length + ' monitoring stations, latest readings from ' + dlabel(d0);
    cap.textContent = def;
    st.forEach(function (s) {
      var c = cat(+s.PM25), x = ox + (+s.Longitude - minLo) * k * S, y = oy + (maxLa - +s.Latitude) * S;
      var ci = el('circle', { cx: x, cy: y, r: 9, fill: c.c, stroke: '#0b0f13', 'stroke-width': 2, tabindex: 0, role: 'img', 'aria-label': s.Station + ', ' + s.PM25 + ' micrograms per cubic metre, ' + c.n }, svg);
      var show = function () { cap.textContent = s.Station + ' · ' + s.PM25 + ' µg/m³ · ' + c.n; }, hide = function () { cap.textContent = def; };
      ci.addEventListener('mouseenter', show); ci.addEventListener('focus', show); ci.addEventListener('mouseleave', function () { if (!ci.classList.contains('sel')) hide(); }); ci.addEventListener('blur', function () { if (!ci.classList.contains('sel')) hide(); });
      ci.addEventListener('click', function () { var was = ci.classList.contains('sel'); [].forEach.call(svg.querySelectorAll('circle'), function (c) { c.classList.remove('sel'); c.setAttribute('stroke', '#0b0f13'); }); if (was) { hide(); return; } ci.classList.add('sel'); ci.setAttribute('stroke', '#fff'); show(); });
      ci.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ci.dispatchEvent(new Event('click')); } });
      var t = el('text', { x: x, y: y + 3.5, 'text-anchor': 'middle', 'pointer-events': 'none' }, svg); t.textContent = s.PM25; t.style.cssText = 'fill:#10140e;font-size:8.5px;font-weight:700'; if (/Very|Severe/.test(c.n)) t.style.fill = '#fff';
    });
  }
  var drawn = false;
  load().then(function (res) {
    F = parse(res.t[0]); var city = parse(res.t[1]), st = parse(res.t[2]);
    city.forEach(function (r) { act[r.Date] = +r.PM25; });
    chart(city); map(st); pick(0); var cs = document.getElementById('chart-scroll'); cs.scrollLeft = cs.scrollWidth;
    var live = $('#air-live'); live.classList.toggle('saved', !res.live);
    $('#air-stamp').textContent = 'Forecast made ' + F[0].Issued + (res.live ? ' · updated daily from live data' : '');
    if (!window.__airDone) window.__airDone = res.live ? 'live' : 'saved';
    document.documentElement.setAttribute('data-air', res.live ? 'live' : 'saved');
    if (drawn) $('#air-svg').classList.add('go');
  });
  APP.onView('delhi-pm25', function (on) { if (on && !drawn) { drawn = true; $('#air-svg').classList.add('go'); } });
})();
