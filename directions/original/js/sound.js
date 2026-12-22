/* Interface sounds, synthesized with the Web Audio API (no samples). Nothing plays before the visitor's first interaction,
   and everything follows the sound toggle in the header. Sounds are short and quiet; only the vinyl crackle runs for a while, and only while a record is playing. */
(function () {
  var ctx = null, master = null, noiseBuf = null, unlocked = false, on = true, subs = [], lastAt = {}, crack = { run: false, t: 0 };
  try { on = localStorage.getItem('sound') !== '0'; } catch (e) {}
  var btn = document.getElementById('sound-btn');

  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 6;
      master = ctx.createGain(); master.gain.value = .9; master.connect(comp); comp.connect(ctx.destination);
      var n = ctx.sampleRate, b = ctx.createBuffer(1, n, n), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      noiseBuf = b;
    } catch (e) { ctx = null; }
    return ctx;
  }
  function resume() { try { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  function unlock() {
    unlocked = true;
    if (ensure() && ctx.state === 'suspended') resume();
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (t) { removeEventListener(t, unlock, true); });
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (t) { addEventListener(t, unlock, { capture: true, passive: true }); });

  function ready() { return on && unlocked && ctx && ctx.state !== 'closed'; }
  function env(g, t, a, peak, d) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(t, f0, f1, dur, vol, type) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, .003, vol, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
  }
  function noise(t, dur, vol, type, f0, f1, q) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type || 'bandpass'; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, .004, vol, dur); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .05);
  }
  function pop(t, vol) { noise(t, .012, vol, 'highpass', 1800 + Math.random() * 3000, 0, .7); }

  var S = {
    key: function (t) { var k = 1 + Math.random() * .25; noise(t, .02, .07, 'bandpass', 2600 * k, 1800, 1.4); tone(t, 210 * k, 120, .035, .06, 'triangle'); },
    detent: function (t) { tone(t, 1100, 620, .03, .05, 'triangle'); noise(t, .015, .05, 'bandpass', 3200, 2400, 2); },
    swtch: function (t) { noise(t, .02, .07, 'bandpass', 1500, 1100, 2); tone(t, 260, 140, .05, .06, 'triangle'); noise(t + .055, .018, .05, 'bandpass', 2200, 1600, 2); },
    clunk: function (t) { tone(t, 120, 55, .14, .12, 'sine'); noise(t, .06, .06, 'lowpass', 900, 300, .7); },
    tick: function (t) { tone(t, 620, 0, .03, .035, 'sine'); },
    feed: function (t) { noise(t, .028, .05, 'bandpass', 4200, 3600, 3); tone(t, 90, 0, .03, .02, 'square'); },
    sweep: function (t) { noise(t, .9, .05, 'bandpass', 500, 3200, 5); tone(t, 110, 150, .9, .03, 'sawtooth'); },
    spinup: function (t) { tone(t, 40, 92, .7, .05, 'sawtooth'); noise(t, .7, .025, 'bandpass', 180, 520, 2); },
    needle: function (t) { tone(t, 70, 40, .09, .12, 'sine'); noise(t, .05, .06, 'lowpass', 600, 200, .7); for (var i = 0; i < 14; i++) pop(t + .05 + Math.random() * .5, .02 + Math.random() * .03); },
    confirm: function (t) { tone(t, 660, 0, .1, .05, 'sine'); tone(t + .08, 880, 0, .16, .05, 'sine'); },
    answer: function (t) { tone(t, 740, 0, .12, .04, 'sine'); tone(t + .09, 988, 0, .2, .04, 'sine'); },
    refuse: function (t) { tone(t, 330, 0, .12, .05, 'sine'); tone(t + .1, 247, 0, .22, .05, 'sine'); },
    on: function (t) { tone(t, 520, 0, .08, .05, 'sine'); tone(t + .07, 780, 0, .14, .05, 'sine'); }
  };

  function play(name, delay) {
    if (!ready() || !S[name]) return false;
    var now = performance.now();
    if (!delay) { if (lastAt[name] && now - lastAt[name] < 22) return false; lastAt[name] = now; }
    try { if (ctx.state === 'suspended') resume(); S[name](ctx.currentTime + (delay || 0) + .005); } catch (e) { return false; }
    return true;
  }
  function crackle(run) {
    crack.run = !!run;
    if (!run) return;
    (function next() {
      if (!crack.run) return;
      if (ready() && document.visibilityState === 'visible') { try { pop(ctx.currentTime + .005, .008 + Math.random() * .012); if (Math.random() < .25) pop(ctx.currentTime + .03, .01); } catch (e) {} }
      crack.t = setTimeout(next, 90 + Math.random() * 380);
    })();
  }

  function paint() {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); btn.title = btn.getAttribute('aria-label');
    btn.classList.toggle('is-off', !on);
  }
  function set(v, save) {
    on = v; paint();
    if (save) { try { localStorage.setItem('sound', on ? '1' : '0'); } catch (e) {} }
    if (!on) crack.run = false;
    subs.forEach(function (f) { f(on); });
  }
  if (btn) btn.addEventListener('click', function () { var next = !on; set(next, true); if (next) { unlock(); setTimeout(function () { play('on'); }, 30); } });
  paint();

  window.SND = {
    play: play, crackle: crackle,
    enabled: function () { return on; },
    state: function () { return { on: on, unlocked: unlocked, ctx: ctx ? ctx.state : null }; },
    onChange: function (f) { subs.push(f); },
    /* a keyboard-style typing run, for the key zones */
    keys: function (n) { for (var i = 0; i < n; i++) play('key', i * .05); }
  };
})();
