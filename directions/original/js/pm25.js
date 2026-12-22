/* Delhi PM2.5: fetches the live CSVs from the forecast repository, falls back to the bundled copy in data/. */
(function () {
  var $ = APP.$, NS = 'http://www.w3.org/2000/svg';
  var LIVE = 'https://raw.githubusercontent.com/hippomasters/delhi-pm25-forecast/main/report/';
  var FILES = ['forecast', 'city_daily', 'stations'];
  var CATS = [
    { n: 'Good', max: 30, v: 'good' }, { n: 'Satisfactory', max: 60, v: 'sat' }, { n: 'Moderate', max: 90, v: 'mod' },
    { n: 'Poor', max: 120, v: 'poor' }, { n: 'Very poor', max: 250, v: 'vp' }, { n: 'Severe', max: 1e9, v: 'sev' }
  ];
  CATS.forEach(function (c) { c.c = 'var(--c-' + c.v + ')'; c.on = 'var(--on-' + c.v + ')'; });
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
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dlabel(d) { var x = new Date(d + 'T00:00:00Z'); return x.getUTCDate() + ' ' + MON[x.getUTCMonth()]; }
  function addDays(d, n) { var x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }

  var sel = 0, F = [], act = {}, groups = [];
  function readout() {
    var f = F[sel], c = cat(+f.PM25), box = $('#air-read'); box.innerHTML = '';
    function add(cls, t) { var s = document.createElement('span'); s.className = cls; s.textContent = t; box.appendChild(s); return s; }
    add('r-d', dlabel(f.Date) + ', ' + f.DayLabel.split(' ')[0]);
    add('r-n', f.PM25 + ' µg/m³');
    var rc = document.createElement('span'); rc.className = 'r-c'; var i = document.createElement('i'); i.style.background = c.c; rc.append(i, document.createTextNode(c.n)); box.appendChild(rc);
    add('r-r', 'Likely range ' + f.Low90 + ' to ' + f.High90 + ' µg/m³');
    if (act[f.Date] != null) add('r-r', 'Recorded afterwards: ' + Math.round(act[f.Date]) + ' µg/m³');
    groups.forEach(function (g, k) { g.classList.toggle('sel', k === sel); g.setAttribute('aria-pressed', String(k === sel)); });
  }
  function pick(i, user) { if (user && i !== sel && window.SND) SND.play('tick'); sel = i; readout(); }

  function chart(city) {
    var HIST = 30, svg = $('#air-svg'); svg.innerHTML = '';
    var first = F[0].Date, last = F[F.length - 1].Date, start = addDays(first, -HIST), slots = HIST + F.length;
    var ml = 58, mr = 120, mt = 44, mb = 62, W = 1000, H = 420, pw = W - ml - mr, ph = H - mt - mb, sw = pw * .58 / HIST, sf = pw * .42 / F.length;
    var vals = city.filter(function (r) { return r.Date >= start && r.Date <= last; }).map(function (r) { return +r.PM25; });
    var ymax = Math.ceil(Math.max.apply(null, vals.concat(F.map(function (f) { return +f.High90; }), [260])) / 50) * 50;
    function Y(v) { return mt + ph - Math.min(v, ymax) / ymax * ph; }
    function X(i) { return i <= HIST ? ml + i * sw : ml + HIST * sw + (i - HIST) * sf; }
    // category bands, labelled at the right
    var lo = 0;
    CATS.forEach(function (c) {
      if (lo >= ymax) return; var hi = Math.min(c.max, ymax);
      var b = el('rect', { x: ml, y: Y(hi), width: pw, height: Y(lo) - Y(hi), opacity: .16 }, svg); b.style.fill = c.c;
      var mid = (Y(hi) + Y(lo)) / 2;
      var sq = el('rect', { x: ml + pw + 14, y: mid - 6, width: 12, height: 12, rx: 2 }, svg); sq.style.fill = c.c;
      var t = el('text', { x: ml + pw + 32, y: mid + 4 }, svg); t.textContent = c.n;
      lo = hi;
    });
    // y axis: ticks and unit
    for (var v = 0; v <= ymax; v += 50) {
      el('line', { x1: ml, x2: ml + pw, y1: Y(v), y2: Y(v), 'class': v === 0 ? 'axis' : 'grid' }, svg);
      var yt = el('text', { x: ml - 10, y: Y(v) + 4, 'text-anchor': 'end', 'class': 'ax' }, svg); yt.textContent = v;
    }
    var yu = el('text', { x: 4, y: mt - 14, 'class': 'ax' }, svg); yu.textContent = 'Daily mean PM2.5 in µg/m³';
    // recorded bars
    var n = 0, anyAfter = false;
    for (var i = 0; i < slots; i++) {
      var d = addDays(start, i), a = act[d]; if (a == null) continue;
      var c = cat(a), isF = d >= first, bw = isF ? sf * .16 : sw * .62;
      if (isF) anyAfter = true;
      var r = el('rect', { x: isF ? X(i) + sf * .74 : X(i) + (sw - bw) / 2, y: Y(a), width: bw, height: Y(0) - Y(a), rx: 1.5, opacity: isF ? .95 : .85, 'class': 'bar-a' }, svg);
      r.style.fill = c.c; r.style.setProperty('--i', n++);
      var ti = document.createElementNS(NS, 'title'); ti.textContent = dlabel(d) + ': ' + Math.round(a) + ' µg/m³ recorded'; r.appendChild(ti);
    }
    // x axis: a tick and date every 7 days over the history
    for (var k = 0; k < HIST; k++) {
      var dd = addDays(start, k), isTick = k % 7 === 0;
      el('line', { x1: X(k) + sw / 2, x2: X(k) + sw / 2, y1: Y(0), y2: Y(0) + (isTick ? 7 : 3), 'class': 'axis' }, svg);
      if (isTick) { var xl = el('text', { x: X(k) + sw / 2, y: Y(0) + 22, 'text-anchor': 'middle', 'class': 'ax' }, svg); xl.textContent = dlabel(dd); }
    }
    // forecast divider
    var fx = X(HIST);
    el('line', { x1: fx, x2: fx, y1: mt - 14, y2: mt + ph + 6, stroke: 'var(--t1)', 'stroke-width': 1, 'stroke-dasharray': '3 4', opacity: .55 }, svg);
    var t1 = el('text', { x: fx - 8, y: mt - 20, 'text-anchor': 'end' }, svg); t1.textContent = 'Recorded'; t1.style.fontWeight = 600;
    var t2 = el('text', { x: fx + 8, y: mt - 20 }, svg); t2.textContent = 'Forecast'; t2.style.fontWeight = 700; t2.style.fill = 'var(--t1)';
    // forecast days
    groups = [];
    F.forEach(function (f, j) {
      var i = HIST + j, c = cat(+f.PM25), g = el('g', { 'class': 'fday', tabindex: 0, role: 'button', 'aria-pressed': 'false', 'aria-label': f.DayLabel + ', ' + f.PM25 + ' micrograms per cubic metre, ' + c.n + ', likely range ' + f.Low90 + ' to ' + f.High90 }, svg);
      el('rect', { 'class': 'hit', x: X(i) + 1, y: mt - 4, width: sf - 2, height: ph + 8 + 38, rx: 4, fill: 'transparent' }, g);
      var rb = el('rect', { x: X(i) + sf * .16, y: Y(+f.High90), width: sf * .44, height: Y(+f.Low90) - Y(+f.High90), rx: 4, 'fill-opacity': .22, 'stroke-width': 1.3, 'class': 'band' }, g);
      rb.style.fill = c.c; rb.style.stroke = c.c;
      var dot = el('circle', { cx: X(i) + sf * .38, cy: Y(+f.PM25), r: 6.5, 'stroke-width': 2.5, 'class': 'dot' }, g); dot.style.fill = c.c;
      var parts = f.DayLabel.split(' ');
      var l1 = el('text', { x: X(i) + sf / 2, y: Y(0) + 20, 'text-anchor': 'middle', 'class': 'ax' }, g); l1.textContent = parts[0]; l1.style.fontSize = '12px';
      var l2 = el('text', { x: X(i) + sf / 2, y: Y(0) + 36, 'text-anchor': 'middle' }, g); l2.textContent = parts[1] || ''; l2.style.fontWeight = 700; l2.style.fill = 'var(--t1)';
      g.addEventListener('mouseenter', function () { pick(j); }); g.addEventListener('focus', function () { pick(j); }); g.addEventListener('click', function () { pick(j, true); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(j, true); } });
      groups.push(g);
    });
    // legend
    var old = $('.air-leg'); if (old) old.remove();
    var leg = document.createElement('div'); leg.className = 'air-leg';
    leg.innerHTML = '<span><svg viewBox="0 0 20 16" aria-hidden="true"><rect x="5" y="3" width="10" height="13" rx="1.5" fill="var(--c-vp)"/></svg>Recorded daily average of 25 stations</span>' +
      '<span><svg viewBox="0 0 20 16" aria-hidden="true"><rect x="5" y="1" width="10" height="14" rx="3" fill="var(--c-vp)" fill-opacity=".22" stroke="var(--c-vp)"/><circle cx="10" cy="8" r="3.4" fill="var(--c-vp)"/></svg>Forecast and its likely range, 9 in 10</span>' +
      (anyAfter ? '<span><svg viewBox="0 0 20 16" aria-hidden="true"><rect x="7" y="4" width="5" height="12" rx="1" fill="var(--c-vp)"/></svg>Recorded after the forecast</span>' : '');
    $('#air-read').parentNode.insertBefore(leg, $('#air-read'));
  }
  function map(st) {
    var svg = $('#air-map'); svg.innerHTML = '';
    var la = st.map(function (s) { return +s.Latitude; }), lo = st.map(function (s) { return +s.Longitude; });
    var minLa = Math.min.apply(null, la), maxLa = Math.max.apply(null, la), minLo = Math.min.apply(null, lo), maxLo = Math.max.apply(null, lo);
    var k = Math.cos(28.6 * Math.PI / 180), w = (maxLo - minLo) * k, h = maxLa - minLa, PAD = 40, S = Math.min((420 - 2 * PAD - 10) / w, (340 - 2 * PAD) / h), ox = (420 - w * S) / 2, oy = (340 - h * S) / 2;
    function px(lon) { return ox + (lon - minLo) * k * S; } function py(lat) { return oy + (maxLa - lat) * S; }
    // graticule every 0.1 degree, labelled at the edges
    for (var a = Math.ceil(minLa * 10) / 10; a <= maxLa + 1e-6; a += .1) { el('line', { x1: 30, x2: 410, y1: py(a), y2: py(a), 'class': 'g' }, svg); var t = el('text', { x: 4, y: py(a) + 3 }, svg); t.textContent = a.toFixed(1) + '°N'; }
    for (var b = Math.ceil(minLo * 10) / 10; b <= maxLo + 1e-6; b += .1) { el('line', { x1: px(b), x2: px(b), y1: 8, y2: 316, 'class': 'g' }, svg); var t3 = el('text', { x: px(b), y: 332, 'text-anchor': 'middle' }, svg); t3.textContent = b.toFixed(1) + '°E'; }
    // scale bar, 10 km
    var kmPx = S / 111, bx = 410 - 10 * kmPx * 1.0, by = 300;
    el('path', { d: 'M' + bx + ' ' + (by - 5) + 'v5h' + (10 * kmPx) + 'v-5', fill: 'none', stroke: 'var(--t2)', 'stroke-width': 1.4 }, svg);
    var sb = el('text', { x: bx + 5 * kmPx, y: by + 12, 'text-anchor': 'middle' }, svg); sb.textContent = '10 km';
    // north arrow
    el('path', { d: 'M400 24l-6 16h12z', fill: 'var(--t2)' }, svg); var nt = el('text', { x: 400, y: 54, 'text-anchor': 'middle' }, svg); nt.textContent = 'N';
    var cap = $('#air-map-cap'), d0 = st[0].Date, def = st.length + ' monitoring stations, latest readings from ' + dlabel(d0);
    cap.textContent = def;
    st.forEach(function (s) {
      var c = cat(+s.PM25), x = px(+s.Longitude), y = py(+s.Latitude);
      var ci = el('circle', { 'class': 'st', cx: x, cy: y, r: 9, tabindex: 0, role: 'img', 'aria-label': s.Station + ', ' + s.PM25 + ' micrograms per cubic metre, ' + c.n }, svg); ci.style.fill = c.c;
      var show = function () { cap.textContent = s.Station + ', ' + s.PM25 + ' µg/m³, ' + c.n; }, hide = function () { cap.textContent = def; };
      ci.addEventListener('mouseenter', show); ci.addEventListener('focus', show); ci.addEventListener('mouseleave', function () { if (!ci.classList.contains('sel')) hide(); }); ci.addEventListener('blur', function () { if (!ci.classList.contains('sel')) hide(); });
      ci.addEventListener('click', function () { var was = ci.classList.contains('sel'); [].forEach.call(svg.querySelectorAll('circle'), function (q) { q.classList.remove('sel'); }); if (window.SND) SND.play('tick'); if (was) { hide(); return; } ci.classList.add('sel'); show(); });
      ci.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ci.dispatchEvent(new Event('click')); } });
      var t4 = el('text', { x: x, y: y + 3.4, 'text-anchor': 'middle', 'pointer-events': 'none' }, svg); t4.textContent = s.PM25; t4.style.cssText = 'font-size:9px;font-weight:700;fill:' + c.on;
    });
  }
  var drawn = false;
  load().then(function (res) {
    F = parse(res.t[0]); var city = parse(res.t[1]), st = parse(res.t[2]);
    city.forEach(function (r) { act[r.Date] = +r.PM25; });
    chart(city); map(st); pick(0); var cs = document.getElementById('chart-scroll'); cs.scrollLeft = cs.scrollWidth;
    var live = $('#air-live'); live.classList.toggle('saved', !res.live);
    $('#air-stamp').textContent = res.live ? 'Live data. Forecast made ' + F[0].Issued + ', updated every morning.' : 'Forecast made ' + F[0].Issued + ', from the saved copy of the data.';
    var bd = $('#air-badge'); bd.classList.toggle('saved', !res.live);
    bd.lastChild.textContent = 'Forecast made ' + F[0].Issued + ' · ' + (res.live ? 'Live from GitHub' : 'Bundled copy');
    document.documentElement.setAttribute('data-air', res.live ? 'live' : 'saved');
    if (drawn) $('#air-svg').classList.add('go');
  });
  APP.onView('delhi-pm25', function (on) { if (on && !drawn) { drawn = true; $('#air-svg').classList.add('go'); } });
})();
