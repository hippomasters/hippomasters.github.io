/* Interface sounds, synthesised with the Web Audio API. No samples. The audio context is created on the visitor's first gesture, never before. */
(function () {
  var KEY = 'c-sound', on = localStorage.getItem(KEY) !== 'off', ctx = null, master = null, nbuf = null, loops = {}, listeners = [];
  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try {
      ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? 0.5 : 0; master.connect(ctx.destination);
      var n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      nbuf = b;
    } catch (e) { ctx = null; }
    return ctx;
  }
  function ready() { if (!on) return false; var c = ensure(); if (!c) return false; if (c.state === 'suspended') c.resume().catch(function () {}); return c.state !== 'closed'; }
  function noise(t, dur, type, f, q, vol, f2) {
    var s = ctx.createBufferSource(); s.buffer = nbuf; s.loop = true;
    var fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q || 1;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    var g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }
  function tone(t, dur, type, f, f2, vol) {
    var o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    var g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  var SFX = {
    key: function (t) { var p = 0.9 + Math.random() * 0.25; noise(t, 0.035, 'bandpass', 2600 * p, 1.2, 0.5); tone(t, 0.03, 'square', 1500 * p, 700, 0.05); noise(t + 0.045, 0.03, 'bandpass', 1500 * p, 1, 0.22); },
    clunk: function (t) { tone(t, 0.12, 'sine', 150, 52, 0.7); noise(t, 0.05, 'lowpass', 900, 0.7, 0.45); noise(t + 0.07, 0.03, 'bandpass', 1800, 1, 0.15); },
    detent: function (t) { tone(t, 0.025, 'triangle', 1900, 1100, 0.22); noise(t, 0.02, 'highpass', 3000, 1, 0.14); },
    switch: function (t) { tone(t, 0.04, 'square', 900, 400, 0.12); noise(t, 0.03, 'bandpass', 2000, 2, 0.3); noise(t + 0.09, 0.04, 'bandpass', 1200, 2, 0.2); },
    ok: function (t) { tone(t, 0.14, 'sine', 880, 0, 0.16); tone(t + 0.08, 0.2, 'sine', 1318, 0, 0.14); },
    no: function (t) { tone(t, 0.16, 'triangle', 220, 150, 0.22); tone(t + 0.12, 0.2, 'triangle', 165, 110, 0.2); },
    tick: function (t) { noise(t, 0.02, 'bandpass', 3400, 2, 0.16); },
    pop: function (t) { tone(t, 0.06, 'sine', 520, 760, 0.12); },
    needle: function (t) { tone(t, 0.18, 'sine', 90, 45, 0.5); noise(t, 0.09, 'lowpass', 600, 0.7, 0.4); for (var i = 0; i < 9; i++) noise(t + 0.1 + Math.random() * 0.5, 0.012, 'highpass', 2500 + Math.random() * 2000, 1, 0.1 + Math.random() * 0.12); },
    meow: function (t) { var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(880, t + 0.12); o.frequency.linearRampToValueAtTime(600, t + 0.34);
      var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1800, t + 0.15); f.Q.value = 3;
      var g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.06); g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 0.4); }
  };
  /* printer feed: short bursts at a steady rate for `dur` seconds */
  function print(dur) { var c = ensure(); if (!ready()) return; var t = c.currentTime, n = Math.floor(dur * 34); for (var i = 0; i < n; i++) noise(t + i / 34, 0.014, 'bandpass', 2800 + (i % 3) * 500, 2.5, 0.12); tone(t, dur, 'sawtooth', 70, 0, 0.025); }
  /* scanner sweep: motor tone with a rising filtered hiss */
  function sweep(dur) { var c = ensure(); if (!ready()) return; var t = c.currentTime; noise(t, dur, 'bandpass', 500, 2, 0.1, 1800); tone(t, dur, 'sawtooth', 62, 78, 0.03); }
  /* looped sounds that exist only while an object is in use */
  function loopStart(name, make) {
    if (!ready() || loops[name]) return; var node = make(ctx); if (!node) return; loops[name] = node;
    node.g.gain.setValueAtTime(0, ctx.currentTime); node.g.gain.linearRampToValueAtTime(node.vol, ctx.currentTime + 0.2);
  }
  function loopStop(name) {
    var n = loops[name]; if (!n) return; delete loops[name]; var t = ctx.currentTime;
    n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.linearRampToValueAtTime(0, t + 0.15);
    n.stop.forEach(function (s) { try { s.stop(t + 0.2); } catch (e) {} });
  }
  function whir(fast) {
    loopStop('whir');
    loopStart('whir', function (c) {
      var s = c.createBufferSource(); s.buffer = nbuf; s.loop = true; var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fast ? 1500 : 700; f.Q.value = 1.4;
      var o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fast ? 120 : 64; var og = c.createGain(); og.gain.value = 0.2;
      var g = c.createGain(); s.connect(f); f.connect(g); o.connect(og); og.connect(g); g.connect(master); s.start(0, Math.random()); o.start();
      return { g: g, vol: fast ? 0.07 : 0.04, stop: [s, o] };
    });
  }
  function crackle() {
    loopStart('crackle', function (c) {
      var n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), i;
      for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.03;
      for (i = 0; i < 26; i++) { var p = Math.floor(Math.random() * (n - 80)), a = 0.35 + Math.random() * 0.6; for (var k = 0; k < 5 + Math.random() * 40; k++) d[p + k] += (Math.random() * 2 - 1) * a * Math.exp(-k / 6); }
      var s = c.createBufferSource(); s.buffer = b; s.loop = true; var f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 900;
      var h = c.createOscillator(); h.type = 'sine'; h.frequency.value = 50; var hg = c.createGain(); hg.gain.value = 0.012;
      var g = c.createGain(); s.connect(f); f.connect(g); h.connect(hg); hg.connect(g); g.connect(master); s.start(); h.start();
      return { g: g, vol: 0.9, stop: [s, h] };
    });
  }
  function play(name) { if (!ready()) return; var f = SFX[name]; if (f) f(ctx.currentTime + 0.005); }
  function setOn(v) {
    on = v; localStorage.setItem(KEY, v ? 'on' : 'off');
    if (ctx && master) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(v ? 0.5 : 0, ctx.currentTime, 0.02); }
    if (!v) Object.keys(loops).forEach(loopStop);
    listeners.forEach(function (f) { f(v); });
  }
  window.Snd = { play: play, print: print, sweep: sweep, whir: whir, whirStop: function () { loopStop('whir'); }, crackle: crackle, crackleStop: function () { loopStop('crackle'); },
    isOn: function () { return on; }, set: setOn, onChange: function (f) { listeners.push(f); }, unlock: function () { if (on) ready(); } };
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (e) { addEventListener(e, function () { Snd.unlock(); }, { once: false, passive: true, capture: true }); });
})();
