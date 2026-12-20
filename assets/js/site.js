/* ==========================================================================
   Fapesoft — Neo-Arcade / Cyber-Pop Engine (Phase 7)
   - Offscreen 48x48 Emoji Sprite Cache (ZERO fillText in 60fps loop!)
   - Strict 55-particle cap, DPR <= 1.25, on-demand RAF, Auto-Pause Strips
   - 4 Bespoke Playable Previews embedded in Spotlight cards & /app/<slug>/:
       1. Drama Dose: Persona Quote Engine (5 personas, 35 original quotes)
       2. Yes or No: High-Stakes Dilemma Simulator (30 curated dilemmas)
       3. Are you a banana?: 3-Question Undercover Potassium Interrogation
       4. Fart Sounds: Organic Acoustic Foley Synth + 3s Stealth Prank Bomb
   - Kinetic Falling & Bouncing Letters + RGB Cyber-Scramble on Fapesoft
   - 12-App Multi-Mascot Talking Toast, Combo Meter + 8 Chaos Gags, Slot Machine
   - Dual-Level i18n, HD Lightbox, Drag-to-Scroll (no ghost drag), Netlify Forms
   ========================================================================== */
(function () {
  "use strict";

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isFinePointer =
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var APPS_DATA = [];
  var appsDataEl = document.getElementById("fapesoftAppsData");
  if (appsDataEl) {
    try {
      APPS_DATA = JSON.parse(appsDataEl.textContent || "[]");
    } catch (e) {}
  }

  // =========================================================================
  // 1. Auto-Pause Off-Screen Animated Strips (Marquee + Diagonal Ticker)
  // =========================================================================
  if ("IntersectionObserver" in window) {
    var strips = document.querySelectorAll(".auto-pause-strip");
    if (strips.length > 0) {
      var stripIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            entry.target.classList.toggle("is-offscreen", !entry.isIntersecting);
          });
        },
        { threshold: 0.01 }
      );
      strips.forEach(function (el) {
        stripIO.observe(el);
      });
    }
  }

  // =========================================================================
  // 2. Web Audio Procedural Synth + Organic Acoustic Foley Engine
  // =========================================================================
  var audioCtx = null;
  var sfxEnabled = true;
  var cachedPinkBuffer = null;
  var cachedBrownBuffer = null;
  var lastLetterTickMs = 0;

  try {
    if (window.localStorage.getItem("fapesoft_sfx") === "off") sfxEnabled = false;
  } catch (e) {}

  var sfxToggle = document.getElementById("sfxToggle");
  var sfxIcon = document.getElementById("sfxIcon");
  var sfxLabel = document.getElementById("sfxLabel");

  function syncSfxUI() {
    if (!sfxToggle) return;
    sfxToggle.classList.toggle("muted", !sfxEnabled);
    sfxToggle.setAttribute("aria-pressed", String(sfxEnabled));
    if (sfxIcon) sfxIcon.textContent = sfxEnabled ? "🔊" : "🔇";
    if (sfxLabel) sfxLabel.textContent = sfxEnabled ? "SFX ON" : "SFX OFF";
  }

  function ensureAudio(force) {
    if (!sfxEnabled && !force) return null;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function getPinkNoiseBuffer(ctx) {
    if (cachedPinkBuffer && cachedPinkBuffer.sampleRate === ctx.sampleRate) return cachedPinkBuffer;
    var length = Math.floor(ctx.sampleRate * 1.4);
    var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var out = buffer.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    cachedPinkBuffer = buffer;
    return buffer;
  }

  function getBrownNoiseBuffer(ctx) {
    if (cachedBrownBuffer && cachedBrownBuffer.sampleRate === ctx.sampleRate) return cachedBrownBuffer;
    var length = Math.floor(ctx.sampleRate * 1.4);
    var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var out = buffer.getChannelData(0);
    var lastOut = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      out[i] = (lastOut + 0.025 * white) / 1.025;
      lastOut = out[i];
      out[i] *= 3.2;
    }
    cachedBrownBuffer = buffer;
    return buffer;
  }

  // Real Organic Comedic Foley Synthesizer (Pink/Brown Noise + Biquad Formants + Flutter LFO)
  var FOLEY = {
    tremor: function (force) {
      var ctx = ensureAudio(force !== false);
      if (!ctx) return;
      var t = ctx.currentTime;

      // 1) Resonant brown-noise rumble body
      var noise = ctx.createBufferSource();
      noise.buffer = getBrownNoiseBuffer(ctx);
      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(340, t);
      lp.frequency.exponentialRampToValueAtTime(115, t + 0.42);
      lp.frequency.exponentialRampToValueAtTime(68, t + 0.78);
      lp.Q.setValueAtTime(4.8, t);

      var nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, t);
      nGain.gain.linearRampToValueAtTime(0.42, t + 0.045);
      nGain.gain.setValueAtTime(0.36, t + 0.36);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);

      // Organic low-frequency pressure flutter on filter cutoff
      var flutter = ctx.createOscillator();
      var flutterAmt = ctx.createGain();
      flutter.type = "sine";
      flutter.frequency.setValueAtTime(18, t);
      flutter.frequency.linearRampToValueAtTime(10, t + 0.75);
      flutterAmt.gain.setValueAtTime(75, t);
      flutter.connect(flutterAmt);
      flutterAmt.connect(lp.frequency);

      noise.connect(lp);
      lp.connect(nGain);
      nGain.connect(ctx.destination);

      // 2) Warm sub-bass pitch drop
      var sub = ctx.createOscillator();
      var subGain = ctx.createGain();
      sub.type = "triangle";
      sub.frequency.setValueAtTime(98, t);
      sub.frequency.exponentialRampToValueAtTime(52, t + 0.35);
      sub.frequency.exponentialRampToValueAtTime(36, t + 0.76);
      subGain.gain.setValueAtTime(0.001, t);
      subGain.gain.linearRampToValueAtTime(0.34, t + 0.04);
      subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.78);
      sub.connect(subGain);
      subGain.connect(ctx.destination);

      noise.start(t);
      noise.stop(t + 0.82);
      flutter.start(t);
      flutter.stop(t + 0.82);
      sub.start(t);
      sub.stop(t + 0.82);
    },

    brass: function (force) {
      var ctx = ensureAudio(force !== false);
      if (!ctx) return;
      var t = ctx.currentTime;

      // Resonant formant filter sculpting dual detuned brass-reed oscillators + pink air puff
      var formant = ctx.createBiquadFilter();
      formant.type = "bandpass";
      formant.frequency.setValueAtTime(560, t);
      formant.frequency.exponentialRampToValueAtTime(240, t + 0.55);
      formant.Q.setValueAtTime(4.2, t);

      var lowBoost = ctx.createBiquadFilter();
      lowBoost.type = "lowshelf";
      lowBoost.frequency.setValueAtTime(180, t);
      lowBoost.gain.setValueAtTime(8, t);

      var master = ctx.createGain();
      master.gain.setValueAtTime(0.001, t);
      master.gain.linearRampToValueAtTime(0.32, t + 0.035);
      master.gain.setValueAtTime(0.28, t + 0.38);
      master.gain.exponentialRampToValueAtTime(0.001, t + 0.7);

      // Realistic flutter LFO on amplitude & pitch
      var lfo = ctx.createOscillator();
      var lfoPitch = ctx.createGain();
      var lfoAmp = ctx.createGain();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(29, t);
      lfo.frequency.exponentialRampToValueAtTime(14, t + 0.66);
      lfoPitch.gain.setValueAtTime(22, t);
      lfoAmp.gain.setValueAtTime(0.11, t);

      var osc1 = ctx.createOscillator();
      var osc2 = ctx.createOscillator();
      osc1.type = "sawtooth";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(132, t);
      osc1.frequency.exponentialRampToValueAtTime(78, t + 0.65);
      osc2.frequency.setValueAtTime(196, t);
      osc2.frequency.exponentialRampToValueAtTime(112, t + 0.65);

      var air = ctx.createBufferSource();
      air.buffer = getPinkNoiseBuffer(ctx);
      var airGain = ctx.createGain();
      airGain.gain.setValueAtTime(0.22, t);
      airGain.gain.exponentialRampToValueAtTime(0.01, t + 0.65);

      lfo.connect(lfoPitch);
      lfoPitch.connect(osc1.frequency);
      lfoPitch.connect(osc2.frequency);
      lfo.connect(lfoAmp);
      lfoAmp.connect(master.gain);

      osc1.connect(formant);
      osc2.connect(formant);
      air.connect(airGain);
      airGain.connect(formant);
      formant.connect(lowBoost);
      lowBoost.connect(master);
      master.connect(ctx.destination);

      lfo.start(t);
      osc1.start(t);
      osc2.start(t);
      air.start(t);
      lfo.stop(t + 0.72);
      osc1.stop(t + 0.72);
      osc2.stop(t + 0.72);
      air.stop(t + 0.72);
    },

    squeak: function (force) {
      var ctx = ensureAudio(force !== false);
      if (!ctx) return;
      var t = ctx.currentTime;

      // High-pressure constricted squeak with comedic upward/downward inflection
      var osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(1240, t + 0.14);
      osc.frequency.exponentialRampToValueAtTime(790, t + 0.25);
      osc.frequency.exponentialRampToValueAtTime(1480, t + 0.36);
      osc.frequency.exponentialRampToValueAtTime(610, t + 0.48);

      var bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(980, t);
      bp.Q.setValueAtTime(6.0, t);

      var vib = ctx.createOscillator();
      var vibGain = ctx.createGain();
      vib.type = "sine";
      vib.frequency.setValueAtTime(38, t);
      vibGain.gain.setValueAtTime(42, t);
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.03);
      g.gain.setValueAtTime(0.2, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

      // Subtle pressurized air hiss
      var hiss = ctx.createBufferSource();
      hiss.buffer = getPinkNoiseBuffer(ctx);
      var hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(2200, t);
      var hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.06, t);
      hGain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

      osc.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      hiss.connect(hp);
      hp.connect(hGain);
      hGain.connect(ctx.destination);

      osc.start(t);
      vib.start(t);
      hiss.start(t);
      osc.stop(t + 0.52);
      vib.stop(t + 0.52);
      hiss.stop(t + 0.48);
    },

    jetpack: function (force) {
      var ctx = ensureAudio(force !== false);
      if (!ctx) return;
      var t = ctx.currentTime;

      // Rocket-style comedic jetpack afterburner: pink noise sweep + sputtering thruster
      var noise = ctx.createBufferSource();
      noise.buffer = getPinkNoiseBuffer(ctx);
      var bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(260, t);
      bp.frequency.exponentialRampToValueAtTime(1420, t + 0.28);
      bp.frequency.exponentialRampToValueAtTime(480, t + 0.92);
      bp.Q.setValueAtTime(2.4, t);

      var nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, t);
      nGain.gain.linearRampToValueAtTime(0.36, t + 0.06);
      nGain.gain.setValueAtTime(0.32, t + 0.52);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.96);

      // Sputtering combustion thruster core
      var thrust = ctx.createOscillator();
      thrust.type = "sawtooth";
      thrust.frequency.setValueAtTime(76, t);
      thrust.frequency.exponentialRampToValueAtTime(165, t + 0.32);
      thrust.frequency.exponentialRampToValueAtTime(58, t + 0.92);

      var tLp = ctx.createBiquadFilter();
      tLp.type = "lowpass";
      tLp.frequency.setValueAtTime(420, t);

      var sputter = ctx.createOscillator();
      var sputterGain = ctx.createGain();
      sputter.type = "sine";
      sputter.frequency.setValueAtTime(24, t);
      sputter.frequency.linearRampToValueAtTime(42, t + 0.35);
      sputter.frequency.linearRampToValueAtTime(16, t + 0.9);
      sputterGain.gain.setValueAtTime(24, t);
      sputter.connect(sputterGain);
      sputterGain.connect(thrust.frequency);

      var tGain = ctx.createGain();
      tGain.gain.setValueAtTime(0.001, t);
      tGain.gain.linearRampToValueAtTime(0.22, t + 0.05);
      tGain.gain.exponentialRampToValueAtTime(0.001, t + 0.95);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      thrust.connect(tLp);
      tLp.connect(tGain);
      tGain.connect(ctx.destination);

      noise.start(t);
      thrust.start(t);
      sputter.start(t);
      noise.stop(t + 0.98);
      thrust.stop(t + 0.98);
      sputter.stop(t + 0.98);
    },
  };

  var SFX = {
    coin: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "square";
      o.frequency.setValueAtTime(987.77, t);
      o.frequency.setValueAtTime(1318.51, t + 0.07);
      g.gain.setValueAtTime(0.075, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.25);
    },
    tick: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(760 + Math.random() * 140, t);
      g.gain.setValueAtTime(0.055, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.04);
    },
    letterTick: function () {
      var now = Date.now();
      if (now - lastLetterTickMs < 65) return;
      lastLetterTickMs = now;
      var ctx = ensureAudio(false);
      if (!ctx || ctx.state !== "running") return;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(520 + Math.random() * 440, t);
      g.gain.setValueAtTime(0.025, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.035);
    },
    laser: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(1150, t);
      o.frequency.exponentialRampToValueAtTime(140, t + 0.14);
      g.gain.setValueAtTime(0.065, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.16);
    },
    boing: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(640, t + 0.09);
      o.frequency.exponentialRampToValueAtTime(240, t + 0.25);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.27);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.28);
    },
    prankBass: function (force) {
      FOLEY.tremor(force === true);
    },
    blackhole: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(420, t);
      o.frequency.exponentialRampToValueAtTime(55, t + 1.1);
      o.frequency.exponentialRampToValueAtTime(780, t + 1.9);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 2.0);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 2.02);
    },
    discoBeat: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var bassline = [130.81, 164.81, 196.0, 220.0, 196.0, 164.81, 146.83, 196.0];
      var lead = [523.25, 659.25, 783.99, 1046.5, 783.99, 880.0, 783.99, 659.25];
      for (var step = 0; step < 16; step++) {
        var st = t + step * 0.2;
        var ob = ctx.createOscillator();
        var gb = ctx.createGain();
        ob.type = "square";
        ob.frequency.setValueAtTime(bassline[step % bassline.length], st);
        gb.gain.setValueAtTime(0.055, st);
        gb.gain.exponentialRampToValueAtTime(0.001, st + 0.16);
        ob.connect(gb);
        gb.connect(ctx.destination);
        ob.start(st);
        ob.stop(st + 0.17);

        if (step % 2 === 1) {
          var ol = ctx.createOscillator();
          var gl = ctx.createGain();
          ol.type = "triangle";
          ol.frequency.setValueAtTime(lead[step % lead.length], st);
          gl.gain.setValueAtTime(0.065, st);
          gl.gain.exponentialRampToValueAtTime(0.001, st + 0.14);
          ol.connect(gl);
          gl.connect(ctx.destination);
          ol.start(st);
          ol.stop(st + 0.15);
        }
      }
    },
    glitch: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      [880, 320, 1240, 220, 960].forEach(function (f, i) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = "square";
        o.frequency.setValueAtTime(f, t + i * 0.045);
        g.gain.setValueAtTime(0.055, t + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.045 + 0.04);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t + i * 0.045);
        o.stop(t + i * 0.045 + 0.045);
      });
    },
    win: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = "square";
        o.frequency.setValueAtTime(f, t + i * 0.075);
        g.gain.setValueAtTime(0.075, t + i * 0.075);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.075 + 0.22);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t + i * 0.075);
        o.stop(t + i * 0.075 + 0.24);
      });
    },
    achievement: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      [587.33, 739.99, 880, 1174.66, 1479.98].forEach(function (f, i) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(f, t + i * 0.085);
        g.gain.setValueAtTime(0.11, t + i * 0.085);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.085 + 0.35);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t + i * 0.085);
        o.stop(t + i * 0.085 + 0.37);
      });
    },
  };

  syncSfxUI();
  if (sfxToggle) {
    sfxToggle.addEventListener("click", function () {
      sfxEnabled = !sfxEnabled;
      try {
        window.localStorage.setItem("fapesoft_sfx", sfxEnabled ? "on" : "off");
      } catch (e) {}
      syncSfxUI();
      if (sfxEnabled) SFX.coin();
    });
  }

  // =========================================================================
  // 3. Offscreen Emoji Sprite Cache + On-Demand 60fps Canvas (Max 55 Particles)
  // =========================================================================
  var fxCanvas = document.getElementById("fxCanvas");
  var fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
  var fxItems = [];
  var MAX_FX_PARTICLES = 55;
  var fxRafId = null;
  var fxW = window.innerWidth;
  var fxH = window.innerHeight;
  var mouseX = -9999;
  var mouseY = -9999;
  var prevMouseX = -9999;
  var prevMouseY = -9999;
  var mouseVX = 0;
  var mouseVY = 0;
  var iconImageCache = {};
  var emojiSpriteCache = {};

  function getEmojiSprite(char) {
    if (emojiSpriteCache[char]) return emojiSpriteCache[char];
    var off = document.createElement("canvas");
    off.width = 48;
    off.height = 48;
    var octx = off.getContext("2d");
    if (octx) {
      octx.font = "34px sans-serif";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillText(char, 24, 26);
    }
    emojiSpriteCache[char] = off;
    return off;
  }

  ["🍌", "💨", "👑", "💀", "⚡", "🔥", "🎮", "🏆", "🪙", "✨"].forEach(getEmojiSprite);

  function pushFx(item) {
    if (fxItems.length >= MAX_FX_PARTICLES) fxItems.shift();
    fxItems.push(item);
  }

  function resizeFxCanvas() {
    if (!fxCanvas || !fxCtx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    fxW = window.innerWidth;
    fxH = window.innerHeight;
    fxCanvas.width = Math.max(1, Math.floor(fxW * dpr));
    fxCanvas.height = Math.max(1, Math.floor(fxH * dpr));
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeFxCanvas();
  window.addEventListener("resize", resizeFxCanvas, { passive: true });

  document.addEventListener(
    "pointermove",
    function (e) {
      mouseVX = (e.clientX - prevMouseX) * 0.45;
      mouseVY = (e.clientY - prevMouseY) * 0.45;
      prevMouseX = mouseX;
      prevMouseY = mouseY;
      mouseX = e.clientX;
      mouseY = e.clientY;
    },
    { passive: true }
  );

  function getCachedIcon(src) {
    if (!src) return null;
    if (!iconImageCache[src]) {
      var im = new Image();
      im.decoding = "async";
      im.src = src;
      iconImageCache[src] = im;
    }
    return iconImageCache[src];
  }

  function startFxLoop() {
    if (fxRafId || !fxCtx || prefersReducedMotion) return;
    fxRafId = window.requestAnimationFrame(tickFx);
  }

  function tickFx() {
    fxRafId = null;
    if (!fxCtx) return;
    if (document.hidden) {
      if (fxItems.length > 0) fxRafId = window.requestAnimationFrame(tickFx);
      return;
    }

    fxCtx.clearRect(0, 0, fxW, fxH);

    for (var i = fxItems.length - 1; i >= 0; i--) {
      var p = fxItems[i];
      p.life -= 1;
      if (p.life <= 0) {
        fxItems.splice(i, 1);
        continue;
      }

      if (p.kind === "ring") {
        p.r += p.vr;
        var ra = p.life / p.maxLife;
        fxCtx.save();
        fxCtx.globalAlpha = ra;
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 3.5;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.restore();
        continue;
      }

      if (p.kind === "beam") {
        var ba = p.life / p.maxLife;
        fxCtx.save();
        fxCtx.globalAlpha = ba * 0.65;
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 4;
        fxCtx.beginPath();
        fxCtx.moveTo(p.x, p.y);
        fxCtx.lineTo(p.tx, p.ty);
        fxCtx.stroke();
        fxCtx.restore();
        continue;
      }

      p.vy += p.g;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;

      if (p.bounce) {
        if (p.x < p.size * 0.5) {
          p.x = p.size * 0.5;
          p.vx = Math.abs(p.vx) * 0.78;
        } else if (p.x > fxW - p.size * 0.5) {
          p.x = fxW - p.size * 0.5;
          p.vx = -Math.abs(p.vx) * 0.78;
        }
        if (p.y > fxH - p.size * 0.5) {
          p.y = fxH - p.size * 0.5;
          p.vy = -Math.abs(p.vy) * 0.72;
          p.vx *= 0.92;
        }
        var dx = p.x - mouseX;
        var dy = p.y - mouseY;
        var distSq = dx * dx + dy * dy;
        var hitR = p.size * 0.9 + 22;
        if (distSq < hitR * hitR && distSq > 1) {
          var dist = Math.sqrt(distSq);
          var push = 11 + Math.min(14, Math.abs(mouseVX) + Math.abs(mouseVY));
          p.vx += (dx / dist) * push + mouseVX * 0.4;
          p.vy += (dy / dist) * push - 4 + mouseVY * 0.4;
          p.vrot += (Math.random() - 0.5) * 0.35;
          if (!p.slapCd || p.life < p.slapCd) {
            SFX.boing();
            p.slapCd = p.life - 18;
          }
        }
      }

      var alpha = p.life < 28 ? p.life / 28 : 1;
      fxCtx.save();
      fxCtx.globalAlpha = alpha;
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);

      if (p.kind === "sprite" && p.sprite) {
        var sh = p.size * 0.5;
        fxCtx.drawImage(p.sprite, -sh, -sh, p.size, p.size);
      } else if (p.kind === "icon" && p.img && p.img.complete && p.img.naturalWidth > 0) {
        var ih = p.size * 0.5;
        fxCtx.drawImage(p.img, -ih, -ih, p.size, p.size);
      } else if (p.kind === "rect") {
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
      } else if (p.kind === "spark") {
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
      }
      fxCtx.restore();
    }

    if (fxItems.length > 0) {
      fxRafId = window.requestAnimationFrame(tickFx);
    } else {
      fxCtx.clearRect(0, 0, fxW, fxH);
    }
  }

  function spawnPhysicsFountain(originX, originY) {
    if (prefersReducedMotion) return;
    var emojis = ["🍌", "💨", "👑", "💀", "⚡", "🔥", "🎮", "🍌"];
    for (var i = 0; i < 24; i++) {
      var angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.45;
      var speed = 9 + Math.random() * 14;
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite(emojis[i % emojis.length]),
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        g: 0.42,
        drag: 0.992,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 0.22,
        size: 32 + Math.floor(Math.random() * 14),
        life: 210 + Math.floor(Math.random() * 75),
        bounce: true,
      });
    }
    var iconCount = Math.min(12, APPS_DATA.length);
    for (var j = 0; j < iconCount; j++) {
      var app = APPS_DATA[Math.floor(Math.random() * APPS_DATA.length)];
      var ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.5;
      var spd = 10 + Math.random() * 13;
      pushFx({
        kind: "icon",
        img: getCachedIcon(app.icon),
        x: originX,
        y: originY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 4,
        g: 0.42,
        drag: 0.992,
        rot: (Math.random() - 0.5) * 0.6,
        vrot: (Math.random() - 0.5) * 0.16,
        size: 38,
        life: 220 + Math.floor(Math.random() * 70),
        bounce: true,
      });
    }
    startFxLoop();
  }

  function spawnConfettiBurst(cx, cy, count) {
    if (prefersReducedMotion) return;
    var colors = ["#c8ff00", "#ff2a85", "#00f0ff", "#7c3aed", "#ffb800", "#ffffff"];
    var n = Math.min(count || 42, 48);
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 4 + Math.random() * 13;
      pushFx({
        kind: "rect",
        color: colors[i % colors.length],
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 5,
        g: 0.34,
        drag: 0.985,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 0.3,
        w: 7 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        size: 10,
        life: 105 + Math.floor(Math.random() * 45),
        bounce: false,
      });
    }
    startFxLoop();
  }

  function spawnLaserSparks(x, y) {
    if (prefersReducedMotion) return;
    var colors = ["#c8ff00", "#ff2a85", "#00f0ff"];
    for (var i = 0; i < 14; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 3 + Math.random() * 8;
      pushFx({
        kind: "spark",
        color: colors[i % colors.length],
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        g: 0.12,
        drag: 0.94,
        rot: Math.random() * 3,
        vrot: 0.2,
        size: 4 + Math.random() * 3,
        life: 26 + Math.floor(Math.random() * 12),
        bounce: false,
      });
    }
    startFxLoop();
  }

  function spawnShockwave(x, y, color, count) {
    if (prefersReducedMotion) return;
    var rings = count || 2;
    for (var k = 0; k < rings; k++) {
      pushFx({
        kind: "ring",
        x: x,
        y: y,
        r: 12 + k * 14,
        vr: 9 + k * 3.5,
        color: color || "#c8ff00",
        life: 25 + k * 4,
        maxLife: 25 + k * 4,
      });
    }
    startFxLoop();
  }

  function spawnDiscoLasers() {
    if (prefersReducedMotion) return;
    var colors = ["#c8ff00", "#ff2a85", "#00f0ff", "#ffb800", "#7c3aed"];
    for (var i = 0; i < 8; i++) {
      var fromLeft = i % 2 === 0;
      pushFx({
        kind: "beam",
        x: fromLeft ? 0 : fxW,
        y: 0,
        tx: Math.random() * fxW,
        ty: fxH,
        color: colors[i % colors.length],
        life: 22,
        maxLife: 22,
      });
    }
    startFxLoop();
  }

  function spawnGoldenBananaRain() {
    if (prefersReducedMotion) return;
    var glyphs = ["🍌", "🏆", "🪙", "✨", "👑", "🍌"];
    for (var i = 0; i < 42; i++) {
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite(glyphs[i % glyphs.length]),
        x: Math.random() * fxW,
        y: -30 - Math.random() * 240,
        vx: (Math.random() - 0.5) * 3,
        vy: 3 + Math.random() * 6,
        g: 0.18,
        drag: 0.996,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 0.14,
        size: 32 + Math.floor(Math.random() * 14),
        life: 200 + Math.floor(Math.random() * 80),
        bounce: true,
      });
    }
    startFxLoop();
  }

  // =========================================================================
  // 4. Spotlight Card Segmented Tab Switcher (Live Preview <-> Screenshots)
  // =========================================================================
  document.querySelectorAll(".spotlight-card").forEach(function (card) {
    var tabs = card.querySelectorAll(".spotlight-tab-btn");
    var panes = card.querySelectorAll(".spotlight-pane");
    if (!tabs.length || !panes.length) return;

    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-tab-target");
        tabs.forEach(function (b) {
          var isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });
        panes.forEach(function (pane) {
          pane.classList.toggle("active", pane.getAttribute("data-pane") === target);
        });
        SFX.tick();
      });
    });
  });

  // =========================================================================
  // 5. BESPOKE PLAYABLE PREVIEWS (Embedded in Spotlight & /app/<slug>/)
  // =========================================================================

  // --- 5A. DRAMA DOSE — Persona Quote Engine (5 Personas x 7 = 35 Original Quotes) ---
  var DRAMA_QUOTES = {
    cold: [
      { q: "They didn't forget to text you back. You were just the commercial break.", s: 94 },
      { q: "Most 'bad timing' is just polite branding for 'not interested enough'.", s: 91 },
      { q: "People rarely change; their patience for pretending just expires.", s: 96 },
      { q: "If you have to decode their effort like ancient hieroglyphics, the answer is no.", s: 89 },
      { q: "Closure is a luxury brand you have to manufacture yourself.", s: 86 },
      { q: "You're not 'too much' — you just ordered gourmet energy at a vending machine.", s: 92 },
      { q: "Silence is never empty. It is the loudest spreadsheet of priorities you'll ever read.", s: 95 },
    ],
    villain: [
      { q: "Being misunderstood is cheaper than explaining yourself to people committed to misreading you.", s: 95 },
      { q: "Stop shrinking to fit into rooms you were clearly built to outgrow.", s: 88 },
      { q: "They called you cold the exact second you stopped setting yourself on fire to keep them warm.", s: 98 },
      { q: "Politeness ends where disrespect starts taking notes.", s: 93 },
      { q: "I don't hold grudges. I maintain an executive-level archive of lessons.", s: 91 },
      { q: "Let them write you as the villain in their story — at least your character has plot relevance.", s: 97 },
      { q: "Forgive them, sure. Just don't hand them the spare keys to the castle twice.", s: 90 },
    ],
    toxic: [
      { q: "People who swear 'I hate drama' are almost always the executive producers of Season 4.", s: 96 },
      { q: "You saw the red flag, bought matching curtains, and called it aesthetic.", s: 99 },
      { q: "Stop giving Wi-Fi password loyalty to people who treat you like airplane mode.", s: 92 },
      { q: "Your intuition sent three certified emails and you still clicked 'Remind Me Tomorrow'.", s: 95 },
      { q: "They miss the benefits of your kindness, not the responsibility of respecting you.", s: 94 },
      { q: "You don't need another sign from the universe. The billboard is literally blinking neon.", s: 90 },
      { q: "Funny how 'you changed' always translates to 'you stopped letting me walk over you'.", s: 97 },
    ],
    overthink: [
      { q: "3:14 AM brain update: let's replay an awkward sentence from 2019 in 4K Dolby Surround.", s: 84 },
      { q: "You rehearsed seven versions of a conversation that took 12 seconds and went completely fine.", s: 82 },
      { q: "Half your exhaustion comes from winning arguments inside your head against people who are asleep.", s: 91 },
      { q: "Overthinking is just paying interest on a disaster you haven't even purchased yet.", s: 88 },
      { q: "Reading 'k.' at 1:47 AM shouldn't trigger a full forensic investigation, yet here we are.", s: 86 },
      { q: "Your mind builds three escape plans before your coffee even cools down.", s: 83 },
      { q: "Not every pause in a chat is a secret plot twist. Sometimes people just dropped their phone.", s: 87 },
    ],
    main: [
      { q: "Act like the soundtrack just kicked in — half of confidence is refusing to apologize for existing.", s: 89 },
      { q: "Be the plot twist they didn't budget for, and bring sunglasses.", s: 93 },
      { q: "Your peace isn't negotiable just because someone else forgot how to regulate theirs.", s: 91 },
      { q: "Upgrade quietly. Let the updated version introduce itself without a press release.", s: 94 },
      { q: "Walk out of dead-end chapters before the credits roll on your best years.", s: 90 },
      { q: "Some people were cast as one-episode cameos. Stop trying to sign them for a spin-off.", s: 96 },
      { q: "Standards aren't arrogance; they're spam filters for your nervous system.", s: 92 },
    ],
  };

  document.querySelectorAll('.live-preview[data-preview="drama_dose"]').forEach(function (root) {
    var pills = root.querySelectorAll(".persona-pill");
    var quoteEl = root.querySelector("[data-drama-quote]");
    var barEl = root.querySelector("[data-savage-bar]");
    var valEl = root.querySelector("[data-savage-val]");
    var nextBtn = root.querySelector("[data-drama-next]");
    var copyBtn = root.querySelector("[data-drama-copy]");

    var currentPersona = "cold";
    var indices = { cold: 0, villain: 0, toxic: 0, overthink: 0, main: 0 };
    var activeQuoteText = "";

    function renderQuote(animateWords) {
      var list = DRAMA_QUOTES[currentPersona] || DRAMA_QUOTES.cold;
      var idx = indices[currentPersona] % list.length;
      var item = list[idx];
      activeQuoteText = item.q;

      if (quoteEl) {
        if (prefersReducedMotion || !animateWords) {
          quoteEl.textContent = "“" + item.q + "”";
        } else {
          var words = ("“" + item.q + "”").split(" ");
          quoteEl.innerHTML = words
            .map(function (w, i) {
              return '<span class="quote-word" style="animation-delay:' + Math.min(i * 22, 340) + 'ms">' + w + "</span>";
            })
            .join("");
        }
      }
      if (barEl) barEl.style.width = item.s + "%";
      if (valEl) valEl.textContent = item.s + "%";
    }

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        currentPersona = pill.getAttribute("data-persona") || "cold";
        pills.forEach(function (p) {
          p.classList.toggle("active", p === pill);
        });
        SFX.tick();
        renderQuote(true);
      });
    });

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        indices[currentPersona] = (indices[currentPersona] + 1) % DRAMA_QUOTES[currentPersona].length;
        SFX.laser();
        renderQuote(true);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var textToCopy = "“" + activeQuoteText + "” — Drama Dose (fapesoft.com)";
        var done = function () {
          var orig = copyBtn.getAttribute("data-orig") || copyBtn.textContent;
          copyBtn.setAttribute("data-orig", orig);
          copyBtn.textContent = "Copied! ✓";
          SFX.coin();
          setTimeout(function () {
            copyBtn.textContent = orig;
          }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy).then(done).catch(done);
        } else {
          done();
        }
      });
    }

    renderQuote(false);
  });

  // --- 5B. YES OR NO — High-Stakes Dilemma Simulator (30 Curated Dilemmas) ---
  var DILEMMAS = [
    { cat: "FRIENDSHIP SPLIT", q: "Take $1,000,000 right now, but your best friend loses every memory of you?", yes: 19, yesC: "Ice-cold billionaire energy. Hope the yacht feels cozy.", noC: "Ride-or-die loyalty certified. Respect." },
    { cat: "DATING & SECRETS", q: "Read every text your crush ever sent about you — with zero undo button?", yes: 51, yesC: "Dead-even split! You'd rather burn in truth than wonder.", noC: "Smart protector of inner peace. Some doors stay shut." },
    { cat: "SOCIAL PARADOX", q: "Receive $500,000, but every time you lie your phone plays a loud air horn?", yes: 68, yesC: "Rich & radically honest by force. Bold move.", noC: "Social survival requires white lies. Fair play." },
    { cat: "MONEY & CHAOS", q: "Never pay rent again, but you can only live in homes with zero mirrors?", yes: 79, yesC: "Free housing beats hair checks every single day.", noC: "You refuse to leave the house looking suspicious." },
    { cat: "MORAL EDGE", q: "Get a button that erases one embarrassing moment — but transfers it to a random stranger?", yes: 63, yesC: "Chaotic neutral mastermind. Sorry, stranger.", noC: "High karma score! You own your cringe with honor." },
    { cat: "HIGH STAKES", q: "Know the exact date you'll become rich — even if the screen might say 'Never'?", yes: 49, yesC: "Pure 50/50 cliffhanger! You crave spoilers for real life.", noC: "Mystery keeps the hustle alive." },
    { cat: "SOCIAL PARADOX", q: "Be able to pause time for 10 minutes a day, but you age twice as fast while paused?", yes: 74, yesC: "Strategic nap & deadline god-mode unlocked.", noC: "Not trading youth for ten extra minutes!" },
    { cat: "FRIENDSHIP SPLIT", q: "Swap bank accounts with your closest friend right now without checking their balance first?", yes: 42, yesC: "High-roller gambler trusting the squad!", noC: "You know their spending habits way too well." },
    { cat: "DATING & SECRETS", q: "Date your absolute 10/10 dream person, but they chew loudly during every quiet movie scene?", yes: 56, yesC: "Noise-canceling earbuds exist for a reason.", noC: "Dealbreaker detected. Peace of mind wins." },
    { cat: "MONEY & CHAOS", q: "Give up music forever in exchange for $5,000,000 tax-free?", yes: 23, yesC: "Pure spreadsheet pragmatist. Silence just got expensive.", noC: "Certified vibe defender! No price tag on playlists." },
    { cat: "ABSURD DEAL", q: "Teleport anywhere on Earth instantly, but you always arrive wearing a ridiculous random hat?", yes: 92, yesC: "Free first-class travel AND iconic chaotic drip.", noC: "Wait — you turned down teleportation over hats?!" },
    { cat: "MORAL EDGE", q: "Always know when someone is lying to you, even when it ruins every surprise party and compliment?", yes: 47, yesC: "Walking human lie-detector. Brutal but powerful.", noC: "Some polite illusions keep society running." },
    { cat: "HIGH STAKES", q: "Delete all social media forever starting tonight for $250,000?", yes: 81, yesC: "Instant mental peace + a quarter million. Easy W.", noC: "The algorithm still owns your soul." },
    { cat: "FRIENDSHIP SPLIT", q: "Let your group chat pick your hairstyle for an entire year for $100,000?", yes: 77, yesC: "A terrible mullet heals; $100K compounds.", noC: "You've seen your friends' memes. Too risky." },
    { cat: "SOCIAL PARADOX", q: "Speak every language on Earth fluently, but permanently lose the ability to whisper?", yes: 66, yesC: "Global superstar with permanent stadium volume.", noC: "Stealth mode matters more than polyglot flex." },
    { cat: "MONEY & CHAOS", q: "Get $10,000 every time you embarrass yourself in public — would you quit your job?", yes: 84, yesC: "Professional public menace making six figures a week.", noC: "Dignity stays priceless in this house." },
    { cat: "DATING & SECRETS", q: "Know the exact percentage of people in any room who secretly admire you?", yes: 72, yesC: "Either an instant ego boost or villain origin story.", noC: "Zero need for live audience ratings." },
    { cat: "ABSURD DEAL", q: "Press a button with a 90% chance of $2M and a 10% chance of turning into a banana for a month?", yes: 76, yesC: "High-potassium gambler! Worth the peel risk.", noC: "Refusing to risk becoming smoothie ingredients." },
    { cat: "MORAL EDGE", q: "Live to 150 in perfect health, but never be allowed to leave your current city?", yes: 31, yesC: "Homebody legend building a local dynasty.", noC: "Passport over longevity — the world is too big." },
    { cat: "HIGH STAKES", q: "Trade 5 years of your memory for the skill to master any hobby in 24 hours?", yes: 44, yesC: "Speedrunning every talent on Earth!", noC: "Memories are worth more than cheat codes." },
    { cat: "SOCIAL PARADOX", q: "Have your entire search history printed in a book, OR lose your phone for 12 months?", yes: 28, yesC: "Fearless transparency! Nothing left to hide.", noC: "Smart call — throwing the phone in a lake is safer." },
    { cat: "MONEY & CHAOS", q: "Eat ONLY your favorite food for 365 days in exchange for free flights for life?", yes: 73, yesC: "Same meal, new continent every weekend!", noC: "Day 19 would break even the strongest soul." },
    { cat: "FRIENDSHIP SPLIT", q: "Take $50,000, or let someone you truly dislike get $500,000 so you get $250,000?", yes: 38, yesC: "Petty discipline! Principle beats extra zeros.", noC: "Financial genius — let them enjoy while you cash $250K." },
    { cat: "DATING & SECRETS", q: "Relive your worst heartbreak once more if it guaranteed you'd meet your soulmate next month?", yes: 69, yesC: "Hopeless romantic with armored resilience.", noC: "Never re-subscribing to that emotional trauma." },
    { cat: "ABSURD DEAL", q: "Have a personal theme song play out loud every time you enter a room — forever?", yes: 61, yesC: "Main character entrance unlocked permanently.", noC: "Imagine sneaking in late to a meeting with bass drops." },
    { cat: "HIGH STAKES", q: "Time-travel 500 years into the future with zero return ticket?", yes: 48, yesC: "Pure sci-fi explorer energy! See you in 2526.", noC: "2026 still has pizza, friends, and good games." },
    { cat: "SOCIAL PARADOX", q: "Never need sleep again, but you also can never dream or take a cozy nap?", yes: 59, yesC: "24/7 productivity & gaming machine activated.", noC: "Sunday afternoon naps are sacred human rights." },
    { cat: "MORAL EDGE", q: "Gain an extra 40 IQ points, but immediately lose all sense of humor?", yes: 17, yesC: "Pure Vulcan logic mode engaged.", noC: "Laughing beats being a joyless genius every time." },
    { cat: "MONEY & CHAOS", q: "Let an AI roast you live in front of 10,000 people for $50,000?", yes: 71, yesC: "Emotional damage fades by Tuesday; $50K stays.", noC: "Protecting your Aura at any financial cost." },
    { cat: "FRIENDSHIP SPLIT", q: "Play Truth or Dare where every single dare is chosen by your funniest friend?", yes: 64, yesC: "Zero survival instinct, 100% party legend.", noC: "You know exactly how chaotic your friend is." },
  ];

  document.querySelectorAll('.live-preview[data-preview="yes_or_no"]').forEach(function (root) {
    var catEl = root.querySelector("[data-dilemma-cat]");
    var numEl = root.querySelector("[data-dilemma-num]");
    var qEl = root.querySelector("[data-dilemma-q]");
    var wrapEl = root.querySelector("[data-split-wrap]");
    var yesBar = root.querySelector("[data-split-yes]");
    var noBar = root.querySelector("[data-split-no]");
    var commentEl = root.querySelector("[data-dilemma-comment]");
    var voteBtns = root.querySelectorAll("[data-dilemma-vote]");
    var nextBtn = root.querySelector("[data-dilemma-next]");

    var idx = Math.floor(Math.random() * DILEMMAS.length);

    function renderDilemma() {
      var d = DILEMMAS[idx];
      if (catEl) catEl.textContent = d.cat;
      if (numEl) numEl.textContent = "CARD #" + String(idx + 1).padStart(2, "0") + " / " + DILEMMAS.length;
      if (qEl) qEl.textContent = d.q;
      if (wrapEl) wrapEl.classList.remove("visible");
      if (yesBar) yesBar.style.width = "50%";
      if (noBar) noBar.style.width = "50%";
    }

    voteBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var choice = btn.getAttribute("data-dilemma-vote");
        var d = DILEMMAS[idx];
        var yPct = d.yes;
        var nPct = 100 - yPct;
        if (wrapEl) wrapEl.classList.add("visible");
        requestAnimationFrame(function () {
          if (yesBar) {
            yesBar.style.width = Math.max(16, yPct) + "%";
            yesBar.textContent = "YES " + yPct + "%";
          }
          if (noBar) {
            noBar.style.width = Math.max(16, nPct) + "%";
            noBar.textContent = "NO " + nPct + "%";
          }
        });
        if (commentEl) {
          commentEl.textContent =
            "You picked " + choice + " (" + (choice === "YES" ? yPct : nPct) + "%) — " +
            (choice === "YES" ? d.yesC : d.noC);
        }
        SFX.coin();
      });
    });

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        idx = (idx + 1) % DILEMMAS.length;
        SFX.tick();
        renderDilemma();
      });
    }

    renderDilemma();
  });

  // --- 5C. ARE YOU A BANANA? — 3-Question Undercover Potassium Interrogation ---
  var BANANA_QUESTIONS = [
    {
      q: "Be honest: how do you react when someone turns on a kitchen blender?",
      choices: [
        { label: "Pure primal terror — I hide behind the toaster.", delta: 34 },
        { label: "Mildly uncomfortable, depends on the smoothie recipe.", delta: 16 },
        { label: "I love smoothies! Pass the oat milk.", delta: -8 },
      ],
    },
    {
      q: "You spend 3 hours in direct sunlight. What happens to your skin?",
      choices: [
        { label: "I develop mysterious brown freckles and get sweeter.", delta: 36 },
        { label: "I turn slightly yellow-ish and need shade.", delta: 19 },
        { label: "Regular human sunburn and immediate regret.", delta: -10 },
      ],
    },
    {
      q: "A monkey makes intense eye contact with you at the zoo. Your move?",
      choices: [
        { label: "Fake a human cough and casually zip up my trenchcoat.", delta: 35 },
        { label: "Nod respectfully like we share a complicated history.", delta: 18 },
        { label: "Wave and take a totally normal selfie.", delta: -6 },
      ],
    },
    {
      q: "Quick posture check: how straight is your spine right now?",
      choices: [
        { label: "Suspiciously curved at an ergonomic 22-degree arc.", delta: 33 },
        { label: "Bent slightly to the left, don't judge me.", delta: 17 },
        { label: "Ramrod straight like a certified tax-paying mammal.", delta: -8 },
      ],
    },
    {
      q: "Where do you prefer to hang out with your closest friends?",
      choices: [
        { label: "Attached together in a tight bunch of 5 or 6.", delta: 35 },
        { label: "Chilling in a wooden bowl on the kitchen counter.", delta: 24 },
        { label: "Literally any café that serves espresso.", delta: -9 },
      ],
    },
    {
      q: "Someone drops a yellow jacket on the floor. People slip on it. Thoughts?",
      choices: [
        { label: "Respect. That's ancestral comedy right there.", delta: 31 },
        { label: "I feel strangely proud and mildly exposed.", delta: 18 },
        { label: "Pick it up — safety hazard!", delta: -7 },
      ],
    },
    {
      q: "How quickly do you bruise emotionally OR physically?",
      choices: [
        { label: "One gentle bump in a backpack and I'm mush.", delta: 34 },
        { label: "Give me two days and I start turning dramatic.", delta: 17 },
        { label: "Built like a brick. Zero bruising.", delta: -9 },
      ],
    },
    {
      q: "What is your honest opinion on 'Banana Bread'?",
      choices: [
        { label: "Do NOT speak of that horror movie in this house.", delta: 36 },
        { label: "Wait... is that what happens when we retire?", delta: 21 },
        { label: "Delicious with butter and walnuts!", delta: -10 },
      ],
    },
    {
      q: "Pick the outfit that feels most natural on a Monday morning:",
      choices: [
        { label: "Seamless matte-yellow peel with a tiny grocery sticker.", delta: 37 },
        { label: "Green when I wake up, brighter yellow by Thursday.", delta: 22 },
        { label: "Hoodie and sneakers like a normal human.", delta: -8 },
      ],
    },
    {
      q: "If a scientist tested your blood right now, what element would spike?",
      choices: [
        { label: "Dangerous, legally concerning levels of Potassium (K).", delta: 35 },
        { label: "50% caffeine, 50% tropical starch.", delta: 16 },
        { label: "Just normal human iron and questionable sleep.", delta: -8 },
      ],
    },
    {
      q: "Have you ever been mistaken for a telephone by a toddler?",
      choices: [
        { label: "Every single week. Ring-ring, cover nearly blown.", delta: 33 },
        { label: "Once, and I accidentally answered 'Hello?'.", delta: 19 },
        { label: "No, I have arms and a face.", delta: -7 },
      ],
    },
    {
      q: "Final check: could you secretly be an avocado or a chicken instead?",
      choices: [
        { label: "Nice try! I am definitely NOT a yellow tropical berry.", delta: 30 },
        { label: "Honestly my produce identity is still under review.", delta: 15 },
        { label: "100% mammal, stop interrogating me!", delta: -6 },
      ],
    },
  ];

  document.querySelectorAll('.live-preview[data-preview="are_you_a_banana"]').forEach(function (root) {
    var stepEl = root.querySelector("[data-banana-step]");
    var suspEl = root.querySelector("[data-banana-susp]");
    var barEl = root.querySelector("[data-banana-bar]");
    var quizEl = root.querySelector("[data-banana-quiz]");
    var qEl = root.querySelector("[data-banana-q]");
    var choicesEl = root.querySelector("[data-banana-choices]");
    var cardEl = root.querySelector("[data-banana-card]");
    var verdictEl = root.querySelector("[data-banana-verdict]");
    var subEl = root.querySelector("[data-banana-sub]");
    var retakeBtn = root.querySelector("[data-banana-retake]");

    var runQuestions = [];
    var step = 0;
    var suspicion = 15;

    function pickThreeQuestions() {
      var copy = BANANA_QUESTIONS.slice();
      for (var i = copy.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      return copy.slice(0, 3);
    }

    function updateHud() {
      var clamped = Math.max(4, Math.min(99, suspicion));
      if (stepEl) stepEl.textContent = step < 3 ? "INTERROGATION " + (step + 1) + " / 3" : "FILE CLASSIFIED";
      if (suspEl) suspEl.textContent = clamped + "%";
      if (barEl) barEl.style.width = clamped + "%";
    }

    function showDiagnosticCard() {
      var pct = Math.max(4, Math.min(99, suspicion));
      if (quizEl) quizEl.style.display = "none";
      if (cardEl) cardEl.classList.add("visible");
      updateHud();

      var title = "";
      var sub = "";
      if (pct >= 80) {
        title = pct + "% CAVENDISH IN TRENCHCOAT — Cover blown!";
        sub = "Alert the produce department. Step away from all blenders and download the full test to verify your peel.";
      } else if (pct >= 55) {
        title = pct + "% PLANTAIN HYBRID — Suspiciously curved.";
        sub = "You passed as human on paper, yet your potassium aura is setting off airport scanners.";
      } else if (pct >= 30) {
        title = pct + "% UNDERCOVER AVOCADO — Wrong produce aisle.";
        sub = "Not quite a banana, still definitely hiding in a fruit bowl. Take the full 40+ question quiz in-app!";
      } else {
        title = pct + "% BANANA — Certified boring human, try again.";
        sub = "Zero potassium mischief detected. Suspiciously normal... which is exactly what a spy banana would fake.";
      }

      if (verdictEl) verdictEl.textContent = title;
      if (subEl) subEl.textContent = sub;
      SFX.win();
      if (pct >= 80) {
        var r = root.getBoundingClientRect();
        spawnConfettiBurst(r.left + r.width * 0.5, r.top + r.height * 0.4, 28);
      }
    }

    function renderQuestion() {
      if (step >= runQuestions.length) {
        showDiagnosticCard();
        return;
      }
      if (quizEl) quizEl.style.display = "";
      if (cardEl) cardEl.classList.remove("visible");
      updateHud();

      var qObj = runQuestions[step];
      if (qEl) qEl.textContent = qObj.q;
      if (choicesEl) {
        choicesEl.innerHTML = "";
        qObj.choices.forEach(function (ch) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "banana-choice-btn";
          b.textContent = ch.label;
          b.addEventListener("click", function () {
            suspicion = Math.max(4, Math.min(99, suspicion + ch.delta));
            step += 1;
            SFX.tick();
            renderQuestion();
          });
          choicesEl.appendChild(b);
        });
      }
    }

    function startTest() {
      runQuestions = pickThreeQuestions();
      step = 0;
      suspicion = 15;
      renderQuestion();
    }

    if (retakeBtn) {
      retakeBtn.addEventListener("click", function () {
        SFX.boing();
        startTest();
      });
    }

    startTest();
  });

  // --- 5D. FART SOUNDS — Acoustic Foley Synth & 3s Stealth Prank Bomb ---
  document.querySelectorAll('.live-preview[data-preview="fart_sounds"]').forEach(function (root) {
    var pads = root.querySelectorAll(".foley-pad[data-foley]");
    var bombLed = root.querySelector("[data-bomb-led]");
    var bombStatus = root.querySelector("[data-bomb-status]");
    var bombBtn = root.querySelector("[data-bomb-btn]");
    var bombTimer = null;
    var bombActive = false;

    function vibrateHostCard() {
      var host = root.closest(".spotlight-card") || root;
      host.classList.remove("card-vibrate");
      void host.offsetWidth;
      host.classList.add("card-vibrate");
      setTimeout(function () {
        host.classList.remove("card-vibrate");
      }, 450);
    }

    var padColors = {
      tremor: "#c8ff00",
      brass: "#ffb800",
      squeak: "#00f0ff",
      jetpack: "#ff2a85",
    };

    pads.forEach(function (pad) {
      pad.addEventListener("click", function () {
        var kind = pad.getAttribute("data-foley");
        pad.classList.add("lit");
        setTimeout(function () {
          pad.classList.remove("lit");
        }, 300);

        var rect = pad.getBoundingClientRect();
        var cx = rect.left + rect.width * 0.5;
        var cy = rect.top + rect.height * 0.5;

        if (FOLEY[kind]) FOLEY[kind](true);
        spawnShockwave(cx, cy, padColors[kind] || "#c8ff00", kind === "tremor" ? 3 : 2);
        if (kind === "tremor" || kind === "jetpack") vibrateHostCard();
      });
    });

    if (bombBtn) {
      bombBtn.addEventListener("click", function () {
        if (bombActive) return;
        bombActive = true;
        bombBtn.disabled = true;
        if (bombLed) bombLed.classList.add("armed");

        var count = 3;
        var stepBomb = function () {
          if (count > 0) {
            if (bombStatus) bombStatus.textContent = "ARMED — Detonating in " + count + "...";
            SFX.tick(true);
            count -= 1;
            bombTimer = setTimeout(stepBomb, 950);
          } else {
            if (bombLed) bombLed.classList.remove("armed");
            if (bombStatus) bombStatus.textContent = "💥 BOOM! Stealth prank deployed — blame the chair!";
            FOLEY.tremor(true);
            setTimeout(function () { FOLEY.brass(true); }, 110);
            vibrateHostCard();
            var rect = root.getBoundingClientRect();
            spawnShockwave(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, "#ff2a85", 3);
            spawnShockwave(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, "#c8ff00", 2);
            bombTimer = setTimeout(function () {
              bombActive = false;
              bombBtn.disabled = false;
              if (bombStatus) bombStatus.textContent = "Stealth Prank Timer ready (3s delay)";
            }, 1700);
          }
        };
        stepBomb();
      });
    }
  });

  // =========================================================================
  // 6. Kinetic Falling & Bouncing Typography + RGB Cyber-Scramble Brand
  // =========================================================================
  var activeDropAnims = new WeakMap();

  function splitKineticTitle(el) {
    var raw = el.getAttribute("data-kinetic-raw");
    if (!raw) {
      raw = (el.textContent || "").trim().replace(/\s+/g, " ");
      el.setAttribute("data-kinetic-raw", raw);
    }
    if (!raw) return;

    el.innerHTML = "";
    var words = raw.split(" ");
    words.forEach(function (word, wIdx) {
      var wSpan = document.createElement("span");
      wSpan.className = "k-word";
      for (var c = 0; c < word.length; c++) {
        var lSpan = document.createElement("span");
        lSpan.className = "k-letter";
        lSpan.textContent = word.charAt(c);
        wSpan.appendChild(lSpan);
      }
      el.appendChild(wSpan);
      if (wIdx < words.length - 1) {
        el.appendChild(document.createTextNode(" "));
      }
    });
  }

  function triggerKineticDrop(titleEl) {
    if (prefersReducedMotion || !titleEl) return;
    if (activeDropAnims.get(titleEl)) return;

    var letters = Array.prototype.slice.call(titleEl.querySelectorAll(".k-letter"));
    if (!letters.length) return;

    var rect = titleEl.getBoundingClientRect();
    var floorY = Math.max(46, Math.min(96, rect.height * 0.95));
    var bodies = letters.map(function (span) {
      span.classList.remove("is-rewinding");
      span.classList.add("is-falling");
      return {
        el: span,
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 4.8,
        vy: -2.2 - Math.random() * 4.5,
        rot: 0,
        vrot: (Math.random() - 0.5) * 14,
        g: 0.62 + Math.random() * 0.22,
      };
    });

    SFX.boing();
    var startTs = performance.now();
    var rafId = null;

    function stepDrop(now) {
      var elapsed = now - startTs;
      if (elapsed >= 1300) {
        activeDropAnims.delete(titleEl);
        bodies.forEach(function (b) {
          b.el.classList.remove("is-falling");
          b.el.classList.add("is-rewinding");
          b.el.style.transform = "translate3d(0px, 0px, 0px) rotate(0deg)";
        });
        SFX.tick();
        setTimeout(function () {
          bodies.forEach(function (b) {
            b.el.classList.remove("is-rewinding");
            b.el.style.transform = "";
          });
        }, 560);
        return;
      }

      for (var i = 0; i < bodies.length; i++) {
        var b = bodies[i];
        b.vy += b.g;
        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vrot;
        if (b.y > floorY) {
          b.y = floorY;
          b.vy = -Math.abs(b.vy) * 0.52;
          b.vx *= 0.84;
          b.vrot *= 0.78;
        }
        b.el.style.transform =
          "translate3d(" + b.x.toFixed(1) + "px, " + b.y.toFixed(1) + "px, 0px) rotate(" + b.rot.toFixed(1) + "deg)";
      }
      rafId = window.requestAnimationFrame(stepDrop);
      activeDropAnims.set(titleEl, rafId);
    }

    rafId = window.requestAnimationFrame(stepDrop);
    activeDropAnims.set(titleEl, rafId);
  }

  function initKineticTitles() {
    document.querySelectorAll('.kinetic-drop-title[data-kinetic="true"]').forEach(function (el) {
      splitKineticTitle(el);
      if (el.getAttribute("data-kinetic-bound") === "1") return;
      el.setAttribute("data-kinetic-bound", "1");

      var pointerDown = false;
      var swipeStartX = 0;

      el.addEventListener("pointerover", function (e) {
        if (e.target && e.target.classList && e.target.classList.contains("k-letter")) {
          SFX.letterTick();
        }
      });

      el.addEventListener("pointerdown", function (e) {
        pointerDown = true;
        swipeStartX = e.clientX;
      });

      el.addEventListener("pointermove", function (e) {
        if (!pointerDown) return;
        if (Math.abs(e.clientX - swipeStartX) > 36) {
          pointerDown = false;
          triggerKineticDrop(el);
        }
      });

      window.addEventListener("pointerup", function () {
        pointerDown = false;
      });

      el.addEventListener("click", function () {
        triggerKineticDrop(el);
      });
    });
  }

  // RGB Cyber-Scramble Glitch on Fapesoft brand (Hero + Navbar)
  var SCRAMBLE_CHARS = "#@$%&*01∆Ω⚡X7";
  function runBrandScramble(el) {
    if (prefersReducedMotion || !el) return;
    var target = el.getAttribute("data-scramble") || "Fapesoft";
    if (el.getAttribute("data-scrambling") === "1") return;
    el.setAttribute("data-scrambling", "1");
    el.classList.add("glitch-active");
    var iteration = 0;
    var timer = setInterval(function () {
      var out = "";
      for (var i = 0; i < target.length; i++) {
        if (i < iteration) {
          out += target.charAt(i);
        } else {
          out += SCRAMBLE_CHARS.charAt(Math.floor(Math.random() * SCRAMBLE_CHARS.length));
        }
      }
      el.textContent = out;
      iteration += 0.45;
      if (iteration >= target.length) {
        clearInterval(timer);
        el.textContent = target;
        el.classList.remove("glitch-active");
        el.setAttribute("data-scrambling", "0");
      }
    }, 32);
  }

  document.querySelectorAll(".scramble-brand[data-scramble]").forEach(function (el) {
    el.addEventListener("pointerenter", function () {
      runBrandScramble(el);
      SFX.letterTick();
    });
  });

  // =========================================================================
  // 7. Multi-App Talking Mascot System (12 Real Apps, 36 Quips, Anti-Repeat 3)
  // =========================================================================
  var MASCOT_QUIPS = [
    {
      slug: "are_you_a_banana",
      name: "Are you a banana?",
      badge: "🍌 POTASSIUM LAB",
      color: "#c8ff00",
      lines: [
        "DNA scan complete: 96.4% Cavendish Banana. Please avoid blenders immediately.",
        "Warning: Pressing forbidden buttons is a textbook banana symptom.",
        "You clicked DO NOT PRESS. That is peak potassium-deprived behavior.",
      ],
    },
    {
      slug: "yes_or_no",
      name: "Yes or No: Party Dilemma Game",
      badge: "⚖️ DILEMMA ALERT",
      color: "#00f0ff",
      lines: [
        "89% of players said NO to pressing that button. You really chose chaos.",
        "New Dilemma: Keep clicking suspicious buttons OR download Yes or No right now?",
        "Your friends voted: you are officially the chaotic neutral one in the group.",
      ],
    },
    {
      slug: "drama_dose",
      name: "Drama Dose: Real Daily Quotes",
      badge: "🔥 TRUTH BOMB",
      color: "#ff2a85",
      lines: [
        "Daily Truth: You ignore red flags in real life just like you ignored that button.",
        "Plot twist: Even your browser tab just side-eyed that click.",
        "Real talk: Your curiosity has zero brakes and honestly we respect the drama.",
      ],
    },
    {
      slug: "fart_sounds",
      name: "Fart Sounds: Prank Soundboard",
      badge: "💨 PRANK DEPT",
      color: "#c8ff00",
      lines: [
        "Acoustic analysis: High chaotic prank potential detected. Soundboard unlocked.",
        "Over 6,500 people rated our farts 4+ stars. Your sense of humor is safe here.",
        "Pro tip: Blame the chair. Download the soundboard for plausible deniability.",
      ],
    },
    {
      slug: "aura_scan",
      name: "Aura Scan: AI Roast & Prank",
      badge: "🤖 AURA SCANNER",
      color: "#ff2a85",
      lines: [
        "SCAN COMPLETE: -10,000 Aura detected for obeying zero warning labels.",
        "AI Verdict: Main character confidence, NPC impulse control.",
        "Your Aura color is currently 'Pressed the Big Red Button Anyway'.",
      ],
    },
    {
      slug: "neverdone",
      name: "Never Done : Test Your Limits",
      badge: "😈 PARTY MODE",
      color: "#7c3aed",
      lines: [
        "Never have I ever pressed a button that literally screamed DO NOT PRESS...",
        "Bold click. Let's see how long you survive a round of Never Done with friends.",
        "Your secrets are not safe tonight. Bring snacks and questionable alibis.",
      ],
    },
    {
      slug: "100iq",
      name: "100IQ - Daily Word Quiz",
      badge: "🧠 DAILY WORD IQ",
      color: "#00f0ff",
      lines: [
        "Word of the day: IMPULSIVE (adj.) — pressing a glowing warning button twice.",
        "Can you beat today's 100IQ puzzle, or did all your neurons go into clicking?",
        "Your vocabulary is huge, yet somehow you still missed the word 'NOT'.",
      ],
    },
    {
      slug: "brainliant",
      name: "Brainliant",
      badge: "⚡ IQ BENCHMARK",
      color: "#ffb800",
      lines: [
        "IQ Benchmark Update: Curiosity +500%, Self-Control -14%.",
        "Left brain said 'don't touch it'. Right brain said 'CLICK FASTER'.",
        "Think you're smarter than the world average? Prove it on Brainliant!",
      ],
    },
    {
      slug: "cash_quiz",
      name: "Cash Quiz: Fun Money Challenge",
      badge: "💸 CASH TRIVIA",
      color: "#c8ff00",
      lines: [
        "If every impulsive click paid $1, you'd already own a yacht.",
        "Trivia check: What's worth more than pressing random buttons? Winning Cash Quiz!",
        "High roller detected. Step into the Fun Money Challenge!",
      ],
    },
    {
      slug: "animal_sound",
      name: "Guess the Animal Sounds",
      badge: "🦁 WILD AUDIO",
      color: "#ffb800",
      lines: [
        "Rare species spotted: Homo Sapiens Clickicus — cannot resist shiny buttons.",
        "Sounds like wild energy in here! Bet you can't guess all our animal sounds.",
        "Roar! Even the lions knew better than to press that button.",
      ],
    },
    {
      slug: "love_test_calculator",
      name: "100% Love test calculator",
      badge: "💘 LOVE METER",
      color: "#ff2a85",
      lines: [
        "Compatibility Scan: You + Giant Warning Buttons = 100% True Love!",
        "Sparks are flying! Check your real crush percentage on Love Test Calculator.",
        "Cupid reports you have a toxic relationship with 'DO NOT PRESS' signs.",
      ],
    },
    {
      slug: "endless_air_horn",
      name: "Endless air horn",
      badge: "📢 MAXIMUM VOLUME",
      color: "#00f0ff",
      lines: [
        "BWA-BWA-BWAAAA! Your neighbors are about to learn what Endless Air Horn is.",
        "Need to wake up the entire stadium? One tap is never enough.",
        "Volume level: Officially banned in libraries since 2026.",
      ],
    },
  ];

  var roastToast = document.getElementById("roastToast");
  var roastIcon = document.getElementById("roastIcon");
  var roastBadge = document.getElementById("roastBadge");
  var roastAppName = document.getElementById("roastAppName");
  var roastMsg = document.getElementById("roastMsg");
  var roastLink = document.getElementById("roastLink");
  var roastClose = document.getElementById("roastClose");
  var recentMascotSlugs = [];
  var typewriterTimer = null;

  function showTalkingMascot() {
    if (!roastToast || !roastMsg) return;
    var pool = MASCOT_QUIPS.filter(function (m) {
      return recentMascotSlugs.indexOf(m.slug) === -1;
    });
    if (pool.length === 0) pool = MASCOT_QUIPS;
    var picked = pool[Math.floor(Math.random() * pool.length)];
    recentMascotSlugs.push(picked.slug);
    if (recentMascotSlugs.length > 3) recentMascotSlugs.shift();

    var line = picked.lines[Math.floor(Math.random() * picked.lines.length)];
    roastToast.style.setProperty("--toast-accent", picked.color);
    if (roastIcon) roastIcon.src = "/assets/apps/" + picked.slug + "/icon_sm.webp";
    if (roastBadge) roastBadge.textContent = picked.badge;
    if (roastAppName) roastAppName.textContent = picked.name;
    if (roastLink) {
      roastLink.href = "/app/" + picked.slug + "/";
      roastLink.textContent = "Open " + picked.name + " →";
    }

    roastToast.classList.add("open");
    clearInterval(typewriterTimer);
    if (prefersReducedMotion) {
      roastMsg.textContent = line;
    } else {
      roastMsg.textContent = "";
      var idx = 0;
      typewriterTimer = setInterval(function () {
        idx += 2;
        roastMsg.textContent = line.slice(0, idx);
        if (idx >= line.length) clearInterval(typewriterTimer);
      }, 18);
    }
  }

  if (roastClose && roastToast) {
    roastClose.addEventListener("click", function () {
      clearInterval(typewriterTimer);
      roastToast.classList.remove("open");
    });
  }

  // =========================================================================
  // 8. Chaos Button (⚠️ DO NOT PRESS) + Combo Meter + 8 Rotating/Boss Gags!
  // =========================================================================
  var chaosBtn = document.getElementById("chaosBtn");
  var chaosCountEl = document.getElementById("chaosCount");
  var comboMeter = document.getElementById("comboMeter");
  var exitOverdriveBtn = document.getElementById("exitOverdriveBtn");
  var restoreGravityBtn = document.getElementById("restoreGravityBtn");
  var hackOverlay = document.getElementById("hackOverlay");
  var heroGlitch = document.getElementById("heroGlitch");

  var chaosClicks = 0;
  var comboStreak = 0;
  var comboResetTimer = null;
  var gravityTimer = null;
  var blackholeTimer = null;
  var discoTimer = null;
  var discoLaserInterval = null;
  var hackTimer = null;

  function updateComboMeter() {
    comboStreak += 1;
    clearTimeout(comboResetTimer);
    comboResetTimer = setTimeout(function () {
      comboStreak = 0;
      if (comboMeter) comboMeter.className = "combo-meter notranslate";
    }, 3400);

    if (!comboMeter || comboStreak < 2) return;
    comboMeter.className = "combo-meter active notranslate";
    if (comboStreak >= 20) {
      comboMeter.textContent = "COMBO x" + comboStreak + " REALITY BROKEN!";
      comboMeter.classList.add("tier-broken");
    } else if (comboStreak >= 10) {
      comboMeter.textContent = "COMBO x" + comboStreak + " ULTRA CHAOS";
      comboMeter.classList.add("tier-ultra");
    } else if (comboStreak >= 5) {
      comboMeter.textContent = "COMBO x" + comboStreak + " UNHINGED";
      comboMeter.classList.add("tier-unhinged");
    } else {
      comboMeter.textContent = "COMBO x" + comboStreak;
    }
  }

  function setOverdrive(enabled) {
    document.body.classList.toggle("overdrive-mode", enabled);
    if (exitOverdriveBtn) exitOverdriveBtn.classList.toggle("visible", enabled);
  }

  function setZeroGravity(enabled) {
    document.body.classList.toggle("zero-gravity", enabled);
    if (restoreGravityBtn) restoreGravityBtn.classList.toggle("visible", enabled);
    clearTimeout(gravityTimer);
    if (enabled) {
      gravityTimer = setTimeout(function () {
        setZeroGravity(false);
        SFX.boing();
      }, 3600);
    }
  }

  function triggerBlackHole() {
    clearTimeout(blackholeTimer);
    document.body.classList.add("blackhole-active");
    SFX.blackhole();
    blackholeTimer = setTimeout(function () {
      document.body.classList.remove("blackhole-active");
      SFX.boing();
      spawnPhysicsFountain(fxW * 0.5, fxH * 0.5);
    }, 2200);
  }

  function triggerCyberDisco() {
    clearTimeout(discoTimer);
    clearInterval(discoLaserInterval);
    document.body.classList.add("disco-rave");
    SFX.discoBeat();
    spawnDiscoLasers();
    discoLaserInterval = setInterval(spawnDiscoLasers, 420);
    discoTimer = setTimeout(function () {
      document.body.classList.remove("disco-rave");
      clearInterval(discoLaserInterval);
    }, 3500);
  }

  function triggerGlitchHack() {
    if (!hackOverlay) return;
    clearTimeout(hackTimer);
    hackOverlay.classList.add("open");
    SFX.glitch();
    hackTimer = setTimeout(function () {
      hackOverlay.classList.remove("open");
      SFX.coin();
    }, 2500);
  }

  if (exitOverdriveBtn) {
    exitOverdriveBtn.addEventListener("click", function () { setOverdrive(false); SFX.boing(); });
  }
  if (restoreGravityBtn) {
    restoreGravityBtn.addEventListener("click", function () { setZeroGravity(false); SFX.boing(); });
  }

  document.addEventListener("click", function (e) {
    if (document.body.classList.contains("overdrive-mode")) {
      spawnLaserSparks(e.clientX, e.clientY);
      SFX.laser();
    }
  });

  if (chaosBtn) {
    chaosBtn.addEventListener("click", function () {
      chaosClicks += 1;
      if (chaosCountEl) chaosCountEl.textContent = String(chaosClicks);
      updateComboMeter();

      var gagIdx = chaosClicks <= 8 ? chaosClicks - 1 : Math.floor(Math.random() * 8);
      var rect = chaosBtn.getBoundingClientRect();
      var ox = rect.left + rect.width * 0.5;
      var oy = rect.top + rect.height * 0.3;

      if (gagIdx === 0) {
        SFX.boing();
        spawnPhysicsFountain(ox, oy);
        showTalkingMascot();
      } else if (gagIdx === 1) {
        SFX.prankBass();
        document.body.classList.remove("seismic-shake");
        void document.body.offsetWidth;
        document.body.classList.add("seismic-shake");
        if (heroGlitch) runBrandScramble(heroGlitch);
        showTalkingMascot();
        setTimeout(function () {
          document.body.classList.remove("seismic-shake");
        }, 480);
      } else if (gagIdx === 2) {
        SFX.glitch();
        showTalkingMascot();
      } else if (gagIdx === 3) {
        triggerBlackHole();
        showTalkingMascot();
      } else if (gagIdx === 4) {
        triggerCyberDisco();
        showTalkingMascot();
      } else if (gagIdx === 5) {
        triggerGlitchHack();
      } else if (gagIdx === 6) {
        var nextState = !document.body.classList.contains("overdrive-mode");
        setOverdrive(nextState);
        SFX.laser();
        spawnConfettiBurst(ox, oy, 36);
        showTalkingMascot();
      } else {
        SFX.boing();
        setZeroGravity(true);
        showTalkingMascot();
      }
    });
  }

  // =========================================================================
  // 9. Arcade Slot Machine (🎰 FEELING LUCKY? SPIN AN APP)
  // =========================================================================
  var slotOpenBtn = document.getElementById("slotOpenBtn");
  var slotModal = document.getElementById("slotModal");
  var slotClose = document.getElementById("slotClose");
  var slotSpinBtn = document.getElementById("slotSpinBtn");
  var slotIcon = document.getElementById("slotIcon");
  var slotCat = document.getElementById("slotCat");
  var slotTitle = document.getElementById("slotTitle");
  var slotResultActions = document.getElementById("slotResultActions");
  var isSpinning = false;

  function renderSlotApp(app) {
    if (!app) return;
    if (slotIcon) slotIcon.src = app.icon;
    if (slotCat) slotCat.textContent = app.cat;
    if (slotTitle) slotTitle.textContent = app.title;
  }

  function runSlotSpin() {
    if (isSpinning || APPS_DATA.length === 0) return;
    isSpinning = true;
    if (slotSpinBtn) {
      slotSpinBtn.disabled = true;
      slotSpinBtn.textContent = "SPINNING...";
    }
    if (slotResultActions) slotResultActions.innerHTML = "";

    var totalTicks = 22;
    var step = 0;
    var winner = APPS_DATA[Math.floor(Math.random() * APPS_DATA.length)];

    function nextTick() {
      step += 1;
      if (step < totalTicks) {
        renderSlotApp(APPS_DATA[Math.floor(Math.random() * APPS_DATA.length)]);
        SFX.tick();
        setTimeout(nextTick, 45 + Math.pow(step / totalTicks, 2.4) * 240);
      } else {
        renderSlotApp(winner);
        SFX.win();
        spawnConfettiBurst(fxW * 0.5, fxH * 0.45, 48);
        isSpinning = false;
        if (slotSpinBtn) {
          slotSpinBtn.disabled = false;
          slotSpinBtn.textContent = "🎰 SPIN AGAIN!";
        }
        if (slotResultActions) {
          var html =
            '<a href="/app/' + encodeURIComponent(winner.slug) + '/" class="btn btn-primary btn-sm">Open App Page →</a>';
          if (winner.play) {
            html += '<a href="' + winner.play + '" target="_blank" rel="noopener noreferrer" class="btn btn-store btn-store-play btn-sm">Google Play</a>';
          }
          if (winner.ios) {
            html += '<a href="' + winner.ios + '" target="_blank" rel="noopener noreferrer" class="btn btn-store btn-store-ios btn-sm">App Store</a>';
          }
          slotResultActions.innerHTML = html;
        }
      }
    }
    nextTick();
  }

  if (slotOpenBtn && slotModal) {
    slotOpenBtn.addEventListener("click", function () {
      slotModal.classList.add("open");
      document.body.style.overflow = "hidden";
      SFX.coin();
      runSlotSpin();
    });
  }
  function closeSlotModal() {
    if (!slotModal) return;
    slotModal.classList.remove("open");
    document.body.style.overflow = "";
  }
  if (slotClose) slotClose.addEventListener("click", closeSlotModal);
  if (slotModal) {
    slotModal.addEventListener("click", function (e) { if (e.target === slotModal) closeSlotModal(); });
  }
  if (slotSpinBtn) slotSpinBtn.addEventListener("click", runSlotSpin);

  // =========================================================================
  // 10. Secret Easter Egg (5 rapid logo clicks OR typing "banana")
  // =========================================================================
  var achievementToast = document.getElementById("achievementToast");
  var achTimer = null;

  function unlockBananaOverlord() {
    SFX.achievement();
    spawnGoldenBananaRain();
    if (achievementToast) {
      achievementToast.classList.add("open");
      clearTimeout(achTimer);
      achTimer = setTimeout(function () { achievementToast.classList.remove("open"); }, 5200);
    }
  }

  var brandLogo = document.getElementById("brandLogo");
  var logoClicks = 0;
  var logoResetTimer = null;
  if (brandLogo) {
    brandLogo.addEventListener("click", function (e) {
      logoClicks += 1;
      clearTimeout(logoResetTimer);
      logoResetTimer = setTimeout(function () { logoClicks = 0; }, 2200);
      if (logoClicks >= 2 && window.location.pathname === "/") e.preventDefault();
      if (logoClicks >= 5) {
        e.preventDefault();
        logoClicks = 0;
        unlockBananaOverlord();
      } else if (logoClicks >= 2) {
        SFX.tick();
      }
    });
  }

  var keyBuffer = "";
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && slotModal && slotModal.classList.contains("open")) closeSlotModal();
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key && e.key.length === 1) {
      keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-8);
      if (keyBuffer.indexOf("banana") !== -1) {
        keyBuffer = "";
        unlockBananaOverlord();
      }
    }
  });

  // =========================================================================
  // 11. Dual-Level Multilingual Engine (Instant UI Dict + Headless Google Translate)
  // =========================================================================
  var UI_DICT = {
    en: {
      nav_home: "Home", nav_apps: "Apps", nav_contact: "Contact", nav_privacy: "Privacy",
      hero_badge: "Indie Arcade & Chaos Studio", hero_title_pre: "Playful Games & Chaotic Apps Crafted by",
      hero_lead: "Founded by Francesco Pelanda in Italy — crafting viral party games, mind-bending puzzles, savage AI roasts, hilarious soundboards, and zero-boring utilities for Android & iOS.",
      hero_explore: "Try Live Previews", stat_apps: "Live Apps & Games", stat_eco: "Major Ecosystems (Android & iOS)",
      stat_free_val: "Free", stat_free: "Instant Play Experiences", spot_badge: "Featured Spotlight",
      spot_title: "Flagship Picks — Playable Right Here", spot_sub: "Test custom interactive previews or browse full HD screenshots inside every flagship card.",
      btn_open_app: "Open App Page", btn_view_details: "View Details", cat_title: "Complete App & Game Catalog",
      cat_sub: "Automatically synced with our official Google Play developer profiles and Apple App Store catalog.",
      cat_full_btn: "Open Full Catalog →", filter_all: "All", filter_games: "Games", filter_ent: "Entertainment & Utilities",
      search_placeholder: "Search apps instantly...", empty_state: "No apps match your current filter or search. Try selecting All or clearing your search query.",
      about_badge: "About Fapesoft", about_title: "Built for fun, speed, and everyday usefulness", about_btn_contact: "Get in Touch",
      about_btn_privacy: "Privacy & Safety", detail_screenshots: "Screenshots", detail_hint: "Drag to scroll · Click any screenshot to zoom",
      detail_about: "About this app", detail_info: "App Details", detail_more: "More from Fapesoft",
      detail_more_sub: "Explore similar games and apps from our studio catalog.", btn_play: "Get it on Google Play",
      btn_ios: "Download on App Store", footer_explore: "Explore", footer_legal: "Legal & Policies", footer_privacy_req: "Privacy Requests", shots_unit: "shots",
    },
    it: {
      nav_home: "Home", nav_apps: "App", nav_contact: "Contatti", nav_privacy: "Privacy",
      hero_badge: "Studio Indie Arcade & Chaos", hero_title_pre: "Giochi Folli e App Geniali Creati da",
      hero_lead: "Fondato da Francesco Pelanda in Italia — creiamo party game virali, puzzle stimolanti, roast spietati con AI, soundboard esilaranti e utility zero-noia per Android e iOS.",
      hero_explore: "Prova le Demo Live", stat_apps: "App e Giochi Attivi", stat_eco: "Ecosistemi Principali (Android e iOS)",
      stat_free_val: "Gratis", stat_free: "Esperienze Immediate da Giocare", spot_badge: "In Evidenza",
      spot_title: "Le App di Punta — Giocabili Subito Qui", spot_sub: "Prova le mini-preview interattive su misura o sfoglia tutti gli screenshot HD direttamente in ogni scheda.",
      btn_open_app: "Apri Scheda App", btn_view_details: "Scopri di più", cat_title: "Catalogo Completo App e Giochi",
      cat_sub: "Sincronizzato automaticamente con i nostri profili ufficiali Google Play e Apple App Store.",
      cat_full_btn: "Apri Catalogo Completo →", filter_all: "Tutte", filter_games: "Giochi", filter_ent: "Intrattenimento & Utility",
      search_placeholder: "Cerca subito un'app...", empty_state: "Nessuna app corrisponde ai filtri attuali. Prova a selezionare Tutte o a svuotare la ricerca.",
      about_badge: "Chi è Fapesoft", about_title: "Create per divertimento, velocità e utilità quotidiana", about_btn_contact: "Contattaci",
      about_btn_privacy: "Privacy & Sicurezza", detail_screenshots: "Screenshot", detail_hint: "Trascina per scorrere · Clicca per ingrandire",
      detail_about: "Informazioni sull'app", detail_info: "Dettagli App", detail_more: "Altre app di Fapesoft",
      detail_more_sub: "Scopri altri giochi e app simili del nostro studio.", btn_play: "Scarica su Google Play",
      btn_ios: "Scarica su App Store", footer_explore: "Esplora", footer_legal: "Note Legali e Policy", footer_privacy_req: "Richieste Privacy", shots_unit: "foto",
    },
    es: {
      nav_home: "Inicio", nav_apps: "Apps", nav_contact: "Contacto", nav_privacy: "Privacidad",
      hero_badge: "Estudio Indie Arcade & Caos", hero_title_pre: "Juegos Divertidos y Apps Locas de",
      hero_lead: "Fundado por Francesco Pelanda en Italia — creamos juegos de fiesta virales, rompecabezas, roasts con IA, tablas de sonidos y utilidades rápidas para Android e iOS.",
      hero_explore: "Probar Demos", stat_apps: "Apps y Juegos Activos", stat_eco: "Ecosistemas Principales (Android e iOS)",
      stat_free_val: "Gratis", stat_free: "Experiencias Listas para Jugar", spot_badge: "Destacados",
      spot_title: "Apps Estrella — Jugables Aquí Mismo", spot_sub: "Prueba demos interactivas a medida o explora todas las capturas HD dentro de cada tarjeta.",
      btn_open_app: "Ver Página", btn_view_details: "Ver Detalles", cat_title: "Catálogo Completo de Apps y Juegos",
      cat_sub: "Sincronizado automáticamente con nuestros perfiles oficiales de Google Play y Apple App Store.",
      cat_full_btn: "Ver Catálogo Completo →", filter_all: "Todas", filter_games: "Juegos", filter_ent: "Entretenimiento y Utilidades",
      search_placeholder: "Buscar apps al instante...", empty_state: "Ninguna app coincide con tu filtro o búsqueda.",
      about_badge: "Sobre Fapesoft", about_title: "Hechas para diversión, velocidad y uso diario", about_btn_contact: "Contáctanos",
      about_btn_privacy: "Privacidad y Seguridad", detail_screenshots: "Capturas de pantalla", detail_hint: "Arrastra para desplazar · Haz clic para ampliar",
      detail_about: "Acerca de esta app", detail_info: "Detalles de la App", detail_more: "Más de Fapesoft",
      detail_more_sub: "Explora juegos y apps similares de nuestro estudio.", btn_play: "Disponible en Google Play",
      btn_ios: "Descargar en App Store", footer_explore: "Explorar", footer_legal: "Legal y Políticas", footer_privacy_req: "Solicitudes de Privacidad", shots_unit: "capturas",
    },
    fr: {
      nav_home: "Accueil", nav_apps: "Apps", nav_contact: "Contact", nav_privacy: "Confidentialité",
      hero_badge: "Studio Indé Arcade & Chaos", hero_title_pre: "Jeux Déjantés et Apps Utiles Créés par",
      hero_lead: "Fondé par Francesco Pelanda en Italie — des jeux de soirée viraux, casse-têtes, roasts IA, boîtes à sons et utilitaires rapides pour Android et iOS.",
      hero_explore: "Essayer les Démos", stat_apps: "Apps & Jeux Actifs", stat_eco: "Écosystèmes Majeurs (Android & iOS)",
      stat_free_val: "Gratuit", stat_free: "Expériences Instantanées", spot_badge: "À la Une",
      spot_title: "Sélection Phare — Jouable Ici", spot_sub: "Testez nos démos interactives sur mesure ou parcourez toutes les captures HD dans chaque carte.",
      btn_open_app: "Voir la Fiche", btn_view_details: "Voir Détails", cat_title: "Catalogue Complet d'Apps & Jeux",
      cat_sub: "Synchronisé automatiquement avec nos profils officiels Google Play et Apple App Store.",
      cat_full_btn: "Voir Tout le Catalogue →", filter_all: "Toutes", filter_games: "Jeux", filter_ent: "Divertissement & Utilitaires",
      search_placeholder: "Rechercher une app...", empty_state: "Aucune app ne correspond à votre filtre.",
      about_badge: "À propos de Fapesoft", about_title: "Conçues pour le plaisir, la vitesse et le quotidien", about_btn_contact: "Nous Contacter",
      about_btn_privacy: "Confidentialité & Sécurité", detail_screenshots: "Captures d'écran", detail_hint: "Glissez pour défiler · Cliquez pour zoomer",
      detail_about: "À propos de cette app", detail_info: "Informations", detail_more: "Plus par Fapesoft",
      detail_more_sub: "Découvrez d'autres jeux et apps de notre studio.", btn_play: "Disponible sur Google Play",
      btn_ios: "Télécharger sur l'App Store", footer_explore: "Explorer", footer_legal: "Mentions Légales", footer_privacy_req: "Demandes de Données", shots_unit: "captures",
    },
    de: {
      nav_home: "Start", nav_apps: "Apps", nav_contact: "Kontakt", nav_privacy: "Datenschutz",
      hero_badge: "Indie Arcade & Chaos Studio", hero_title_pre: "Wilde Spiele & Smarte Apps von",
      hero_lead: "Gegründet von Francesco Pelanda in Italien — wir entwickeln virale Partyspiele, Denksport-Rätsel, freche KI-Roasts, Soundboards und schnelle Alltags-Tools für Android & iOS.",
      hero_explore: "Live-Demos Testen", stat_apps: "Aktive Apps & Spiele", stat_eco: "Große Plattformen (Android & iOS)",
      stat_free_val: "Gratis", stat_free: "Sofort Spielbare Erlebnisse", spot_badge: "Highlights",
      spot_title: "Top-Empfehlungen — Direkt Spielbar", spot_sub: "Teste interaktive Mini-Demos oder sieh dir alle HD-Screenshots direkt in jeder Karte an.",
      btn_open_app: "App-Seite Öffnen", btn_view_details: "Details Ansehen", cat_title: "Kompletter App- & Spiele-Katalog",
      cat_sub: "Automatisch synchronisiert mit unseren offiziellen Google Play- und Apple App Store-Profilen.",
      cat_full_btn: "Zum Gesamtkatalog →", filter_all: "Alle", filter_games: "Spiele", filter_ent: "Unterhaltung & Tools",
      search_placeholder: "Apps sofort suchen...", empty_state: "Keine Apps passen zum aktuellen Filter.",
      about_badge: "Über Fapesoft", about_title: "Entwickelt für Spaß, Tempo und Alltagstauglichkeit", about_btn_contact: "Kontakt Aufnehmen",
      about_btn_privacy: "Datenschutz & Sicherheit", detail_screenshots: "Screenshots", detail_hint: "Ziehen zum Scrollen · Klicken zum Vergrößern",
      detail_about: "Über diese App", detail_info: "App-Details", detail_more: "Mehr von Fapesoft",
      detail_more_sub: "Entdecke ähnliche Spiele und Apps aus unserem Studio.", btn_play: "Bei Google Play laden",
      btn_ios: "Im App Store laden", footer_explore: "Entdecken", footer_legal: "Rechtliches & Richtlinien", footer_privacy_req: "Datenschutz-Anfragen", shots_unit: "Bilder",
    },
    pt: {
      nav_home: "Início", nav_apps: "Apps", nav_contact: "Contato", nav_privacy: "Privacidade",
      hero_badge: "Estúdio Indie Arcade & Caos", hero_title_pre: "Jogos Insanos e Apps Inteligentes da",
      hero_lead: "Fundado por Francesco Pelanda na Itália — criando jogos de festa virais, quebra-cabeças, roasts com IA, soundboards e utilitários rápidos para Android e iOS.",
      hero_explore: "Testar Demos", stat_apps: "Apps e Jogos Ativos", stat_eco: "Ecossistemas Principais (Android e iOS)",
      stat_free_val: "Grátis", stat_free: "Experiências Prontas para Jogar", spot_badge: "Em Destaque",
      spot_title: "Destaques — Jogáveis Agora Mesmo", spot_sub: "Teste prévias interativas sob medida ou veja todas as capturas HD em cada card.",
      btn_open_app: "Abrir Página", btn_view_details: "Ver Detalhes", cat_title: "Catálogo Completo de Apps e Jogos",
      cat_sub: "Sincronizado automaticamente com nossos perfis oficiais do Google Play e Apple App Store.",
      cat_full_btn: "Abrir Catálogo Completo →", filter_all: "Todos", filter_games: "Jogos", filter_ent: "Entretenimento e Utilitários",
      search_placeholder: "Pesquisar apps...", empty_state: "Nenhum app corresponde ao filtro atual.",
      about_badge: "Sobre a Fapesoft", about_title: "Feitos para diversão, velocidade e uso diário", about_btn_contact: "Fale Conosco",
      about_btn_privacy: "Privacidade e Segurança", detail_screenshots: "Capturas de Tela", detail_hint: "Arraste para rolar · Clique para ampliar",
      detail_about: "Sobre este app", detail_info: "Detalhes do App", detail_more: "Mais da Fapesoft",
      detail_more_sub: "Explore outros jogos e apps semelhantes do nosso estúdio.", btn_play: "Disponível no Google Play",
      btn_ios: "Baixar na App Store", footer_explore: "Explorar", footer_legal: "Legal e Políticas", footer_privacy_req: "Pedidos de Privacidade", shots_unit: "telas",
    },
  };

  var SUPPORTED_LANGS = ["en", "it", "es", "fr", "de", "pt", "ja", "ko"];
  var langSelect = document.getElementById("langSelect");
  var gtLoaded = false;

  function setGoogTransCookie(lang) {
    var domain = window.location.hostname;
    var val = lang === "en" ? "" : "/en/" + lang;
    var exp = lang === "en" ? "; expires=Thu, 01 Jan 1970 00:00:00 GMT" : "";
    document.cookie = "googtrans=" + val + "; path=/" + exp;
    if (domain && domain !== "localhost" && domain.indexOf(".") !== -1) {
      document.cookie = "googtrans=" + val + "; path=/; domain=." + domain + exp;
    }
  }

  function applyInstantUiDict(lang) {
    var dict = UI_DICT[lang] || UI_DICT.en;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
        if (el.getAttribute("data-kinetic") === "true") {
          el.setAttribute("data-kinetic-raw", dict[key]);
        }
      }
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) el.setAttribute("placeholder", dict[key]);
    });
    document.querySelectorAll("[data-shots-count]").forEach(function (el) {
      el.textContent = el.getAttribute("data-shots-count") + " " + (dict.shots_unit || "shots");
    });
    initKineticTitles();
  }

  function triggerGoogleTranslate(lang) {
    setGoogTransCookie(lang);
    if (lang === "en") return;
    var applyCombo = function () {
      var attempts = 0;
      var timer = setInterval(function () {
        var combo = document.querySelector(".goog-te-combo");
        attempts += 1;
        if (combo) {
          clearInterval(timer);
          if (combo.value !== lang) {
            combo.value = lang;
            combo.dispatchEvent(new Event("change"));
          }
        } else if (attempts > 30) {
          clearInterval(timer);
        }
      }, 200);
    };

    if (!gtLoaded) {
      gtLoaded = true;
      window.googleTranslateElementInit = function () {
        if (window.google && window.google.translate) {
          new window.google.translate.TranslateElement(
            { pageLanguage: "en", includedLanguages: "en,it,es,fr,de,pt,ja,ko", autoDisplay: false },
            "google_translate_element"
          );
          applyCombo();
        }
      };
      var script = document.createElement("script");
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    } else {
      applyCombo();
    }
  }

  function detectInitialLang() {
    var saved = null;
    try { saved = window.localStorage.getItem("fapesoft_lang"); } catch (e) {}
    if (saved && SUPPORTED_LANGS.indexOf(saved) !== -1) return saved;
    var browserLang = (navigator.language || navigator.userLanguage || "en").slice(0, 2).toLowerCase();
    return SUPPORTED_LANGS.indexOf(browserLang) !== -1 ? browserLang : "en";
  }

  var initialLang = detectInitialLang();
  if (langSelect) {
    langSelect.value = initialLang;
    if (initialLang !== "en") {
      applyInstantUiDict(initialLang);
      triggerGoogleTranslate(initialLang);
    } else {
      initKineticTitles();
    }
    langSelect.addEventListener("change", function () {
      var chosen = langSelect.value;
      try { window.localStorage.setItem("fapesoft_lang", chosen); } catch (e) {}
      applyInstantUiDict(chosen);
      if (chosen === "en") {
        setGoogTransCookie("en");
        if (gtLoaded) window.location.reload();
      } else {
        triggerGoogleTranslate(chosen);
      }
    });
  } else {
    initKineticTitles();
  }

  // =========================================================================
  // 12. Mobile Nav, GPU Scroll Progress Bar, Back-to-Top & Hero Counters
  // =========================================================================
  var navToggle = document.getElementById("navToggle");
  var navMenu = document.getElementById("navMenu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      var isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  var header = document.getElementById("siteHeader");
  var progressBar = document.getElementById("scrollProgress");
  var backToTop = document.getElementById("backToTop");
  var scrollRaf = null;

  function updateScrollUI() {
    scrollRaf = null;
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    if (header) header.classList.toggle("scrolled", y > 24);
    if (progressBar) {
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    if (backToTop) backToTop.classList.toggle("visible", y > 420);
  }

  window.addEventListener(
    "scroll",
    function () { if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateScrollUI); },
    { passive: true }
  );
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  document.querySelectorAll("[data-count-to]").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count-to") || "0", 10);
    if (prefersReducedMotion || isNaN(target)) { el.textContent = String(target); return; }
    var duration = 700;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      el.textContent = String(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  });

  // =========================================================================
  // 13. Zero-Lag Holographic Foil 3D Tilt (Excludes Interactive Previews/Tabs)
  // =========================================================================
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".app-card, .spotlight-card").forEach(function (card) {
      var cachedRect = null;
      var tiltRaf = null;
      var lastX = 0;
      var lastY = 0;

      card.addEventListener("pointerenter", function () {
        if (document.body.classList.contains("zero-gravity") || document.body.classList.contains("blackhole-active")) return;
        cachedRect = card.getBoundingClientRect();
        card.classList.add("is-tilting");
      });

      card.addEventListener(
        "pointermove",
        function (e) {
          if (!cachedRect || document.body.classList.contains("zero-gravity") || document.body.classList.contains("blackhole-active")) return;
          if (
            e.target &&
            e.target.closest &&
            e.target.closest(".live-preview, .spotlight-tabs, .spotlight-carousel-wrap")
          ) {
            card.style.setProperty("--rx", "0deg");
            card.style.setProperty("--ry", "0deg");
            return;
          }
          lastX = e.clientX;
          lastY = e.clientY;
          if (!tiltRaf) {
            tiltRaf = window.requestAnimationFrame(function () {
              tiltRaf = null;
              if (!cachedRect) return;
              var nx = (lastX - cachedRect.left) / cachedRect.width - 0.5;
              var ny = (lastY - cachedRect.top) / cachedRect.height - 0.5;
              card.style.setProperty("--rx", (ny * -7).toFixed(2) + "deg");
              card.style.setProperty("--ry", (nx * 7).toFixed(2) + "deg");
              card.style.setProperty("--hx", (nx * 36).toFixed(1) + "%");
              card.style.setProperty("--hy", (ny * 36).toFixed(1) + "%");
            });
          }
        },
        { passive: true }
      );

      card.addEventListener("pointerleave", function () {
        cachedRect = null;
        if (tiltRaf) { window.cancelAnimationFrame(tiltRaf); tiltRaf = null; }
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  // =========================================================================
  // 14. Filters, Search, Drag-to-Scroll Carousels, HD Lightbox & Netlify Forms
  // =========================================================================
  var filterButtons = document.querySelectorAll("[data-filter]");
  var appCards = document.querySelectorAll(".app-card[data-platforms]");
  var searchInput = document.getElementById("appSearch");
  var resultsCount = document.getElementById("resultsCount");
  var emptyState = document.getElementById("emptyState");

  if (appCards.length > 0) {
    var activeFilter = "all";
    var applyFilters = function (animate) {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var visible = 0;
      appCards.forEach(function (card) {
        var platforms = (card.getAttribute("data-platforms") || "").split(",");
        var group = card.getAttribute("data-group") || "";
        var searchHaystack = (card.getAttribute("data-search") || "").toLowerCase();
        var matchesFilter =
          activeFilter === "all" ||
          (activeFilter === "android" && platforms.indexOf("android") !== -1) ||
          (activeFilter === "ios" && platforms.indexOf("ios") !== -1) ||
          (activeFilter === "games" && group === "games") ||
          (activeFilter === "entertainment_utilities" && group === "entertainment_utilities");
        var matchesSearch = !query || searchHaystack.indexOf(query) !== -1;

        if (matchesFilter && matchesSearch) {
          var wasHidden = card.classList.contains("hidden");
          card.classList.remove("hidden");
          if (animate && wasHidden && !prefersReducedMotion) {
            card.classList.remove("filter-enter");
            void card.offsetWidth;
            card.classList.add("filter-enter");
          }
          visible += 1;
        } else {
          card.classList.add("hidden");
          card.classList.remove("filter-enter");
        }
      });
      if (resultsCount) resultsCount.textContent = visible + (visible === 1 ? " app" : " apps");
      if (emptyState) emptyState.classList.toggle("visible", visible === 0);
    };

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeFilter = btn.getAttribute("data-filter") || "all";
        filterButtons.forEach(function (b) {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        SFX.tick();
        applyFilters(true);
      });
    });
    if (searchInput) searchInput.addEventListener("input", function () { applyFilters(true); });
    applyFilters(false);
  }

  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxClose = document.getElementById("lightboxClose");
  var lightboxPrev = document.getElementById("lightboxPrev");
  var lightboxNext = document.getElementById("lightboxNext");
  var lightboxTitle = document.getElementById("lightboxTitle");
  var lightboxCounter = document.getElementById("lightboxCounter");
  var activeGallery = [];
  var activeTitle = "";
  var activeIdx = 0;

  function renderLightboxSlide(index) {
    if (!activeGallery.length || !lightboxImg) return;
    activeIdx = (index + activeGallery.length) % activeGallery.length;
    lightboxImg.src = activeGallery[activeIdx].src;
    lightboxImg.alt = activeGallery[activeIdx].alt;
    if (lightboxTitle) lightboxTitle.textContent = activeTitle;
    if (lightboxCounter) lightboxCounter.textContent = (activeIdx + 1) + " / " + activeGallery.length;
  }

  function openLightbox(items, startIndex, title) {
    if (!lightbox || !items.length) return;
    activeGallery = items;
    activeTitle = title || "";
    renderLightboxSlide(startIndex);
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    SFX.tick();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    if (lightboxImg) lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  if (lightbox) {
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener("click", function (e) { e.stopPropagation(); renderLightboxSlide(activeIdx - 1); });
    if (lightboxNext) lightboxNext.addEventListener("click", function (e) { e.stopPropagation(); renderLightboxSlide(activeIdx + 1); });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") renderLightboxSlide(activeIdx - 1);
      else if (e.key === "ArrowRight") renderLightboxSlide(activeIdx + 1);
    });
  }

  function wireDragCarousel(trackEl, prevEl, nextEl, stepPx, galleryTitle) {
    if (!trackEl) return;
    var dragged = false;
    var isDown = false;
    var startX = 0;
    var scrollLeftStart = 0;

    if (prevEl) prevEl.addEventListener("click", function () { trackEl.scrollBy({ left: -stepPx, behavior: prefersReducedMotion ? "auto" : "smooth" }); });
    if (nextEl) nextEl.addEventListener("click", function () { trackEl.scrollBy({ left: stepPx, behavior: prefersReducedMotion ? "auto" : "smooth" }); });

    // Prevent ghost image drag & white/blue browser selection boxes
    trackEl.addEventListener("dragstart", function (e) { e.preventDefault(); });

    trackEl.addEventListener("mousedown", function (e) {
      isDown = true;
      dragged = false;
      trackEl.classList.add("dragging");
      startX = e.pageX - trackEl.offsetLeft;
      scrollLeftStart = trackEl.scrollLeft;
    });
    window.addEventListener("mouseup", function () {
      if (!isDown) return;
      isDown = false;
      trackEl.classList.remove("dragging");
    });
    trackEl.addEventListener("mousemove", function (e) {
      if (!isDown) return;
      e.preventDefault();
      var x = e.pageX - trackEl.offsetLeft;
      var walk = x - startX;
      if (Math.abs(walk) > 6) dragged = true;
      trackEl.scrollLeft = scrollLeftStart - walk * 1.3;
    });

    var imgs = Array.prototype.slice.call(trackEl.querySelectorAll("img"));
    var items = imgs.map(function (img) {
      return { src: img.getAttribute("data-full-src") || img.src, alt: img.alt };
    });
    imgs.forEach(function (img, idx) {
      img.addEventListener("click", function () {
        if (dragged) { dragged = false; return; }
        openLightbox(items, idx, galleryTitle);
      });
    });
  }

  var detailTrack = document.getElementById("screenshotTrack");
  if (detailTrack) {
    wireDragCarousel(detailTrack, document.getElementById("galleryPrev"), document.getElementById("galleryNext"), 320, detailTrack.getAttribute("data-gallery-title") || "");
  }
  document.querySelectorAll(".spotlight-carousel-wrap").forEach(function (wrap) {
    wireDragCarousel(wrap.querySelector(".spotlight-carousel"), wrap.querySelector(".spotlight-nav-prev"), wrap.querySelector(".spotlight-nav-next"), 220, wrap.getAttribute("data-gallery-title") || "");
  });

  var copyBtn = document.getElementById("copyEmailBtn");
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "fapesoftcontact@gmail.com";
      navigator.clipboard.writeText(email).then(function () {
        var orig = copyBtn.textContent;
        copyBtn.textContent = "Email Copied!";
        SFX.coin();
        setTimeout(function () { copyBtn.textContent = orig; }, 2000);
      });
    });
  }

  document.querySelectorAll("form.studio-form").forEach(function (form) {
    var statusBox = document.getElementById("formStatus");
    var submitBtn = form.querySelector('button[type="submit"]');
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute("data-orig-label", submitBtn.textContent);
        submitBtn.textContent = "Sending...";
      }
      var encoded = new URLSearchParams(new FormData(form)).toString();
      var isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      fetch(window.location.pathname || "/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encoded,
      })
        .then(function (resp) {
          if (resp.ok) {
            showFormSuccess("Request received!", "Thank you. Your request has been submitted securely via Netlify Forms. Our team will process it promptly.");
            SFX.win();
            form.reset();
          } else if (isLocal && resp.status === 501) {
            showFormSuccess("Local Preview Confirmation", "Form verified for Netlify Forms. Live submissions on Netlify will be emailed automatically.");
            SFX.coin();
            form.reset();
          } else {
            showFormError("Submission failed", "Something went wrong. Please try again or email fapesoftcontact@gmail.com directly.");
          }
        })
        .catch(function () {
          showFormError("Network error", "Unable to reach the server right now. Please try again or email fapesoftcontact@gmail.com directly.");
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            var orig = submitBtn.getAttribute("data-orig-label");
            if (orig) submitBtn.textContent = orig;
          }
        });
    });

    function showFormSuccess(title, msg) {
      if (!statusBox) return;
      statusBox.classList.remove("is-error");
      statusBox.classList.add("visible");
      statusBox.innerHTML = "<h3>" + title + "</h3><p>" + msg + "</p>";
      statusBox.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest" });
    }
    function showFormError(title, msg) {
      if (!statusBox) return;
      statusBox.classList.add("is-error", "visible");
      statusBox.innerHTML = "<h3>" + title + "</h3><p>" + msg + "</p>";
    }
  });
})();
