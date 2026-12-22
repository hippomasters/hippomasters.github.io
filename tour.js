/* Cat tour: on a first visit the desk cat offers to show the visitor around. It walks to each project, perches on its object
   and presses the main control itself. Skippable at any step, restartable from the paw button in the header. */
(function () {
  var $ = C.$, $$ = C.$$, el = C.el;
  if (/[?&](static|only|probe)/.test(location.search)) return;
  var reduced = function () { return D.reduced() || C.paused(); };

  /* ---- the guide cat: pixel art on a small canvas, three poses ---- */
  var wrap = el('div', 'guide'), cv = el('canvas'), bub = el('div', 'g-bub');
  cv.width = 32; cv.height = 24; cv.setAttribute('aria-hidden', 'true');
  bub.setAttribute('role', 'dialog'); bub.setAttribute('aria-live', 'polite'); bub.setAttribute('aria-label', 'Tour');
  wrap.append(bub, cv); wrap.hidden = true; document.body.appendChild(wrap);
  var cx = cv.getContext('2d'), FUR = '#e8994a', DK = '#b3622a', BEL = '#f6dcb4', EYE = '#1b1209', NOSE = '#d1566b';
  function p(x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(x, y, w, h); }
  var pose = 'sit', step = 0;
  function draw() {
    cx.clearRect(0, 0, 32, 24);
    if (pose === 'walk') {
      var s = step % 2;
      p(1, 9, 4, 2, FUR); p(0, 7, 2, 3, FUR); p(4, 10, 16, 8, FUR); p(6, 10, 2, 5, DK); p(10, 10, 2, 5, DK); p(14, 10, 2, 5, DK); p(6, 16, 12, 2, BEL);
      p(5 + s, 18, 2, 5, DK); p(9 - s, 18, 2, 5, FUR); p(14 + s, 18, 2, 5, DK); p(17 - s, 18, 2, 5, FUR);
      var x = 19, y = 5; p(x, y + 2, 9, 7, FUR); p(x + 1, y - 1, 2, 3, FUR); p(x + 6, y - 1, 2, 3, FUR); p(x + 2, y, 1, 1, NOSE); p(x + 6, y, 1, 1, NOSE);
      p(x + 5, y + 4, 1, 2, EYE); p(x + 8, y + 4, 1, 2, EYE); p(x + 8, y + 6, 1, 1, NOSE); p(x + 4, y + 7, 5, 2, BEL);
    } else {
      var paw = pose === 'paw';
      p(2, 22, 8, 2, FUR); p(1, 21, 2, 2, FUR); p(8, 13, 9, 11, FUR); p(7, 18, 3, 6, DK); p(14, 9, 6, 15, FUR); p(16, 13, 3, 11, BEL);
      if (paw) { p(20, 12, 6, 2, FUR); p(25, 11, 2, 2, BEL); } else { p(18, 21, 2, 3, FUR); }
      p(15, 21, 2, 3, DK);
      var a = 14, b = 2; p(a, b + 2, 9, 7, FUR); p(a + 1, b + 1, 7, 1, FUR); p(a + 1, b - 1, 2, 3, FUR); p(a + 6, b - 1, 2, 3, FUR); p(a + 2, b, 1, 1, NOSE); p(a + 6, b, 1, 1, NOSE);
      p(a + 2, b + 3, 1, 2, EYE); p(a + 6, b + 3, 1, 2, EYE); p(a + 4, b + 5, 2, 1, NOSE); p(a + 3, b + 7, 4, 2, BEL);
    }
  }
  var walkT = 0;
  function walking(on) { clearInterval(walkT); pose = on ? 'walk' : 'sit'; draw(); if (on && !reduced()) walkT = setInterval(function () { step++; draw(); }, 140); }
  draw();

  /* place the cat on the top edge of a target box, at its right end; the bubble sits to its left */
  var target = null, below = false, CW = 96, CH = 72;
  function place(anim) {
    var r = target ? target.getBoundingClientRect() : { top: innerHeight - 40, right: innerWidth - 16, left: innerWidth - 300, bottom: innerHeight - 40 };
    var x, y;
    if (below === 'corner') { x = 16; y = innerHeight - CH - 10; }
    else if (below === 'corner-br') { x = innerWidth - CW - 16; y = innerHeight - CH - 10; }
    else if (below === 'corner-tr') { x = innerWidth - CW - 16; y = 68; }
    else if (below) { x = Math.max(8, r.left - 8); y = Math.min(innerHeight - CH - 8, r.bottom + 14); }
    else { x = Math.max(8, Math.min(innerWidth - CW - 8, r.right - CW - 18)); y = Math.max(60, Math.min(innerHeight - CH - 8, r.top - CH + 8)); }
    wrap.classList.toggle('flip', x < innerWidth / 2); wrap.classList.toggle('low', below === true || below === 'corner-tr');
    wrap.style.transition = anim && !reduced() ? 'transform .9s cubic-bezier(.4,.1,.2,1)' : 'none';
    wrap.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }
  addEventListener('scroll', function () { if (!wrap.hidden) { place(false); fit(); } }, { passive: true });
  addEventListener('resize', function () { if (!wrap.hidden) { place(false); fit(); } });

  function say(text, buttons) {
    bub.textContent = ''; bub.appendChild(el('p', null, text));
    var row = el('div', 'g-row');
    buttons.forEach(function (b) { var x = el('button', 'g-btn press' + (b.main ? ' main' : ''), b.t); x.type = 'button'; x.addEventListener('click', b.f); row.appendChild(x); });
    bub.appendChild(row); var f = row.querySelector('.main') || row.firstChild; if (f) f.focus({ preventScroll: true });
    fit();
  }
  /* if the bubble would sit on the section's title or intro text, dock it in the bottom corner instead */
  function hit(a, b) { return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }
  function fit() {
    bub.style.left = bub.style.top = bub.style.right = bub.style.bottom = ''; if (bub.hidden || !target) return;
    var sec = target.closest('section'); if (!sec) return;
    var br = bub.getBoundingClientRect(), bad = $$('.room-h h2, .room-h p, .tape, h3', sec).some(function (e) { return hit(br, e.getBoundingClientRect()); });
    if (bad) { var wr = wrap.getBoundingClientRect(); bub.style.right = 'auto'; bub.style.bottom = 'auto'; bub.style.left = (innerWidth - 16 - br.width - wr.left) + 'px'; bub.style.top = (innerHeight - 16 - br.height - wr.top) + 'px'; }
  }
  function q(s) { return document.querySelector(s); }
  function click(s) { var e = typeof s === 'string' ? q(s) : s; if (e) e.click(); }
  function later(f, ms) { return setTimeout(f, reduced() ? 0 : ms); }

  /* ---- the tour ---- */
  var STEPS = [
    { sec: '#recorder', perch: '#recorder .chat', text: 'Audio Q&A RAG: I ask the meeting a question. The answer says who said it and when. Then I press the citation to hear that moment.',
      act: function () { click('#recorder .chat .chip'); later(function () { click('#recorder .chat .cite'); }, 1300); } },
    { sec: '#scanner', perch: '#scanner .ocr-out', text: 'PaddleOCR-VL Quantization: the OCR model reads this page into Markdown. Below it, the quantized versions: smaller, faster, same accuracy at 8-bit.',
      act: function () { click('#ocr-read'); } },
    { sec: '#station', perch: '#station .mapbox', text: 'Delhi PM2.5: the next 7 days of air pollution, loaded live this morning. I pick a day, then a station on the real map.',
      act: function () { var d = $$('#pm-days .day'); if (d[1]) d[1].click(); later(function () { var pins = $$('#dmap .pin'); if (pins.length) pins[Math.floor(pins.length / 2)].dispatchEvent(new MouseEvent('click', { bubbles: true })); }, 900); } },
    { sec: '#vinyl', perch: '#vinyl .monitor', text: 'Vinyl Bar: one icon in the Linux top bar opens a Spotify panel. I open it for you.',
      act: function () { var pn = q('#vb-panel'); if (pn && pn.hidden) click('#vb-icon'); } },
    { sec: '#keys', perch: '#keys .laptop', text: 'OKeyLitCtl: a Linux kernel module for the HP OMEN keyboard lights. I pick a colour and it builds the command.',
      act: function () { var s = $$('#sw button'); if (s[2]) s[2].click(); } },
    { sec: '#ask', perch: '#ask', text: 'Ask about his work: it searches his project notes and answers with the source. I try a sample question.',
      act: function () { click('#ask-samples button'); } }
  ];
  var i = -1, running = false, instant = /[?&]tour=/.test(location.search);
  /* scroll so the perch sits 250px below the top: the bubble then lands in the empty right side of the section intro */
  function settle(cb) { var last = -1, same = 0, t0 = Date.now(); (function chk() { if (scrollY === last) same++; else { same = 0; last = scrollY; } if (same >= 3 || Date.now() - t0 > 2500) cb(); else setTimeout(chk, 90); })(); }
  function go(k) {
    i = k; var s = STEPS[k], sec = q(s.sec); target = q(s.perch) || sec; below = false;
    walking(true); bub.hidden = true;
    var hb = (q('.top') || { offsetHeight: 64 }).offsetHeight;
    scrollTo({ top: Math.max(0, Math.min(target.getBoundingClientRect().top + scrollY - 250, sec.getBoundingClientRect().top + scrollY - hb - 8)), behavior: reduced() || instant ? 'instant' : 'smooth' });
    settle(function () {
      if (!running || i !== k) return;
      place(true);
      later(function () {
        if (!running || i !== k) return;
        walking(false); pose = 'paw'; draw(); later(function () { pose = 'sit'; draw(); }, 700);
        bub.hidden = false;
        say(s.text + '  (' + (k + 1) + ' of ' + STEPS.length + ')', [
          { t: k < STEPS.length - 1 ? 'Next project' : 'Finish', main: true, f: function () { Snd.play('clunk'); if (k < STEPS.length - 1) go(k + 1); else end(true); } },
          { t: 'End tour', f: function () { end(false); } }
        ]);
        Snd.play('meow'); s.act();
      }, 950);
    });
  }
  function start() { running = true; try { localStorage.setItem('c-tour', 'seen'); } catch (e) {} wrap.hidden = false; go(0); }
  function end(done) {
    running = false; walking(false);
    if (done) {
      target = q('#cabinet'); below = false; scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + scrollY - 250), behavior: reduced() ? 'instant' : 'smooth' });
      settle(function () { place(true); bub.hidden = false; say('That is the tour. I sleep on the cabinet. Press the paw in the top bar to see it again.', [{ t: 'Close', main: true, f: hide }]); });
    } else hide();
  }
  function hide() { running = false; wrap.hidden = true; walking(false); }
  function offer() {
    /* the offer sits in the page flow under the hero buttons, so it never covers anything */
    var cta = q('.hero .cta'); if (!cta || q('.tour-offer')) return;
    var box = el('div', 'tour-offer'), mini = el('canvas'); mini.width = 32; mini.height = 24; mini.setAttribute('aria-hidden', 'true');
    pose = 'sit'; draw(); mini.getContext('2d').drawImage(cv, 0, 0);
    var t = el('p', null, 'New here? The desk cat can walk you through the five projects and press the buttons for you.');
    var yes = el('button', 'g-btn main press', 'Show me around'), no = el('button', 'g-btn press', 'No thanks'); yes.type = no.type = 'button';
    function gone() { try { localStorage.setItem('c-tour', 'seen'); } catch (e) {} box.remove(); }
    yes.addEventListener('click', function () { Snd.play('clunk'); gone(); start(); });
    no.addEventListener('click', gone);
    var row = el('div', 'g-row'); row.append(yes, no); var txt = el('div'); txt.append(t, row);
    box.append(mini, txt); cta.after(box);
  }
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !wrap.hidden) hide(); });

  /* paw button in the header */
  var tools = q('.tools');
  if (tools) {
    var b = el('button', 'tool press'); b.type = 'button'; b.id = 't-tour'; b.title = 'Cat tour'; b.setAttribute('aria-label', 'Start the cat tour');
    b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="6" cy="10" r="2.2"/><circle cx="10" cy="6.5" r="2.2"/><circle cx="14" cy="6.5" r="2.2"/><circle cx="18" cy="10" r="2.2"/></g></svg>';
    b.addEventListener('click', function () { if (running) hide(); else start(); });
    tools.insertBefore(b, tools.firstChild);
  }

  var seen = null; try { seen = localStorage.getItem('c-tour'); } catch (e) {}
  var tq = /[?&]tour=(\d)/.exec(location.search);
  if (tq) { running = true; wrap.hidden = false; setTimeout(function () { go(+tq[1]); }, 300); }
  else if (!seen) setTimeout(offer, 1200);
  window.__tour = { start: start, offer: offer, hide: hide };
})();
