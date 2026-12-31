/* ==========================================================================
   Fapesoft — Neo-Arcade Engine (Phase 8 Apps-First Clean Release)
   - Zero playable web demos (clean, fast apps-first UX)
   - Pure uniform English default (fapesoft_site_lang = 'en', clears old cookies)
   - Full-page headless Google Translate ONLY on explicit user language selection
   - Offscreen 48x48 Emoji Sprite Cache (ZERO fillText in 60fps loop!), cap 55
   - Kinetic falling/bouncing section titles + RGB cyber-scramble Fapesoft brand
   - Scattered Easter Eggs: 5 logo clicks, keyboard codes (banana / fart / chaos /
     Konami Code), discreet Footer DO NOT PRESS + 12-app talking mascots,
     double-click icon neon spark bursts, Random App Slot Machine
   ========================================================================== */
(function () {
  "use strict";

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var REDUCED_MOTION = prefersReducedMotion;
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
  // 2. Web Audio Procedural Synth (Lightweight Arcade & Organic Bass Rumble)
  // =========================================================================
  var audioCtx = null;
  var sfxEnabled = true;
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

  function getBrownNoiseBuffer(ctx) {
    if (cachedBrownBuffer && cachedBrownBuffer.sampleRate === ctx.sampleRate) return cachedBrownBuffer;
    var length = Math.floor(ctx.sampleRate * 1.1);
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
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var noise = ctx.createBufferSource();
      noise.buffer = getBrownNoiseBuffer(ctx);
      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(320, t);
      lp.frequency.exponentialRampToValueAtTime(72, t + 0.68);
      lp.Q.setValueAtTime(4.5, t);
      var nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, t);
      nGain.gain.linearRampToValueAtTime(0.36, t + 0.04);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);

      var flutter = ctx.createOscillator();
      var fGain = ctx.createGain();
      flutter.type = "sine";
      flutter.frequency.setValueAtTime(18, t);
      flutter.frequency.linearRampToValueAtTime(10, t + 0.65);
      fGain.gain.setValueAtTime(68, t);
      flutter.connect(fGain);
      fGain.connect(lp.frequency);

      noise.connect(lp);
      lp.connect(nGain);
      nGain.connect(ctx.destination);

      var sub = ctx.createOscillator();
      var sGain = ctx.createGain();
      sub.type = "triangle";
      sub.frequency.setValueAtTime(95, t);
      sub.frequency.exponentialRampToValueAtTime(38, t + 0.66);
      sGain.gain.setValueAtTime(0.001, t);
      sGain.gain.linearRampToValueAtTime(0.28, t + 0.04);
      sGain.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
      sub.connect(sGain);
      sGain.connect(ctx.destination);

      noise.start(t);
      noise.stop(t + 0.72);
      flutter.start(t);
      flutter.stop(t + 0.72);
      sub.start(t);
      sub.stop(t + 0.72);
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

  // Dedicated Holiday Web Audio SFX (Zero MP3s — Fireworks, Jingle Bells, Thunder, Party Horn, Cupid, Gold Coins, Beach Pop)
  var HOLIDAY_SFX = {
    fireworkWhistle: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(420, t);
      o.frequency.exponentialRampToValueAtTime(1680, t + 0.34);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.04, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.38);
    },
    fireworkBoom: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      // Double pyrotechnic boom + sparkling crackle
      [0, 0.09].forEach(function (off, idx) {
        var sub = ctx.createOscillator();
        var sg = ctx.createGain();
        sub.type = "sine";
        sub.frequency.setValueAtTime(idx === 0 ? 115 : 88, t + off);
        sub.frequency.exponentialRampToValueAtTime(28, t + off + 0.36);
        sg.gain.setValueAtTime(idx === 0 ? 0.22 : 0.14, t + off);
        sg.gain.exponentialRampToValueAtTime(0.001, t + off + 0.38);
        sub.connect(sg);
        sg.connect(ctx.destination);
        sub.start(t + off);
        sub.stop(t + off + 0.4);
      });
      var n = ctx.createBufferSource();
      n.buffer = getBrownNoiseBuffer(ctx);
      var bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1250, t);
      bp.frequency.exponentialRampToValueAtTime(360, t + 0.52);
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.16, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.54);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      n.start(t);
      n.stop(t + 0.56);
    },
    jingleBells: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      [1318.5, 1318.5, 1318.5, 1567.98, 1046.5, 1174.66, 1318.5].forEach(function (f, i) {
        var st = t + i * 0.085;
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.07, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.18);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(st);
        o.stop(st + 0.2);
      });
    },
    spookyThunder: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var n = ctx.createBufferSource();
      n.buffer = getBrownNoiseBuffer(ctx);
      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(380, t);
      lp.frequency.exponentialRampToValueAtTime(55, t + 0.95);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.32, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.98);
      n.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      n.start(t);
      n.stop(t + 1.0);
    },
    partyHorn: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach(function (f) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(f * 0.85, t);
        o.frequency.exponentialRampToValueAtTime(f * 1.12, t + 0.24);
        g.gain.setValueAtTime(0.045, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.36);
      });
    },
    cupidTwang: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(280, t);
      o.frequency.exponentialRampToValueAtTime(880, t + 0.14);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.22);
    },
    goldClink: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      [1567.98, 2093.0, 2637.02].forEach(function (f, i) {
        var st = t + i * 0.055;
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.07, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.16);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(st);
        o.stop(st + 0.18);
      });
    },
    beachBounce: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(240, t);
      o.frequency.exponentialRampToValueAtTime(520, t + 0.1);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.15);
    },
    iceShatter: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      [2200, 3100, 1750, 2650, 3800].forEach(function (f, i) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(f, t + i * 0.028);
        o.frequency.exponentialRampToValueAtTime(f * 0.45, t + i * 0.028 + 0.12);
        g.gain.setValueAtTime(0.065, t + i * 0.028);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.028 + 0.13);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t + i * 0.028);
        o.stop(t + i * 0.028 + 0.14);
      });
    },
    cannonBoom: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(125, t);
      o.frequency.exponentialRampToValueAtTime(28, t + 0.42);
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.46);
    },
    warpRocket: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(180, t);
      o.frequency.exponentialRampToValueAtTime(1600, t + 0.42);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.46);
    },
    fireworkLaunch: function (force) { SFX.fireworkWhistle(force); },
    fireworkPop: function (force) { SFX.fireworkBoom(force); },
    laserZap: function (force) { SFX.laser(force); },
    breezeWhoosh: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      var src = ctx.createBufferSource();
      src.buffer = getBrownNoiseBuffer(ctx);
      var flt = ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.setValueAtTime(320, t);
      flt.frequency.exponentialRampToValueAtTime(980, t + 0.25);
      flt.frequency.exponentialRampToValueAtTime(280, t + 0.55);
      flt.Q.value = 1.4;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.16);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.58);
      src.connect(flt);
      flt.connect(g);
      g.connect(ctx.destination);
      src.start(t);
      src.stop(t + 0.6);
    },
  };
  Object.assign(SFX, HOLIDAY_SFX);

  // =========================================================================
  // 3. CINEMATIC DELTA-TIME Vector Engine (DPR=1, Max 1600px, POOL=950 + ACTOR_POOL=50)
  //    - True monitor-independent dt / dt60 physics (identical silky motion at 60/120/165Hz)
  //    - Long hang-time high density (3.5s - 9.0s lifetimes) + rich multi-layer variety
  //    - Dual-Stroke Vector Neon (4.2px @ 0.45 + 1.6px @ 0.95), zero canvas blur, zero fillText in loop
  // =========================================================================
  var fxCanvas = document.getElementById("fxCanvas");
  var fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
  var POOL_SIZE = 1000;
  var AMBIENT_POOL_LIMIT = 750; // Slots 0..749 ambient (soft alpha), Slots 750..999 reserved interactive bursts (bright 0.95-1.0)!
  var fxPool = [];
  for (var pi = 0; pi < POOL_SIZE; pi++) {
    fxPool.push({
      active: false, kind: "spark", x: 0, y: 0, px: 0, py: 0, tx: 0, ty: 0,
      vx: 0, vy: 0, gravity: 0, drag: 0.985, life: 0, maxLife: 4,
      size: 6, color: "#ffd700", color2: "#ffffff", rot: 0, vrot: 0,
      sway: 0, swaySpeed: 0.04, phase: 0, sprite: null, img: null,
      bounces: 0, mouseSlap: false, radius: 10, maxRadius: 200,
      targetY: 0, variant: 0, shape: 0, forceAudio: false,
      twinkle: false, split: false, hatch: false, holiday: false,
      cursorBreeze: false, depth: 1, isBurst: false, points: null,
    });
  }
  var ambientCursor = 0;
  var burstCursor = AMBIENT_POOL_LIMIT;
  var activeFxCount = 0;

  var ACTOR_POOL_SIZE = 65;
  var AMBIENT_ACTOR_LIMIT = 50; // Slots 0..49 ambient, Slots 50..64 reserved interactive climax actors!
  var ACTOR_POOL = [];
  for (var ai = 0; ai < ACTOR_POOL_SIZE; ai++) {
    ACTOR_POOL.push({
      active: false, type: "", x: 0, y: 0, vx: 0, vy: 0,
      phase: 0, speed: 1, size: 32, color: "#ffd700", color2: "#00f0ff",
      life: 0, maxLife: 20, dir: 1, timer: 0, variant: 0,
      trail: [], sprite: null, holiday: true, extra: 0, isBurst: false,
    });
  }
  var actorAmbientCursor = 0;
  var actorBurstCursor = AMBIENT_ACTOR_LIMIT;
  var activeActorCount = 0;

  function calcLaunchVy(gravity, targetHeightPx) {
    var g = Math.max(0.005, gravity || 0.03);
    var h = Math.max(120, targetHeightPx || fxH * 0.72);
    return -Math.sqrt(2 * g * h);
  }

  var fxRaf = null;
  var lastFxTime = 0;
  var fxW = window.innerWidth;
  var fxH = window.innerHeight;
  var fxScale = 1;
  var fxMouse = { x: -999, y: -999, vx: 0, vy: 0, lastX: -999, lastY: -999 };
  var iconImageCache = {};
  var emojiSpriteCache = {};
  var badgeSpriteCache = {};
  var streakBuckets = Object.create(null);
  var dotBuckets = Object.create(null);

  function getEmojiSprite(char) {
    if (emojiSpriteCache[char]) return emojiSpriteCache[char];
    var off = document.createElement("canvas");
    off.width = 48;
    off.height = 48;
    var octx = off.getContext("2d");
    if (octx) {
      octx.font = '32px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillText(char, 24, 26);
    }
    emojiSpriteCache[char] = off;
    return off;
  }

  function getTextBadgeSprite(text, bg, border, fg, fontSize) {
    var key = text + "|" + bg + "|" + border + "|" + fg + "|" + (fontSize || 12);
    if (badgeSpriteCache[key]) return badgeSpriteCache[key];
    var fs = fontSize || 12;
    var padX = 10;
    var h = fs + 12;
    var w = Math.max(44, Math.ceil(text.length * fs * 0.68) + padX * 2);
    var off = document.createElement("canvas");
    off.width = w + 4;
    off.height = h + 4;
    var octx = off.getContext("2d");
    if (octx) {
      var r = Math.min(10, h * 0.45);
      octx.fillStyle = bg;
      octx.strokeStyle = border;
      octx.lineWidth = 1.8;
      octx.beginPath();
      octx.moveTo(2 + r, 2);
      octx.lineTo(2 + w - r, 2);
      octx.quadraticCurveTo(2 + w, 2, 2 + w, 2 + r);
      octx.lineTo(2 + w, 2 + h - r);
      octx.quadraticCurveTo(2 + w, 2 + h, 2 + w - r, 2 + h);
      octx.lineTo(2 + r, 2 + h);
      octx.quadraticCurveTo(2, 2 + h, 2, 2 + h - r);
      octx.lineTo(2, 2 + r);
      octx.quadraticCurveTo(2, 2, 2 + r, 2);
      octx.closePath();
      if (bg !== "transparent") octx.fill();
      if (border !== "transparent") octx.stroke();
      octx.fillStyle = fg;
      octx.font = '800 ' + fs + 'px "Chakra Petch","Space Grotesk",monospace';
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillText(text, off.width * 0.5, off.height * 0.52);
    }
    badgeSpriteCache[key] = off;
    return off;
  }

  function pushFx(cfg) {
    if (!fxCtx || REDUCED_MOTION) return null;
    var isBurst = !!cfg.isBurst;
    var startIdx = isBurst ? AMBIENT_POOL_LIMIT : 0;
    var span = isBurst ? (POOL_SIZE - AMBIENT_POOL_LIMIT) : AMBIENT_POOL_LIMIT;
    var cursor = isBurst ? burstCursor : ambientCursor;
    var slot = null;
    for (var tries = 0; tries < span; tries++) {
      var idx = startIdx + ((cursor - startIdx + tries) % span);
      if (!fxPool[idx].active) {
        slot = fxPool[idx];
        cursor = startIdx + ((idx - startIdx + 1) % span);
        break;
      }
    }
    if (!slot) {
      slot = fxPool[cursor];
      cursor = startIdx + ((cursor - startIdx + 1) % span);
    } else {
      activeFxCount++;
    }
    if (isBurst) burstCursor = cursor;
    else ambientCursor = cursor;
    slot.active = true;
    slot.kind = cfg.kind || "spark";
    slot.x = cfg.x || 0;
    slot.y = cfg.y || 0;
    slot.px = slot.x;
    slot.py = slot.y;
    slot.tx = slot.x;
    slot.ty = slot.y;
    slot.vx = cfg.vx || 0;
    slot.vy = cfg.vy || 0;
    slot.gravity = cfg.gravity !== undefined ? cfg.gravity : 0;
    slot.drag = cfg.drag !== undefined ? cfg.drag : 0.992;
    slot.life = cfg.life !== undefined ? cfg.life : 4.2;
    slot.maxLife = cfg.maxLife !== undefined ? cfg.maxLife : slot.life;
    slot.size = cfg.size || 6;
    slot.color = cfg.color || "#ffd700";
    slot.color2 = cfg.color2 || "#ffffff";
    slot.rot = cfg.rot || 0;
    slot.vrot = cfg.vrot || 0;
    slot.sway = cfg.sway || 0;
    slot.swaySpeed = cfg.swaySpeed !== undefined ? cfg.swaySpeed : 0.035;
    slot.phase = cfg.phase !== undefined ? cfg.phase : Math.random() * Math.PI * 2;
    slot.sprite = cfg.sprite || null;
    slot.img = cfg.img || null;
    slot.bounces = cfg.bounces || 0;
    slot.mouseSlap = !!cfg.mouseSlap;
    slot.radius = cfg.radius || 8;
    slot.maxRadius = cfg.maxRadius || 210;
    slot.targetY = cfg.targetY || fxH * 0.25;
    slot.variant = cfg.variant || 0;
    slot.shape = cfg.shape || 0;
    slot.forceAudio = !!cfg.forceAudio;
    slot.twinkle = !!cfg.twinkle;
    slot.split = !!cfg.split;
    slot.hatch = !!cfg.hatch;
    slot.holiday = cfg.holiday !== false;
    slot.cursorBreeze = !!cfg.cursorBreeze;
    slot.depth = cfg.depth || 1;
    slot.isBurst = isBurst;
    slot.points = cfg.points || null;
    startFxLoop();
    return slot;
  }

  function pushActor(cfg) {
    if (!fxCtx || REDUCED_MOTION) return null;
    var isBurst = !!cfg.isBurst;
    var startIdx = isBurst ? AMBIENT_ACTOR_LIMIT : 0;
    var span = isBurst ? (ACTOR_POOL_SIZE - AMBIENT_ACTOR_LIMIT) : AMBIENT_ACTOR_LIMIT;
    var cursor = isBurst ? actorBurstCursor : actorAmbientCursor;
    var slot = null;
    for (var tries = 0; tries < span; tries++) {
      var idx = startIdx + ((cursor - startIdx + tries) % span);
      if (!ACTOR_POOL[idx].active) {
        slot = ACTOR_POOL[idx];
        cursor = startIdx + ((idx - startIdx + 1) % span);
        break;
      }
    }
    if (!slot) {
      slot = ACTOR_POOL[cursor];
      cursor = startIdx + ((cursor - startIdx + 1) % span);
    } else {
      activeActorCount++;
    }
    if (isBurst) actorBurstCursor = cursor;
    else actorAmbientCursor = cursor;
    slot.active = true;
    slot.type = cfg.type || "";
    slot.x = cfg.x || 0;
    slot.y = cfg.y || 0;
    slot.vx = cfg.vx || 0;
    slot.vy = cfg.vy || 0;
    slot.phase = cfg.phase !== undefined ? cfg.phase : Math.random() * Math.PI * 2;
    slot.speed = cfg.speed || 1;
    slot.size = cfg.size || 32;
    slot.color = cfg.color || "#ffd700";
    slot.color2 = cfg.color2 || "#00f0ff";
    slot.life = cfg.life !== undefined ? cfg.life : 20;
    slot.maxLife = slot.life;
    slot.dir = cfg.dir || 1;
    slot.timer = cfg.timer !== undefined ? cfg.timer : 0;
    slot.variant = cfg.variant || 0;
    slot.trail = [];
    slot.sprite = cfg.sprite || null;
    slot.holiday = cfg.holiday !== false;
    slot.extra = cfg.extra || 0;
    slot.isBurst = isBurst;
    startFxLoop();
    return slot;
  }

  function clearHolidayParticles() {
    for (var i = 0; i < POOL_SIZE; i++) {
      if (fxPool[i].active && fxPool[i].holiday) {
        fxPool[i].active = false;
        activeFxCount = Math.max(0, activeFxCount - 1);
      }
    }
    for (var j = 0; j < ACTOR_POOL_SIZE; j++) {
      if (ACTOR_POOL[j].active && ACTOR_POOL[j].holiday) {
        ACTOR_POOL[j].active = false;
        activeActorCount = Math.max(0, activeActorCount - 1);
      }
    }
  }

  function resizeFxCanvas() {
    if (!fxCanvas || !fxCtx) return;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    fxScale = Math.min(1, 1600 / Math.max(1, vw));
    fxW = vw;
    fxH = vh;
    fxCanvas.width = Math.max(1, Math.round(vw * fxScale));
    fxCanvas.height = Math.max(1, Math.round(vh * fxScale));
    fxCtx.setTransform(fxScale, 0, 0, fxScale, 0, 0);
  }
  resizeFxCanvas();
  window.addEventListener("resize", resizeFxCanvas);

  window.addEventListener(
    "pointermove",
    function (e) {
      if (fxMouse.lastX !== -999) {
        fxMouse.vx = (e.clientX - fxMouse.lastX) * 0.35;
        fxMouse.vy = (e.clientY - fxMouse.lastY) * 0.35;
      }
      fxMouse.x = e.clientX;
      fxMouse.y = e.clientY;
      fxMouse.lastX = e.clientX;
      fxMouse.lastY = e.clientY;
    },
    { passive: true }
  );

  function getCachedIcon(src) {
    if (iconImageCache[src]) return iconImageCache[src];
    var img = new Image();
    img.src = src;
    iconImageCache[src] = img;
    return img;
  }

  function startFxLoop() {
    if (!fxRaf && fxCtx && !REDUCED_MOTION && !document.hidden) {
      lastFxTime = 0;
      fxRaf = window.requestAnimationFrame(tickFx);
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (fxRaf) {
        window.cancelAnimationFrame(fxRaf);
        fxRaf = null;
      }
      lastFxTime = 0;
    } else if (activeFxCount > 0 || activeActorCount > 0) {
      startFxLoop();
    }
  });

  function addStreak(col, x1, y1, x2, y2) {
    var b = streakBuckets[col];
    if (!b) {
      b = [];
      streakBuckets[col] = b;
    }
    b.push(x1, y1, x2, y2);
  }

  function addDot(col, x, y, r) {
    var b = dotBuckets[col];
    if (!b) {
      b = [];
      dotBuckets[col] = b;
    }
    b.push(x, y, r);
  }

  function drawDendriteCrystal(ctx, size, variant) {
    ctx.beginPath();
    for (var arm = 0; arm < 6; arm++) {
      var a = (Math.PI / 3) * arm;
      var c = Math.cos(a);
      var s = Math.sin(a);
      var tx = c * size;
      var ty = s * size;
      ctx.moveTo(0, 0);
      ctx.lineTo(tx, ty);
      if (variant === 0) {
        // Classic 6-branch dendrite with twin chevrons
        var bx = c * size * 0.56;
        var by = s * size * 0.56;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.72) * size * 0.34, by + Math.sin(a + 0.72) * size * 0.34);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.72) * size * 0.34, by + Math.sin(a - 0.72) * size * 0.34);
      } else if (variant === 1) {
        // Ornate hexagonal star plate
        var na = (Math.PI / 3) * (arm + 1);
        ctx.moveTo(c * size * 0.52, s * size * 0.52);
        ctx.lineTo(Math.cos(na) * size * 0.52, Math.sin(na) * size * 0.52);
      } else {
        // Double-barb fern dendrite
        var b1x = c * size * 0.42;
        var b1y = s * size * 0.42;
        var b2x = c * size * 0.72;
        var b2y = s * size * 0.72;
        ctx.moveTo(b1x, b1y);
        ctx.lineTo(b1x + Math.cos(a + 0.65) * size * 0.28, b1y + Math.sin(a + 0.65) * size * 0.28);
        ctx.moveTo(b1x, b1y);
        ctx.lineTo(b1x + Math.cos(a - 0.65) * size * 0.28, b1y + Math.sin(a - 0.65) * size * 0.28);
        ctx.moveTo(b2x, b2y);
        ctx.lineTo(b2x + Math.cos(a + 0.65) * size * 0.2, b2y + Math.sin(a + 0.65) * size * 0.2);
        ctx.moveTo(b2x, b2y);
        ctx.lineTo(b2x + Math.cos(a - 0.65) * size * 0.2, b2y + Math.sin(a - 0.65) * size * 0.2);
      }
    }
    ctx.stroke();
  }

  function drawPaintedEgg(ctx, r, c1, c2, pattern) {
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.76, r, 0, 0, Math.PI * 2);
    ctx.fillStyle = c1;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = c2;
    ctx.stroke();
    ctx.fillStyle = c2;
    if (pattern === 0) {
      // Horizontal stripes
      ctx.fillRect(-r * 0.66, -r * 0.34, r * 1.32, r * 0.2);
      ctx.fillRect(-r * 0.66, r * 0.16, r * 1.32, r * 0.2);
    } else if (pattern === 1) {
      // Polka dots
      ctx.beginPath();
      ctx.arc(-r * 0.28, -r * 0.24, r * 0.14, 0, Math.PI * 2);
      ctx.arc(r * 0.26, -r * 0.14, r * 0.14, 0, Math.PI * 2);
      ctx.arc(0, r * 0.28, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else if (pattern === 2) {
      // Zig-zag band
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, 0);
      ctx.lineTo(-r * 0.32, -r * 0.24);
      ctx.lineTo(0, r * 0.22);
      ctx.lineTo(r * 0.32, -r * 0.24);
      ctx.lineTo(r * 0.65, 0);
      ctx.stroke();
    } else if (pattern === 3) {
      // Center star diamond
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.44);
      ctx.lineTo(r * 0.22, 0);
      ctx.lineTo(0, r * 0.44);
      ctx.lineTo(-r * 0.22, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      // Gold foil diagonal ribbon
      ctx.beginPath();
      ctx.moveTo(-r * 0.56, -r * 0.42);
      ctx.lineTo(r * 0.56, r * 0.42);
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
  }

  function drawWireCube(ctx, s, ang, color) {
    var ca = Math.cos(ang);
    var sa = Math.sin(ang);
    var tilt = 0.52;
    var verts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
    ];
    var pts = [];
    for (var i = 0; i < 8; i++) {
      var vx = verts[i][0];
      var vy = verts[i][1];
      var vz = verts[i][2];
      var rx = vx * ca - vz * sa;
      var rz = vx * sa + vz * ca;
      var ry = vy * Math.cos(tilt) - rz * Math.sin(tilt);
      pts.push([rx * s, ry * s]);
    }
    var edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
    ];
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (var e = 0; e < edges.length; e++) {
      var a = pts[edges[e][0]];
      var b = pts[edges[e][1]];
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
  }

  function tickFx(now) {
    if (!fxCtx) return;
    if (!lastFxTime) lastFxTime = now;
    var dt = Math.min(0.05, Math.max(0.001, (now - lastFxTime) / 1000));
    var dt60 = dt * 60;
    lastFxTime = now;

    fxCtx.clearRect(0, 0, fxW, fxH);
    for (var k in streakBuckets) streakBuckets[k].length = 0;
    for (var dk in dotBuckets) dotBuckets[dk].length = 0;

    var alive = 0;
    var aliveActors = 0;
    var tailLerp = 1 - Math.pow(0.76, dt60);

    // ---- 1) Update & render persistent ACTOR_POOL (dt-driven, graceful 11-18s crossings) ----
    for (var ai = 0; ai < ACTOR_POOL_SIZE; ai++) {
      var a = ACTOR_POOL[ai];
      if (!a.active) continue;
      a.life -= dt;
      if (a.life <= 0) {
        a.active = false;
        continue;
      }
      aliveActors++;

      if (a.type === "matrix_col") {
        // Slow, hypnotic, legible Gold/Crimson digital rain (6-10s top-to-bottom)
        a.y += a.vy * dt60;
        if (a.y - a.size > fxH + 24) {
          a.y = -a.size - Math.random() * 140;
          a.x = Math.random() * fxW;
        }
        addStreak(a.color, a.x, a.y - a.size, a.x, a.y);
        addDot("#ffffff", a.x, a.y, 1.9);
        // Subtle crisp tick marks along column
        for (var seg = 1; seg <= 3; seg++) {
          var sy = a.y - seg * (a.size * 0.28);
          if (sy > 0 && sy < fxH) addDot(a.color, a.x, sy, 1.25);
        }
      } else if (a.type === "paper_plane") {
        // 3 distinct paper airplane models gliding smoothly in wide sweeping curves & slow loops (11-15s)
        a.phase += a.speed * dt;
        var loopRad = a.variant === 2 ? Math.sin(a.phase * 0.7) * 0.85 : Math.sin(a.phase * 1.15) * 0.35;
        a.x += (a.vx + Math.cos(a.phase * 1.2) * 0.38 * a.dir) * dt60;
        a.y += (a.vy + loopRad) * dt60;
        if (a.x > fxW + 130) { a.x = -110; a.y = 95 + Math.random() * (fxH * 0.52); a.trail.length = 0; }
        if (a.x < -130) { a.x = fxW + 110; a.y = 95 + Math.random() * (fxH * 0.52); a.trail.length = 0; }
        if (a.y < 60) a.y = 60;
        if (a.y > fxH - 90) a.y = fxH - 90;
        a.timer += dt;
        if (a.timer >= 0.055) {
          a.timer = 0;
          a.trail.push([a.x, a.y]);
          if (a.trail.length > 26) a.trail.shift();
        }
        // Fading dashed chalk trail
        for (var ti = 1; ti < a.trail.length; ti += 2) {
          addStreak(a.color2, a.trail[ti - 1][0], a.trail[ti - 1][1], a.trail[ti][0], a.trail[ti][1]);
        }
        var ang = Math.atan2(a.vy + loopRad, a.vx || (0.8 * a.dir));
        fxCtx.save();
        fxCtx.translate(a.x, a.y);
        fxCtx.rotate(ang);
        fxCtx.globalAlpha = 0.94;
        var sz = a.size;
        fxCtx.fillStyle = a.color;
        fxCtx.beginPath();
        if (a.variant === 0) {
          // Classic dart glider
          fxCtx.moveTo(sz, 0);
          fxCtx.lineTo(-sz * 0.85, -sz * 0.46);
          fxCtx.lineTo(-sz * 0.46, 0);
          fxCtx.lineTo(-sz * 0.85, sz * 0.46);
        } else if (a.variant === 1) {
          // Broad swallow-wing glider
          fxCtx.moveTo(sz * 0.95, 0);
          fxCtx.lineTo(-sz * 0.6, -sz * 0.65);
          fxCtx.lineTo(-sz * 0.9, -sz * 0.16);
          fxCtx.lineTo(-sz * 0.35, 0);
          fxCtx.lineTo(-sz * 0.9, sz * 0.16);
          fxCtx.lineTo(-sz * 0.6, sz * 0.65);
        } else {
          // Sleek delta origami jet
          fxCtx.moveTo(sz * 1.1, 0);
          fxCtx.lineTo(-sz * 0.78, -sz * 0.52);
          fxCtx.lineTo(-sz * 0.62, 0);
          fxCtx.lineTo(-sz * 0.78, sz * 0.52);
        }
        fxCtx.closePath();
        fxCtx.fill();
        fxCtx.strokeStyle = "#05060b";
        fxCtx.lineWidth = 1.2;
        fxCtx.beginPath();
        fxCtx.moveTo(sz * 0.9, 0);
        fxCtx.lineTo(-sz * 0.48, 0);
        fxCtx.stroke();
        fxCtx.restore();
      } else if (a.type === "cupid") {
        // Leisurely gliding Cupid (~13s across screen) shooting slow pink arrows with heart trails
        a.phase += 1.9 * dt;
        a.x += a.vx * dt60;
        var cy = a.y + Math.sin(a.phase) * 26;
        if (a.x > fxW + 140) a.x = -120;
        if (a.x < -140) a.x = fxW + 120;
        a.timer += dt;
        if (a.timer >= 2.8) {
          a.timer = 0;
          var targetX = fxW * (0.18 + Math.random() * 0.64);
          var targetY = fxH * (0.2 + Math.random() * 0.42);
          addStreak("#ff4d8d", a.x, cy, targetX, targetY);
          spawnHeartBurst(targetX, targetY);
        }
        var cspr = getEmojiSprite("💘");
        fxCtx.save();
        fxCtx.translate(a.x, cy);
        if (a.vx < 0) fxCtx.scale(-1, 1);
        fxCtx.drawImage(cspr, -a.size * 0.5, -a.size * 0.5, a.size, a.size);
        fxCtx.restore();
      } else if (a.type === "coaster") {
        // Scenic panoramic 4-car neon rollercoaster train (~11s crossing)
        a.phase += 1.45 * dt;
        a.x += a.vx * dt60;
        var baseY = a.y + Math.sin(a.x * 0.0052 + a.variant) * 58;
        if (a.x > fxW + 240) a.x = -230;
        // Glowing curved vector rail ahead & behind
        for (var segR = -7; segR <= 7; segR++) {
          var rx1 = a.x + segR * 34;
          var ry1 = a.y + Math.sin(rx1 * 0.0052 + a.variant) * 58 + 18;
          var rx2 = a.x + (segR + 1) * 34;
          var ry2 = a.y + Math.sin(rx2 * 0.0052 + a.variant) * 58 + 18;
          addStreak("#00f5d4", rx1, ry1, rx2, ry2);
        }
        var carColors = ["#ffb703", "#fb5607", "#00f5d4", "#ff2a85"];
        for (var c = 0; c < 4; c++) {
          var cx = a.x - c * 32;
          var cy2 = a.y + Math.sin(cx * 0.0052 + a.variant) * 58;
          fxCtx.save();
          fxCtx.translate(cx, cy2);
          fxCtx.fillStyle = carColors[c];
          fxCtx.fillRect(-13, -7, 26, 14);
          fxCtx.strokeStyle = "#ffffff";
          fxCtx.lineWidth = 1.4;
          fxCtx.strokeRect(-13, -7, 26, 14);
          fxCtx.restore();
        }
        a.timer += dt;
        if (a.timer >= 0.42) {
          a.timer = 0;
          pushFx({
            kind: "confetti", shape: 3, x: a.x - 105, y: baseY,
            vx: -0.5 - Math.random() * 0.6, vy: -0.6 - Math.random() * 0.7,
            gravity: 0.012, drag: 0.992, sway: 0.28, size: 7,
            color: carColors[Math.floor(Math.random() * 4)],
            life: 4.5, maxLife: 4.5, holiday: true,
          });
        }
      } else if (a.type === "pirate_ship") {
        // Majestic galleon gently pitching on ocean waves (~16s crossing), broadsides every 2.5s
        a.phase += 1.6 * dt;
        a.x += a.vx * dt60;
        var sy = fxH - 42 + Math.sin(a.phase) * 7;
        if (a.dir > 0 && a.x > fxW + 130) a.x = -120;
        if (a.dir < 0 && a.x < -130) a.x = fxW + 120;
        a.timer += dt;
        if (a.timer >= 2.5) {
          a.timer = 0;
          pushFx({
            kind: "rocket", variant: "pirate_cannon",
            x: a.x, y: sy - 20,
            vx: a.dir * (2.2 + Math.random() * 1.4),
            vy: -4.2 - Math.random() * 1.4,
            gravity: 0.045, drag: 0.996,
            targetY: fxH * (0.26 + Math.random() * 0.25),
            color: "#fbbf24", life: 3.4, maxLife: 3.4, holiday: true,
          });
        }
        var pspr = getEmojiSprite("🏴‍☠️");
        fxCtx.save();
        fxCtx.translate(a.x, sy);
        fxCtx.rotate(Math.sin(a.phase) * 0.08);
        if (a.dir < 0) fxCtx.scale(-1, 1);
        fxCtx.fillStyle = "#451a03";
        fxCtx.strokeStyle = "#f59e0b";
        fxCtx.lineWidth = 2;
        fxCtx.beginPath();
        fxCtx.moveTo(-40, 0);
        fxCtx.lineTo(44, 0);
        fxCtx.lineTo(30, 17);
        fxCtx.lineTo(-30, 17);
        fxCtx.closePath();
        fxCtx.fill();
        fxCtx.stroke();
        // Twin glowing sails
        fxCtx.fillStyle = "rgba(255,255,255,0.16)";
        fxCtx.strokeStyle = "#14b8a6";
        fxCtx.lineWidth = 1.6;
        fxCtx.beginPath();
        fxCtx.moveTo(-6, 0);
        fxCtx.lineTo(-6, -42);
        fxCtx.quadraticCurveTo(18, -28, -6, -8);
        fxCtx.stroke();
        fxCtx.fill();
        fxCtx.drawImage(pspr, -20, -56, 32, 32);
        fxCtx.restore();
      } else if (a.type === "seagull") {
        // Gentle gliding neon seagull (~15-18s crossing)
        a.phase += 3.2 * dt;
        a.x += a.vx * dt60;
        var gy = a.y + Math.sin(a.phase * 0.5) * 14;
        if (a.x > fxW + 80) a.x = -70;
        if (a.x < -80) a.x = fxW + 70;
        var flap = Math.sin(a.phase) * 7;
        fxCtx.save();
        fxCtx.translate(a.x, gy);
        fxCtx.strokeStyle = a.color;
        fxCtx.lineWidth = 2.1;
        fxCtx.beginPath();
        fxCtx.moveTo(-a.size, -flap);
        fxCtx.quadraticCurveTo(-a.size * 0.4, -7 - flap * 0.3, 0, 0);
        fxCtx.quadraticCurveTo(a.size * 0.4, -7 - flap * 0.3, a.size, -flap);
        fxCtx.stroke();
        fxCtx.restore();
      } else if (a.type === "ufo") {
        // Leisurely patrolling UFO (~15s crossing) with calm tractor beam
        a.phase += 1.4 * dt;
        a.x += a.vx * dt60;
        var uy = a.y + Math.sin(a.phase) * 18;
        if (a.x > fxW + 130) a.x = -120;
        if (a.x < -130) a.x = fxW + 120;
        var beaming = Math.sin(a.phase * 0.45) > 0.28;
        if (beaming) {
          fxCtx.save();
          fxCtx.fillStyle = "rgba(34, 211, 238, 0.14)";
          fxCtx.beginPath();
          fxCtx.moveTo(a.x - 14, uy + 10);
          fxCtx.lineTo(a.x + 14, uy + 10);
          fxCtx.lineTo(a.x + 62, uy + 175);
          fxCtx.lineTo(a.x - 62, uy + 175);
          fxCtx.closePath();
          fxCtx.fill();
          fxCtx.restore();
        }
        var uspr = getEmojiSprite("🛸");
        fxCtx.drawImage(uspr, a.x - 24, uy - 24, 48, 48);
      } else if (a.type === "planet") {
        // Slow drifting ringed planet / nebula orb in deep space
        a.phase += 0.55 * dt;
        a.x += a.vx * dt60;
        if (a.x > fxW + 110) a.x = -100;
        if (a.x < -110) a.x = fxW + 100;
        var py = a.y + Math.sin(a.phase) * 10;
        fxCtx.save();
        fxCtx.translate(a.x, py);
        fxCtx.globalAlpha = 0.72;
        fxCtx.fillStyle = a.color;
        fxCtx.beginPath();
        fxCtx.arc(0, 0, a.size * 0.46, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.strokeStyle = a.color2;
        fxCtx.lineWidth = 2;
        fxCtx.beginPath();
        fxCtx.ellipse(0, 0, a.size * 0.92, a.size * 0.26, -0.32, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.restore();
      } else if (a.type === "easter_bunny") {
        // Gentle spaced-out hops along bottom edge (~14-16s crossing) tossing patterned eggs
        a.phase += 2.6 * dt;
        a.x += a.vx * dt60;
        var hop = Math.abs(Math.sin(a.phase)) * 24;
        var by = fxH - 34 - hop;
        if (a.dir > 0 && a.x > fxW + 90) a.x = -80;
        if (a.dir < 0 && a.x < -90) a.x = fxW + 80;
        a.timer += dt;
        if (a.timer >= 2.2) {
          a.timer = 0;
          var eCols = ["#ff7ac6", "#72efdd", "#ffe066", "#b8ff6b", "#c084fc"];
          pushFx({
            kind: "egg_pattern", hatch: true,
            variant: Math.floor(Math.random() * 5),
            x: a.x, y: by - 14,
            vx: a.dir * (0.4 + Math.random() * 0.9),
            vy: -3.2 - Math.random() * 1.1,
            gravity: 0.028, drag: 0.994,
            size: 13 + Math.random() * 5,
            color: eCols[Math.floor(Math.random() * eCols.length)],
            color2: "#ffffff",
            rot: (Math.random() - 0.5) * 0.4,
            vrot: (Math.random() - 0.5) * 0.025,
            life: 4.2, maxLife: 4.2, holiday: true,
          });
        }
        var bspr = getEmojiSprite("🐰");
        fxCtx.save();
        fxCtx.translate(a.x, by);
        if (a.dir < 0) fxCtx.scale(-1, 1);
        fxCtx.drawImage(bspr, -22, -22, 44, 44);
        fxCtx.restore();
      } else if (a.type === "halloween_bat") {
        // Soft-flapping vector Gothic bat gliding smoothly (~14s crossing)
        a.phase += 4.6 * dt;
        a.x += a.vx * dt60;
        var batY = a.y + Math.sin(a.phase * 0.45) * 24;
        if (a.x > fxW + 90) { a.x = -80; a.y = 85 + Math.random() * (fxH * 0.55); }
        if (a.x < -90) { a.x = fxW + 80; a.y = 85 + Math.random() * (fxH * 0.55); }
        var wFlap = Math.sin(a.phase) * a.size * 0.48;
        fxCtx.save();
        fxCtx.translate(a.x, batY);
        fxCtx.fillStyle = a.color;
        fxCtx.strokeStyle = a.color2;
        fxCtx.lineWidth = 1.4;
        fxCtx.beginPath();
        fxCtx.moveTo(0, -3);
        fxCtx.quadraticCurveTo(-a.size * 0.55, -a.size * 0.5 - wFlap, -a.size, -wFlap);
        fxCtx.quadraticCurveTo(-a.size * 0.5, a.size * 0.25, 0, 5);
        fxCtx.quadraticCurveTo(a.size * 0.5, a.size * 0.25, a.size, -wFlap);
        fxCtx.quadraticCurveTo(a.size * 0.55, -a.size * 0.5 - wFlap, 0, -3);
        fxCtx.closePath();
        fxCtx.fill();
        fxCtx.stroke();
        fxCtx.restore();
      } else if (a.type === "balloon_float") {
        // Placidly ascending Carnival balloon / Venetian mask (~13-16s ascent), poppable on hover
        a.phase += 1.6 * dt;
        a.y += a.vy * dt60;
        a.x += Math.sin(a.phase) * 0.35 * dt60;
        if (a.y < -80) {
          a.y = fxH + 60;
          a.x = 50 + Math.random() * Math.max(100, fxW - 100);
        }
        var dxB = a.x - fxMouse.x;
        var dyB = a.y - fxMouse.y;
        if (dxB * dxB + dyB * dyB < 950) {
          spawnConfettiBurst(a.x, a.y, 18, ["#ffe600", "#ff1e90", "#00f0ff", "#9d4edd", "#c8ff00"]);
          SFX.letterTick();
          a.y = fxH + 80;
          a.x = 50 + Math.random() * Math.max(100, fxW - 100);
        }
        if (a.sprite) {
          fxCtx.drawImage(a.sprite, a.x - a.size * 0.5, a.y - a.size * 0.5, a.size, a.size);
        }
      } else if (a.type === "shooting_star") {
        // Occasional slow, luminous deep-space meteor / golden Christmas comet
        a.x += a.vx * dt60;
        a.y += a.vy * dt60;
        addStreak(a.color, a.x - a.vx * 14, a.y - a.vy * 14, a.x, a.y);
        addDot("#ffffff", a.x, a.y, 2.5);
        if (a.x > fxW + 160 || a.x < -160 || a.y > fxH + 160) {
          a.active = false;
        }
      } else if (a.type === "rainbow_arc") {
        // Grand double neon rainbow sweeping across upper-middle canvas for St. Patrick climax!
        var rRatio = Math.min(1, a.life / Math.max(0.1, a.maxLife));
        var fade = rRatio > 0.85 ? (1 - rRatio) / 0.15 : Math.min(1, rRatio / 0.35);
        var bands = ["#ef4444", "#f59e0b", "#ffd700", "#00ff88", "#00f0ff", "#a855f7"];
        var baseR = Math.min(fxW * 0.44, fxH * 0.68);
        fxCtx.save();
        for (var rb = 0; rb < bands.length; rb++) {
          fxCtx.strokeStyle = bands[rb];
          fxCtx.lineWidth = 7;
          fxCtx.globalAlpha = 0.72 * fade;
          fxCtx.beginPath();
          fxCtx.arc(fxW * 0.5, fxH * 0.78, baseR - rb * 9, Math.PI, 0, false);
          fxCtx.stroke();
          // Faint outer secondary rainbow
          fxCtx.lineWidth = 3.5;
          fxCtx.globalAlpha = 0.28 * fade;
          fxCtx.beginPath();
          fxCtx.arc(fxW * 0.5, fxH * 0.78, baseR + 34 + rb * 6, Math.PI, 0, false);
          fxCtx.stroke();
        }
        fxCtx.restore();
      }
    }

    // ---- 2) Update & render POOL_SIZE=950 particles (true dt / dt60 physics) ----
    for (var i = 0; i < POOL_SIZE; i++) {
      var p = fxPool[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      alive++;

      p.px = p.x;
      p.py = p.y;
      var ratio = Math.max(0, p.life / p.maxLife);

      if (p.kind === "rocket") {
        // Slow, graceful sinuous rise (1.3-1.7s) before blooming!
        p.phase += 4.5 * dt;
        p.x += (p.vx + Math.sin(p.phase) * 0.42) * dt60;
        p.y += p.vy * dt60;
        p.vy += p.gravity * dt60;
        p.tx += (p.x - p.tx) * Math.min(1, tailLerp * 0.75);
        p.ty += (p.y - p.ty) * Math.min(1, tailLerp * 0.75);
        addStreak(p.color, p.tx, p.ty, p.x, p.y);
        addDot("#ffffff", p.x, p.y, 2.4);
        if (p.y <= p.targetY || (p.variant !== "pirate_cannon" && p.vy >= -0.4)) {
          p.active = false;
          if (p.variant === "pirate_cannon") {
            spawnPirateBurst(p.x, p.y);
          } else {
            spawnVectorFirework(p.x, p.y, p.variant, p.forceAudio, p.isBurst);
          }
        }
        continue;
      }

      if (p.kind === "shockwave") {
        p.radius += ((p.maxRadius - p.radius) * Math.min(1, 0.08 * dt60)) + 0.9 * dt60;
        fxCtx.save();
        fxCtx.globalAlpha = ratio * 0.62;
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = Math.max(1.0, 2.6 * ratio);
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.restore();
        continue;
      }

      if (p.kind === "laser") {
        p.x += p.vx * dt60;
        p.y += p.vy * dt60;
        addStreak(p.color, p.x - p.vx * 4.2, p.y - p.vy * 4.2, p.x, p.y);
        continue;
      }

      if (p.kind === "plasma_beam") {
        // Giant twin neon plasma beam column for Arcade Pixel climax
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(0.95, ratio * 1.4);
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(p.x - p.size * 0.5, p.targetY, p.size, fxH - p.targetY);
        fxCtx.fillStyle = "#ffffff";
        fxCtx.fillRect(p.x - p.size * 0.22, p.targetY, p.size * 0.44, fxH - p.targetY);
        fxCtx.restore();
        continue;
      }

      if (p.kind === "lightning_bolt" && p.points && p.points.length > 1) {
        // Forked top-to-bottom electric bolt in Dual-Stroke Vector Neon
        for (var li = 1; li < p.points.length; li++) {
          addStreak(p.color, p.points[li - 1][0], p.points[li - 1][1], p.points[li][0], p.points[li][1]);
        }
        continue;
      }

      // General smooth ballistic + gentle air-drag + sway physics
      p.phase += p.swaySpeed * dt60;
      p.x += (p.vx + (p.sway ? Math.sin(p.phase) * p.sway : 0)) * dt60;
      p.y += p.vy * dt60;
      p.vy += p.gravity * dt60;
      var dragF = Math.pow(p.drag, dt60);
      p.vx *= dragF;
      p.vy *= dragF;
      p.rot += p.vrot * dt60;

      // Soft cursor breeze (Sakura petals, snowflakes, leaves)
      if (p.cursorBreeze && fxMouse.x > 0) {
        var bdx = p.x - fxMouse.x;
        var bdy = p.y - fxMouse.y;
        var bd2 = bdx * bdx + bdy * bdy;
        if (bd2 > 20 && bd2 < 24000) {
          var bforce = (1 - Math.sqrt(bd2) / 155) * 0.055 * dt60;
          p.vx += (bdx / Math.sqrt(bd2)) * bforce + fxMouse.vx * 0.015 * dt60;
          p.vy += (bdy / Math.sqrt(bd2)) * bforce * 0.4;
        }
      }

      // Soft cursor slap for interactive fountain/bouncers
      if (p.mouseSlap && fxMouse.x > 0) {
        var dx = p.x - fxMouse.x;
        var dy = p.y - fxMouse.y;
        var d2 = dx * dx + dy * dy;
        if (d2 > 1 && d2 < 6800) {
          var dist = Math.sqrt(d2);
          p.vx += (dx / dist) * 0.85 * dt60 + fxMouse.vx * 0.14;
          p.vy += (dy / dist) * 0.85 * dt60 - 0.55 * dt60;
        }
      }

      if (p.bounces > 0) {
        if (p.x < 16) { p.x = 16; p.vx = Math.abs(p.vx) * 0.72; }
        else if (p.x > fxW - 16) { p.x = fxW - 16; p.vx = -Math.abs(p.vx) * 0.72; }
        if (p.y > fxH - 18 && p.vy > 0) { p.y = fxH - 18; p.vy = -Math.abs(p.vy) * 0.62; p.vx *= 0.9; p.bounces--; }
      } else {
        // Safe culling: NEVER kill a rising particle on the bottom edge!
        if ((p.y > fxH + 90 && p.vy >= 0) || (p.y < -190 && p.vy <= 0)) {
          p.active = false;
          continue;
        }
      }

      // Soft ambient alpha (0.58) so cards stay legible; bright foreground alpha (0.98) for interactive bursts!
      var alphaScale = p.isBurst ? 0.98 : 0.62;

      if (p.kind === "pixel_cube") {
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(1, ratio * 1.4) * alphaScale;
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        fxCtx.strokeStyle = "#ffffff";
        fxCtx.lineWidth = 1;
        fxCtx.strokeRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        fxCtx.restore();
        continue;
      }

      if (p.kind === "spark") {
        // Exponentially smoothed trailing tail so slow weeping willows keep gorgeous sweeping arcs!
        p.tx += (p.x - p.tx) * tailLerp;
        p.ty += (p.y - p.ty) * tailLerp;
        if (p.split && ratio < 0.28) {
          p.split = false;
          for (var sp = 0; sp < 4; sp++) {
            var sa = (Math.PI * 0.5) * sp + p.rot;
            pushFx({
              kind: "spark", x: p.x, y: p.y,
              vx: Math.cos(sa) * 1.9, vy: Math.sin(sa) * 1.9,
              gravity: 0.016, drag: 0.955, twinkle: true,
              color: sp % 2 === 0 ? p.color : "#ffffff",
              life: 1.7 + Math.random() * 0.6, maxLife: 2.3, holiday: p.holiday,
            });
          }
          p.active = false;
          continue;
        }
        var col = p.color;
        if (p.twinkle && ratio < 0.44 && Math.sin(p.phase * 3.4) > 0.35) {
          col = "#ffffff";
        }
        addStreak(col, p.tx, p.ty, p.x, p.y);
        if (ratio > 0.2) addDot(col, p.x, p.y, Math.max(1.1, p.size * 0.28 * ratio));
      } else if (p.kind === "star_bg") {
        // Gentle twinkling deep-space star / warm lantern dot
        var tw = 0.55 + 0.45 * Math.sin(p.phase);
        if (p.x > fxW + 10) p.x = -8;
        if (p.x < -10) p.x = fxW + 8;
        if (p.y < -16) p.y = fxH + 10;
        if (p.y > fxH + 16) p.y = -10;
        addDot(p.color, p.x, p.y, p.size * tw);
      } else if (p.kind === "bubble") {
        // Rising luminous champagne / water / Valentine bubble
        if (p.y < -30) { p.active = false; continue; }
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(0.68, ratio * 0.8);
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 1.4;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.fillStyle = "#ffffff";
        fxCtx.beginPath();
        fxCtx.arc(p.x - p.size * 0.32, p.y - p.size * 0.32, Math.max(1, p.size * 0.22), 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      } else if (p.kind === "dendrite") {
        // Detailed hexagonal ice crystal (3 geometric variants)
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(0.88, ratio * 1.3);
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 1.35;
        drawDendriteCrystal(fxCtx, p.size, p.variant);
        fxCtx.restore();
      } else if (p.kind === "petal") {
        // Sakura curved petal (0), full 5-petal blossom (1), or soft glowing firefly orb (2)
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(0.9, ratio * 1.35);
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        if (p.variant === 0) {
          fxCtx.scale(1, 0.45 + Math.abs(Math.cos(p.phase)) * 0.55);
          fxCtx.fillStyle = p.color;
          fxCtx.beginPath();
          fxCtx.moveTo(0, -p.size);
          fxCtx.bezierCurveTo(p.size * 0.9, -p.size * 0.45, p.size * 0.7, p.size * 0.8, 0, p.size);
          fxCtx.bezierCurveTo(-p.size * 0.7, p.size * 0.8, -p.size * 0.9, -p.size * 0.45, 0, -p.size);
          fxCtx.fill();
        } else if (p.variant === 1) {
          fxCtx.fillStyle = p.color;
          for (var fp = 0; fp < 5; fp++) {
            var fa = (Math.PI * 2 / 5) * fp;
            fxCtx.beginPath();
            fxCtx.ellipse(Math.cos(fa) * p.size * 0.52, Math.sin(fa) * p.size * 0.52, p.size * 0.48, p.size * 0.28, fa, 0, Math.PI * 2);
            fxCtx.fill();
          }
          fxCtx.fillStyle = "#ffe600";
          fxCtx.beginPath();
          fxCtx.arc(0, 0, p.size * 0.22, 0, Math.PI * 2);
          fxCtx.fill();
        } else {
          fxCtx.fillStyle = p.color;
          fxCtx.beginPath();
          fxCtx.arc(0, 0, p.size * (0.65 + 0.35 * Math.sin(p.phase * 2)), 0, Math.PI * 2);
          fxCtx.fill();
        }
        fxCtx.restore();
      } else if (p.kind === "egg_pattern") {
        if (p.hatch && p.vy > 0.2 && ratio < 0.65) {
          p.hatch = false;
          // Gentle mid-air hatch into daisies & pastel stars!
          for (var he = 0; he < 10; he++) {
            var ha = (Math.PI * 2 / 10) * he;
            pushFx({
              kind: he % 2 === 0 ? "petal" : "confetti",
              variant: 1, shape: 3,
              x: p.x, y: p.y,
              vx: Math.cos(ha) * (1.2 + Math.random() * 0.9),
              vy: Math.sin(ha) * (1.2 + Math.random() * 0.9) - 0.5,
              gravity: 0.012, drag: 0.988, sway: 0.3,
              size: 7 + Math.random() * 3,
              color: he % 2 === 0 ? "#ffffff" : p.color,
              life: 3.6, maxLife: 3.6, holiday: true,
            });
          }
          p.active = false;
          continue;
        }
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(0.95, ratio * 1.4);
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        drawPaintedEgg(fxCtx, p.size, p.color, p.color2, p.variant);
        fxCtx.restore();
      } else if (p.kind === "butterfly") {
        var wing = 0.28 + Math.abs(Math.sin(p.phase * 2.2)) * 0.72;
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(0.92, ratio * 1.4);
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(Math.sin(p.phase * 0.5) * 0.22);
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.ellipse(-p.size * 0.45 * wing, -p.size * 0.2, p.size * 0.5 * wing, p.size * 0.36, -0.3, 0, Math.PI * 2);
        fxCtx.ellipse(p.size * 0.45 * wing, -p.size * 0.2, p.size * 0.5 * wing, p.size * 0.36, 0.3, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.fillStyle = p.color2;
        fxCtx.beginPath();
        fxCtx.ellipse(-p.size * 0.34 * wing, p.size * 0.28, p.size * 0.35 * wing, p.size * 0.26, 0.3, 0, Math.PI * 2);
        fxCtx.ellipse(p.size * 0.34 * wing, p.size * 0.28, p.size * 0.35 * wing, p.size * 0.26, -0.3, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      } else if (p.kind === "heart_vec") {
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(0.9, ratio * 1.3);
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        var hs = p.size;
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 2;
        fxCtx.beginPath();
        fxCtx.moveTo(0, hs * 0.35);
        fxCtx.bezierCurveTo(-hs, -hs * 0.2, -hs * 0.85, -hs, 0, -hs * 0.42);
        fxCtx.bezierCurveTo(hs * 0.85, -hs, hs, -hs * 0.2, 0, hs * 0.35);
        fxCtx.stroke();
        if (p.variant === 1) {
          fxCtx.fillStyle = p.color;
          fxCtx.globalAlpha = Math.min(0.35, ratio * 0.45);
          fxCtx.fill();
        }
        fxCtx.restore();
      } else if (p.kind === "wire_cube") {
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(0.75, ratio * 1.2);
        fxCtx.translate(p.x, p.y);
        drawWireCube(fxCtx, p.size, p.rot, p.color);
        fxCtx.restore();
      } else if (p.kind === "leaf") {
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(0.88, ratio * 1.3);
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.scale(1, 0.55 + Math.abs(Math.cos(p.phase)) * 0.45);
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.moveTo(0, -p.size);
        fxCtx.lineTo(p.size * 0.65, -p.size * 0.2);
        fxCtx.lineTo(p.size * 0.35, p.size * 0.55);
        fxCtx.lineTo(0, p.size);
        fxCtx.lineTo(-p.size * 0.35, p.size * 0.55);
        fxCtx.lineTo(-p.size * 0.65, -p.size * 0.2);
        fxCtx.closePath();
        fxCtx.fill();
        fxCtx.restore();
      } else if (p.kind === "streamer") {
        var sx1 = p.x + Math.sin(p.phase) * 14;
        var sy1 = p.y - 18;
        var sx2 = p.x + Math.sin(p.phase + 1.4) * 16;
        var sy2 = p.y + 18;
        addStreak(p.color, sx1, sy1, sx2, sy2);
      } else if (p.kind === "confetti") {
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(1, ratio * 1.5) * alphaScale;
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.fillStyle = p.color;
        if (p.shape === 0) {
          // 3D tumbling rectangle
          fxCtx.scale(1, 0.3 + Math.abs(Math.cos(p.phase * 1.6)) * 0.7);
          fxCtx.fillRect(-p.size * 0.65, -p.size * 0.36, p.size * 1.3, p.size * 0.72);
        } else if (p.shape === 1) {
          // Soft circle disc
          fxCtx.beginPath();
          fxCtx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
          fxCtx.fill();
        } else if (p.shape === 2) {
          // Diamond
          fxCtx.beginPath();
          fxCtx.moveTo(0, -p.size * 0.65);
          fxCtx.lineTo(p.size * 0.5, 0);
          fxCtx.lineTo(0, p.size * 0.65);
          fxCtx.lineTo(-p.size * 0.5, 0);
          fxCtx.closePath();
          fxCtx.fill();
        } else if (p.shape === 3) {
          // 4-point sparkle star
          fxCtx.beginPath();
          for (var st = 0; st < 8; st++) {
            var sr = st % 2 === 0 ? p.size * 0.72 : p.size * 0.25;
            var sa2 = (Math.PI / 4) * st;
            if (st === 0) fxCtx.moveTo(Math.cos(sa2) * sr, Math.sin(sa2) * sr);
            else fxCtx.lineTo(Math.cos(sa2) * sr, Math.sin(sa2) * sr);
          }
          fxCtx.closePath();
          fxCtx.fill();
        } else {
          // Mini-mask / bow-tie ribbon
          fxCtx.beginPath();
          fxCtx.moveTo(-p.size * 0.75, -p.size * 0.38);
          fxCtx.lineTo(p.size * 0.75, p.size * 0.38);
          fxCtx.lineTo(p.size * 0.75, -p.size * 0.38);
          fxCtx.lineTo(-p.size * 0.75, p.size * 0.38);
          fxCtx.closePath();
          fxCtx.fill();
        }
        fxCtx.restore();
      } else if (p.kind === "emoji" && p.sprite) {
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(1, ratio * 1.55) * alphaScale;
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        var dw = p.size;
        var dh = p.sprite.width !== p.sprite.height ? p.size * (p.sprite.height / p.sprite.width) : p.size;
        fxCtx.drawImage(p.sprite, -dw * 0.5, -dh * 0.5, dw, dh);
        fxCtx.restore();
      } else if (p.kind === "icon" && p.img && p.img.complete && p.img.naturalWidth > 0) {
        fxCtx.save();
        fxCtx.globalAlpha = Math.min(0.95, ratio * 1.5);
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.drawImage(p.img, -p.size * 0.5, -p.size * 0.5, p.size, p.size);
        fxCtx.restore();
      }
    }

    // ---- 3) Dual-Stroke Vector Neon Batching (2 fast ctx.stroke() per color bucket!) ----
    fxCtx.lineCap = "round";
    for (var colKey in streakBuckets) {
      var arr = streakBuckets[colKey];
      if (!arr.length) continue;
      fxCtx.strokeStyle = colKey;
      // Outer neon halo pass
      fxCtx.globalAlpha = 0.45;
      fxCtx.lineWidth = 4.2;
      fxCtx.beginPath();
      for (var bi = 0; bi < arr.length; bi += 4) {
        fxCtx.moveTo(arr[bi], arr[bi + 1]);
        fxCtx.lineTo(arr[bi + 2], arr[bi + 3]);
      }
      fxCtx.stroke();
      // Crisp luminous core pass
      fxCtx.globalAlpha = 0.95;
      fxCtx.lineWidth = 1.6;
      fxCtx.beginPath();
      for (var bj = 0; bj < arr.length; bj += 4) {
        fxCtx.moveTo(arr[bj], arr[bj + 1]);
        fxCtx.lineTo(arr[bj + 2], arr[bj + 3]);
      }
      fxCtx.stroke();
    }

    // ---- 4) Batched Crisp Glowing Dots ----
    fxCtx.globalAlpha = 0.92;
    for (var dKey in dotBuckets) {
      var dArr = dotBuckets[dKey];
      if (!dArr.length) continue;
      fxCtx.fillStyle = dKey;
      fxCtx.beginPath();
      for (var di = 0; di < dArr.length; di += 3) {
        var dxp = dArr[di];
        var dyp = dArr[di + 1];
        var dr = dArr[di + 2];
        fxCtx.moveTo(dxp + dr, dyp);
        fxCtx.arc(dxp, dyp, dr, 0, Math.PI * 2);
      }
      fxCtx.fill();
    }
    fxCtx.globalAlpha = 1;

    activeFxCount = alive;
    activeActorCount = aliveActors;
    if (alive > 0 || aliveActors > 0) {
      fxRaf = window.requestAnimationFrame(tickFx);
    } else {
      fxRaf = null;
      lastFxTime = 0;
    }
  }

  // ---- Shared Burst & Firework Generators (Silky Long Hang-Time Physics) ----
  function spawnHeartBurst(cx, cy) {
    var colors = ["#ff2a85", "#ff85b3", "#ffd700", "#ffffff"];
    for (var i = 0; i < 34; i++) {
      var t = (Math.PI * 2 / 34) * i;
      var hx = 16 * Math.pow(Math.sin(t), 3);
      var hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pushFx({
        kind: "spark", x: cx, y: cy,
        vx: hx * 0.2, vy: hy * 0.2,
        gravity: 0.008, drag: 0.96, twinkle: i % 3 === 0,
        color: colors[i % colors.length],
        life: 3.4 + Math.random() * 0.8, maxLife: 4.2, holiday: true,
      });
    }
    pushFx({ kind: "shockwave", x: cx, y: cy, radius: 10, maxRadius: 150, color: "#ff4d8d", life: 1.4, maxLife: 1.4, holiday: true });
  }

  function spawnPirateBurst(cx, cy) {
    var glyphs = ["🪙", "💰", "💎", "🧭", "⚓", "🗺️", "💀"];
    for (var i = 0; i < 16; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 1.4 + Math.random() * 2.2;
      pushFx({
        kind: "emoji",
        sprite: getEmojiSprite(glyphs[i % glyphs.length]),
        x: cx, y: cy,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
        gravity: 0.022, drag: 0.985, sway: 0.25,
        size: 24 + Math.random() * 10,
        vrot: (Math.random() - 0.5) * 0.035,
        bounces: 1, mouseSlap: true,
        life: 4.6 + Math.random() * 1.4, maxLife: 6.0, holiday: true,
      });
    }
    for (var s = 0; s < 22; s++) {
      var sa = (Math.PI * 2 / 22) * s;
      pushFx({
        kind: "spark", x: cx, y: cy,
        vx: Math.cos(sa) * 3.0, vy: Math.sin(sa) * 3.0,
        gravity: 0.014, drag: 0.955,
        color: s % 2 === 0 ? "#f59e0b" : "#14b8a6",
        life: 2.6, maxLife: 2.6, holiday: true,
      });
    }
    pushFx({ kind: "shockwave", x: cx, y: cy, radius: 8, maxRadius: 135, color: "#f59e0b", life: 1.3, maxLife: 1.3, holiday: true });
  }

  function spawnPhysicsFountain(originX, originY) {
    var emojis = ["🍌", "💨", "👑", "🔥", "⚡", "🎉", "🤯", "🃏"];
    var icons = (window.FAPESOFT_APPS || []).slice(0, 12);
    for (var i = 0; i < 24; i++) {
      var angle = -Math.PI * 0.14 - Math.random() * Math.PI * 0.72;
      var speed = 4.5 + Math.random() * 5.2;
      var useIcon = i % 4 === 0 && icons.length > 0;
      if (useIcon) {
        var app = icons[Math.floor(Math.random() * icons.length)];
        pushFx({
          kind: "icon", img: getCachedIcon(app.icon),
          x: originX + (Math.random() - 0.5) * 28, y: originY,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          gravity: 0.14, drag: 0.992, size: 34,
          vrot: (Math.random() - 0.5) * 0.08,
          bounces: 3, mouseSlap: true, life: 4.4, maxLife: 4.4, holiday: false,
        });
      } else {
        pushFx({
          kind: "emoji", sprite: getEmojiSprite(emojis[Math.floor(Math.random() * emojis.length)]),
          x: originX + (Math.random() - 0.5) * 28, y: originY,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          gravity: 0.13, drag: 0.992, size: 28 + Math.random() * 10,
          vrot: (Math.random() - 0.5) * 0.09,
          bounces: 3, mouseSlap: true, life: 4.4, maxLife: 4.4, holiday: false,
        });
      }
    }
  }

  function spawnConfettiBurst(cx, cy, count, customColors) {
    var colors = customColors || ["#c8ff00", "#00f0ff", "#ff2a85", "#ffb800", "#7c3aed", "#ffffff"];
    var n = Math.min(count || 48, 85);
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = 1.4 + Math.random() * 3.4;
      pushFx({
        kind: "confetti", shape: i % 5,
        x: cx, y: cy,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.3,
        gravity: 0.02, drag: 0.986, sway: 0.42, swaySpeed: 0.032,
        size: 7 + Math.random() * 6,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.045,
        life: 5.0 + Math.random() * 2.5, maxLife: 7.5, holiday: false,
      });
    }
  }

  function spawnLaserSparks(x, y, count) {
    var colors = ["#c8ff00", "#00f0ff", "#ff2a85", "#ffffff"];
    var n = Math.min(count || 16, 28);
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = 1.8 + Math.random() * 3.6;
      pushFx({
        kind: "spark", x: x, y: y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        gravity: 0.03, drag: 0.96,
        color: colors[i % colors.length],
        life: 1.4 + Math.random() * 0.5, maxLife: 1.9, holiday: false,
      });
    }
  }

  function spawnShockwave(x, y, color, count) {
    var rings = count || 2;
    for (var i = 0; i < rings; i++) {
      pushFx({
        kind: "shockwave", x: x, y: y,
        radius: 10 + i * 16, maxRadius: 155 + i * 55,
        color: color || "#00f0ff", life: 1.4, maxLife: 1.4, holiday: false,
      });
    }
  }

  function spawnDiscoLasers() {
    var colors = ["#c8ff00", "#00f0ff", "#ff2a85", "#ffb800", "#7c3aed"];
    for (var i = 0; i < 4; i++) {
      var fromLeft = i % 2 === 0;
      pushFx({
        kind: "laser",
        x: fromLeft ? 0 : fxW, y: 70 + Math.random() * 140,
        vx: (fromLeft ? 1 : -1) * (10 + Math.random() * 6),
        vy: 3 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.1, maxLife: 1.1, holiday: false,
      });
    }
  }

  // 6 Majestic New Year Firework Varieties (Strong Air Drag 0.955 + Gentle Gravity + 3.2-4.5s Hang-Time!)
  function spawnVectorFirework(cx, cy, forcedVariant, forceAudio, isBurst) {
    var burstFlag = !!isBurst;
    var variants = ["weeping_willow", "double_peony", "brocade_crown", "crossette", "palm_comet", "ring_star"];
    var variant = forcedVariant || variants[Math.floor(Math.random() * variants.length)];
    var palettes = [
      ["#ffd700", "#fff3b0", "#ff9e00"],
      ["#00f0ff", "#ff2a85", "#ffffff"],
      ["#c8ff00", "#00f0ff", "#ffd700"],
      ["#ff2a85", "#a855f7", "#ffe57f"],
      ["#38bdf8", "#ffd700", "#f472b6"],
    ];
    var pal = palettes[Math.floor(Math.random() * palettes.length)];
    SFX.fireworkPop(!!forceAudio);

    // Delicate dual expanding shockwave
    pushFx({ kind: "shockwave", x: cx, y: cy, radius: 8, maxRadius: 210, color: pal[0], life: 1.6, maxLife: 1.6, holiday: true });
    pushFx({ kind: "shockwave", x: cx, y: cy, radius: 4, maxRadius: 115, color: "#ffffff", life: 1.1, maxLife: 1.1, holiday: true });

    if (variant === "weeping_willow") {
      // 1) Weeping Golden Willow: long golden weeping arcs hanging 3.8 - 4.6s
      for (var w = 0; w < 62; w++) {
        var wa = (Math.PI * 2 / 62) * w + (Math.random() - 0.5) * 0.08;
        var ws = 3.8 + Math.random() * 4.4;
        pushFx({
          kind: "spark", x: cx, y: cy,
          vx: Math.cos(wa) * ws, vy: Math.sin(wa) * ws - 0.4,
          gravity: 0.022, drag: 0.956, twinkle: w % 3 === 0,
          color: w % 5 === 0 ? "#fff3b0" : "#ffd700", size: 7,
          life: 3.8 + Math.random() * 0.8, maxLife: 4.6, holiday: true, isBurst: burstFlag,
        });
      }
    } else if (variant === "double_peony") {
      // 2) Double Pastel/Neon Peony: slow concentric inner Cyan + outer Magenta rings (3.3 - 4.2s)
      for (var p1 = 0; p1 < 44; p1++) {
        var a1 = (Math.PI * 2 / 44) * p1;
        var s1 = 6.2 + (Math.random() - 0.5) * 0.7;
        pushFx({
          kind: "spark", x: cx, y: cy,
          vx: Math.cos(a1) * s1, vy: Math.sin(a1) * s1,
          gravity: 0.014, drag: 0.954, twinkle: p1 % 4 === 0,
          color: "#ff2a85", size: 6.5,
          life: 3.4 + Math.random() * 0.7, maxLife: 4.1, holiday: true, isBurst: burstFlag,
        });
      }
      for (var p2 = 0; p2 < 28; p2++) {
        var a2 = (Math.PI * 2 / 28) * p2 + 0.1;
        var s2 = 3.5 + (Math.random() - 0.5) * 0.5;
        pushFx({
          kind: "spark", x: cx, y: cy,
          vx: Math.cos(a2) * s2, vy: Math.sin(a2) * s2,
          gravity: 0.012, drag: 0.955, twinkle: true,
          color: "#00f0ff", size: 6,
          life: 3.2 + Math.random() * 0.6, maxLife: 3.8, holiday: true, isBurst: burstFlag,
        });
      }
    } else if (variant === "brocade_crown") {
      // 3) Brocade Crown with Twinkle Tips (3.6 - 4.5s)
      for (var b = 0; b < 56; b++) {
        var ba = (Math.PI * 2 / 56) * b;
        var bs = 4.6 + Math.random() * 3.2;
        pushFx({
          kind: "spark", x: cx, y: cy,
          vx: Math.cos(ba) * bs, vy: Math.sin(ba) * bs - 0.25,
          gravity: 0.018, drag: 0.955, twinkle: true,
          color: b % 2 === 0 ? "#ffd700" : "#ff9e00", size: 7,
          life: 3.6 + Math.random() * 0.9, maxLife: 4.5, holiday: true, isBurst: burstFlag,
        });
      }
    } else if (variant === "crossette") {
      // 4) Splitting Crossette: 6 thick calm comets splitting into 4-way cross blooms
      for (var c = 0; c < 6; c++) {
        var ca = (Math.PI * 2 / 6) * c + Math.random() * 0.2;
        var cs = 5.4 + Math.random() * 1.1;
        pushFx({
          kind: "spark", x: cx, y: cy,
          vx: Math.cos(ca) * cs, vy: Math.sin(ca) * cs,
          gravity: 0.015, drag: 0.96, split: true, rot: ca,
          color: pal[c % pal.length], size: 8.5,
          life: 2.2 + Math.random() * 0.35, maxLife: 2.55, holiday: true, isBurst: burstFlag,
        });
      }
      for (var ci = 0; ci < 20; ci++) {
        var cia = (Math.PI * 2 / 20) * ci;
        pushFx({
          kind: "spark", x: cx, y: cy,
          vx: Math.cos(cia) * 2.4, vy: Math.sin(cia) * 2.4,
          gravity: 0.012, drag: 0.955, twinkle: true,
          color: "#ffffff", size: 5.5,
          life: 3.1, maxLife: 3.1, holiday: true, isBurst: burstFlag,
        });
      }
    } else if (variant === "palm_comet") {
      // 5) Palm Tree Comet: 6 thick curved golden palm fronds + glowing stem
      for (var f = 0; f < 6; f++) {
        var fa = (Math.PI * 2 / 6) * f - Math.PI * 0.5;
        for (var sub = 0; sub < 6; sub++) {
          var fs = 3.2 + sub * 0.72;
          pushFx({
            kind: "spark", x: cx, y: cy,
            vx: Math.cos(fa) * fs, vy: Math.sin(fa) * fs - 0.5,
            gravity: 0.024, drag: 0.958, twinkle: sub >= 4,
            color: sub === 5 ? "#ffffff" : "#ffd700", size: 7.5,
            life: 3.4 + sub * 0.14, maxLife: 4.3, holiday: true, isBurst: burstFlag,
          });
        }
      }
      // Rising trunk embers
      for (var tr = 0; tr < 8; tr++) {
        pushFx({
          kind: "spark", x: cx + (Math.random() - 0.5) * 6, y: cy + tr * 14,
          vx: (Math.random() - 0.5) * 0.2, vy: 0.35,
          gravity: 0.01, drag: 0.97, twinkle: true,
          color: "#ff9e00", size: 6, life: 2.8, maxLife: 2.8, holiday: true, isBurst: burstFlag,
        });
      }
    } else {
      // 6) Ring & Star Shell: tilted 3D neon ellipse + central 5-point star
      var tilt = (Math.random() - 0.5) * 0.7;
      var ct = Math.cos(tilt);
      var st = Math.sin(tilt);
      for (var r = 0; r < 34; r++) {
        var ra = (Math.PI * 2 / 34) * r;
        var ex = Math.cos(ra) * 6.4;
        var ey = Math.sin(ra) * 2.5;
        pushFx({
          kind: "spark", x: cx, y: cy,
          vx: ex * ct - ey * st, vy: ex * st + ey * ct,
          gravity: 0.012, drag: 0.955, twinkle: r % 3 === 0,
          color: pal[0], size: 6.5,
          life: 3.5 + Math.random() * 0.6, maxLife: 4.1, holiday: true, isBurst: burstFlag,
        });
      }
      for (var s = 0; s < 30; s++) {
        var sa3 = (Math.PI * 2 / 30) * s;
        var starR = (s % 6 === 0) ? 4.4 : 2.3;
        pushFx({
          kind: "spark", x: cx, y: cy,
          vx: Math.cos(sa3) * starR, vy: Math.sin(sa3) * starR,
          gravity: 0.012, drag: 0.955, twinkle: true,
          color: pal[1], size: 6,
          life: 3.3 + Math.random() * 0.5, maxLife: 3.8, holiday: true, isBurst: burstFlag,
        });
      }
    }
  }

  function launchFireworkRocket(targetX, targetY, variant, forceAudio, isBurst) {
    var startX = targetX !== undefined ? targetX + (Math.random() - 0.5) * 70 : fxW * (0.1 + Math.random() * 0.8);
    var destY = targetY !== undefined ? targetY : fxH * (0.13 + Math.random() * 0.28);
    var startY = fxH + 14;
    // Calibrated slow rise taking ~1.35 - 1.65 seconds!
    var riseSec = 1.35 + Math.random() * 0.35;
    var grav = 0.025;
    var frames = riseSec * 60;
    var reqVy = -((startY - destY) / frames + 0.5 * grav * frames);
    var reqVx = targetX !== undefined ? (targetX - startX) / frames : (Math.random() - 0.5) * 0.45;
    SFX.fireworkLaunch(!!forceAudio);
    pushFx({
      kind: "rocket", x: startX, y: startY,
      vx: reqVx, vy: reqVy, gravity: grav, drag: 0.998,
      targetY: destY, color: "#ffd700", variant: variant || "",
      forceAudio: !!forceAudio, isBurst: !!isBurst, life: riseSec + 0.6, maxLife: riseSec + 0.6, holiday: true,
    });
  }

  function launchGrandFinaleVolley(forceAudio) {
    // Choreographed majestic 4-rocket fan staggered gently by 280ms
    var positions = [0.16, 0.38, 0.62, 0.84];
    var variants = ["weeping_willow", "double_peony", "palm_comet", "brocade_crown", "crossette", "ring_star"];
    var offset = Math.floor(Math.random() * variants.length);
    positions.forEach(function (pct, idx) {
      window.setTimeout(function () {
        if (document.hidden) return;
        launchFireworkRocket(
          fxW * pct + (Math.random() - 0.5) * 40,
          fxH * (0.14 + (idx % 2) * 0.1 + Math.random() * 0.06),
          variants[(idx + offset) % variants.length],
          forceAudio && idx < 2
        );
      }, idx * 280);
    });
    // Gentle slow-drifting metallic champagne confetti
    window.setTimeout(function () {
      if (document.hidden) return;
      for (var c = 0; c < 28; c++) {
        pushFx({
          kind: "confetti", shape: c % 4,
          x: Math.random() * fxW, y: -15 - Math.random() * 70,
          vx: (Math.random() - 0.5) * 0.45, vy: 0.55 + Math.random() * 0.55,
          gravity: 0.002, drag: 0.996, sway: 0.48, swaySpeed: 0.025,
          size: 7 + Math.random() * 5,
          color: c % 3 === 0 ? "#ffd700" : (c % 3 === 1 ? "#e2e8f0" : "#00f0ff"),
          rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.03,
          life: 7.5 + Math.random() * 2.0, maxLife: 9.5, holiday: true,
        });
      }
    }, 850);
  }

  function spawnGoldenBananaRain() {
    var glyphs = ["🍌", "👑", "🏆", "✨", "🪙"];
    for (var i = 0; i < 36; i++) {
      pushFx({
        kind: "emoji", sprite: getEmojiSprite(glyphs[i % glyphs.length]),
        x: Math.random() * fxW, y: -30 - Math.random() * 260,
        vx: (Math.random() - 0.5) * 0.7, vy: 1.0 + Math.random() * 1.1,
        gravity: 0.015, drag: 0.994, sway: 0.4,
        size: 28 + Math.random() * 12,
        vrot: (Math.random() - 0.5) * 0.04,
        bounces: 2, mouseSlap: true, life: 6.5, maxLife: 6.5, holiday: false,
      });
    }
  }

  // =========================================================================
  // 4. Kinetic Falling & Bouncing Typography + RGB Cyber-Scramble Brand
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
    var floorY = Math.max(46, Math.min(92, rect.height * 0.95));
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

  document.querySelectorAll('.kinetic-drop-title[data-kinetic="true"]').forEach(function (el) {
    splitKineticTitle(el);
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

  // RGB Cyber-Scramble Glitch on Fapesoft brand (Compact Strip + Navbar)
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
  // 5. Multi-App Talking Mascot System (12 Real Apps, 36 Quips, Anti-Repeat 3)
  // =========================================================================
  var MASCOT_QUIPS = [
    {
      slug: "are_you_a_banana",
      name: "Are you a banana?",
      badge: "🍌 POTASSIUM LAB",
      color: "#c8ff00",
      lines: [
        "DNA scan complete: 96.4% Cavendish Banana. Please avoid blenders immediately.",
        "Warning: Pressing forbidden footer buttons is a textbook banana symptom.",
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
      slug: "sarky",
      name: "Sarky: Quotes & Friends Widget",
      badge: "🔥 SARKY REALITY CHECK",
      color: "#ff2a85",
      lines: [
        "Sarky Daily Truth: You ignore red flags in real life just like you ignored that button.",
        "Plot twist: Even your browser tab just side-eyed that click. Get Sarky for more.",
        "Stoic wisdom meets brutal sarcasm — pin Sarky to your home screen with friends.",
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
        "Your Aura color is currently 'Pressed the Secret Footer Button Anyway'.",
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
        "Trivia check: What's worth more than pressing hidden buttons? Winning Cash Quiz!",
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
        "Compatibility Scan: You + Hidden Warning Buttons = 100% True Love!",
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

  function showSpecificMascot(slug, customLine, customBadge) {
    if (!roastToast || !roastMsg) return;
    var picked = MASCOT_QUIPS[0];
    for (var i = 0; i < MASCOT_QUIPS.length; i++) {
      if (MASCOT_QUIPS[i].slug === slug) {
        picked = MASCOT_QUIPS[i];
        break;
      }
    }
    var line = customLine || picked.lines[Math.floor(Math.random() * picked.lines.length)];
    roastToast.style.setProperty("--toast-accent", picked.color);
    if (roastIcon) roastIcon.src = "/assets/apps/" + picked.slug + "/icon_sm.webp";
    if (roastBadge) roastBadge.textContent = customBadge || picked.badge;
    if (roastAppName) roastAppName.textContent = picked.name;
    if (roastLink) {
      roastLink.href = "/app/" + picked.slug + "/";
      roastLink.textContent = "Open " + picked.name + " →";
    }
    roastToast.classList.add("open");
    clearInterval(typewriterTimer);
    roastMsg.textContent = line;
  }

  if (roastClose && roastToast) {
    roastClose.addEventListener("click", function () {
      clearInterval(typewriterTimer);
      roastToast.classList.remove("open");
    });
  }

  // =========================================================================
  // 6. Scattered Easter Eggs: Footer Chaos Button, Double-Click Icons,
  //    5 Logo Clicks & Keyboard Codes (banana / fart / chaos / Konami Code)
  // =========================================================================
  var chaosBtn = document.getElementById("chaosBtn");
  var chaosCountEl = document.getElementById("chaosCount");
  var comboMeter = document.getElementById("comboMeter");
  var exitOverdriveBtn = document.getElementById("exitOverdriveBtn");
  var restoreGravityBtn = document.getElementById("restoreGravityBtn");
  var hackOverlay = document.getElementById("hackOverlay");
  var heroGlitch = document.getElementById("heroGlitch");
  var achievementToast = document.getElementById("achievementToast");
  var achievementTitle = document.getElementById("achievementTitle");

  var chaosClicks = 0;
  var comboStreak = 0;
  var comboResetTimer = null;
  var gravityTimer = null;
  var blackholeTimer = null;
  var discoTimer = null;
  var discoLaserInterval = null;
  var hackTimer = null;
  var achTimer = null;

  function showAchievement(titleText) {
    SFX.achievement();
    if (achievementTitle && titleText) achievementTitle.textContent = titleText;
    if (achievementToast) {
      achievementToast.classList.add("open");
      clearTimeout(achTimer);
      achTimer = setTimeout(function () {
        achievementToast.classList.remove("open");
      }, 5200);
    }
  }

  function updateComboMeter() {
    comboStreak += 1;
    clearTimeout(comboResetTimer);
    comboResetTimer = setTimeout(function () {
      comboStreak = 0;
      if (comboMeter) comboMeter.className = "combo-meter combo-meter-sm notranslate";
    }, 3400);

    if (!comboMeter || comboStreak < 2) return;
    comboMeter.className = "combo-meter combo-meter-sm active notranslate";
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

  function triggerSeismicBass() {
    SFX.prankBass();
    document.body.classList.remove("seismic-shake");
    void document.body.offsetWidth;
    document.body.classList.add("seismic-shake");
    if (heroGlitch) runBrandScramble(heroGlitch);
    showTalkingMascot();
    setTimeout(function () {
      document.body.classList.remove("seismic-shake");
    }, 480);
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

  function unlockBananaOverlord() {
    showAchievement("SUPREME BANANA OVERLORD");
    spawnGoldenBananaRain();
  }

  function unlockKonamiChaos() {
    showAchievement("KONAMI CHAOS MASTER");
    triggerCyberDisco();
    spawnPhysicsFountain(fxW * 0.5, fxH * 0.72);
  }

  if (exitOverdriveBtn) {
    exitOverdriveBtn.addEventListener("click", function () { setOverdrive(false); SFX.boing(); });
  }
  if (restoreGravityBtn) {
    restoreGravityBtn.addEventListener("click", function () { setZeroGravity(false); SFX.boing(); });
  }

  document.addEventListener("click", function (e) {
    if (document.body.classList.contains("overdrive-mode")) {
      spawnLaserSparks(e.clientX, e.clientY, 14);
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
      var oy = Math.min(rect.top, fxH - 60);

      if (gagIdx === 0) {
        SFX.boing();
        spawnPhysicsFountain(ox, oy);
        showTalkingMascot();
      } else if (gagIdx === 1) {
        triggerSeismicBass();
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

  // Double-click any App Icon -> Neon Spark Burst + Arcade Coin Sound!
  document.querySelectorAll(".app-dblclick-icon").forEach(function (iconEl) {
    var hostLink = iconEl.closest("a");
    var target = hostLink || iconEl;
    target.addEventListener("dblclick", function (e) {
      e.preventDefault();
      var rect = iconEl.getBoundingClientRect();
      var cx = rect.left + rect.width * 0.5;
      var cy = rect.top + rect.height * 0.5;
      iconEl.classList.remove("icon-pop");
      void iconEl.offsetWidth;
      iconEl.classList.add("icon-pop");
      SFX.coin(true);
      spawnLaserSparks(cx, cy, 18);
      spawnShockwave(cx, cy, "#c8ff00", 2);
      setTimeout(function () {
        iconEl.classList.remove("icon-pop");
      }, 460);
    });
  });

  // 5 Rapid Clicks on Navbar Logo -> Banana Overlord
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

  // Keyboard Secret Codes: "banana", "fart", "chaos", and Konami Code!
  var keyBuffer = "";
  var KONAMI_SEQ = [
    "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
    "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"
  ];
  var konamiIdx = 0;

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && slotModal && slotModal.classList.contains("open")) closeSlotModal();
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    // Check Konami Code sequence
    var expected = KONAMI_SEQ[konamiIdx];
    var pressed = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (pressed === expected) {
      konamiIdx += 1;
      if (konamiIdx === KONAMI_SEQ.length) {
        konamiIdx = 0;
        unlockKonamiChaos();
      }
    } else {
      konamiIdx = pressed === KONAMI_SEQ[0] ? 1 : 0;
    }

    // Check typed word codes
    if (e.key && e.key.length === 1) {
      keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-10);
      if (keyBuffer.indexOf("banana") !== -1) {
        keyBuffer = "";
        unlockBananaOverlord();
      } else if (keyBuffer.indexOf("fart") !== -1) {
        keyBuffer = "";
        triggerSeismicBass();
      } else if (keyBuffer.indexOf("chaos") !== -1) {
        keyBuffer = "";
        var nextOv = !document.body.classList.contains("overdrive-mode");
        setOverdrive(nextOv);
        SFX.laser();
        spawnConfettiBurst(fxW * 0.5, fxH * 0.35, 40);
      }
    }
  });

  // =========================================================================
  // 7. Arcade Slot Machine (🎰 Random App button in filter bar)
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
  // 8. Pure English Default + Explicit-Only Full-Page Google Translate
  // =========================================================================
  var SUPPORTED_LANGS = ["en", "it", "es", "fr", "de", "pt", "ja", "ko"];
  var langSelect = document.getElementById("langSelect");
  var gtLoaded = false;

  // Remove any legacy auto-detected language key from earlier site versions
  try {
    window.localStorage.removeItem("fapesoft_lang");
  } catch (e) {}

  function setGoogTransCookie(lang) {
    var domain = window.location.hostname;
    if (lang === "en") {
      var expire = "; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
      document.cookie = "googtrans=" + expire;
      if (domain && domain !== "localhost" && domain.indexOf(".") !== -1) {
        document.cookie = "googtrans=" + expire + "; domain=" + domain;
        document.cookie = "googtrans=" + expire + "; domain=." + domain;
      }
      return;
    }
    var val = "/en/" + lang;
    document.cookie = "googtrans=" + val + "; path=/";
    if (domain && domain !== "localhost" && domain.indexOf(".") !== -1) {
      document.cookie = "googtrans=" + val + "; path=/; domain=." + domain;
    }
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

  var activeLang = "en";
  try {
    var saved = window.localStorage.getItem("fapesoft_site_lang");
    if (saved && SUPPORTED_LANGS.indexOf(saved) !== -1) activeLang = saved;
  } catch (e) {}

  if (activeLang === "en") {
    // Strictly clear any residual Google Translate cookie so English is 100% pure
    setGoogTransCookie("en");
  } else {
    triggerGoogleTranslate(activeLang);
  }

  if (langSelect) {
    langSelect.value = activeLang;
    langSelect.addEventListener("change", function () {
      var chosen = langSelect.value;
      if (SUPPORTED_LANGS.indexOf(chosen) === -1) chosen = "en";
      try {
        window.localStorage.setItem("fapesoft_site_lang", chosen);
      } catch (e) {}
      if (chosen === "en") {
        setGoogTransCookie("en");
        if (gtLoaded) window.location.reload();
      } else {
        triggerGoogleTranslate(chosen);
      }
    });
  }

  // =========================================================================
  // 9. Mobile Nav, GPU Scroll Progress Bar & Back-to-Top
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

  // =========================================================================
  // 10. Zero-Lag Holographic Foil 3D Tilt (Cached rect on pointerenter ONLY!)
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
          if (e.target && e.target.closest && e.target.closest(".spotlight-carousel-wrap")) {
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
  // 11. Filters, Search, Drag-to-Scroll Carousels, HD Lightbox & Netlify Forms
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

  // =========================================================================
  // 12. Official 16-Event Seasonal Calendar Engine (Exact Dates + Time Machine)
  // =========================================================================
  function computeGregorianEaster(year) {
    var a = year % 19;
    var b = Math.floor(year / 100);
    var c = year % 100;
    var d = Math.floor(b / 4);
    var e = b % 4;
    var f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4);
    var k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var month = Math.floor((h + l - 7 * m + 114) / 31);
    var day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  function computeFourthFridayNov(year) {
    var nov1Day = new Date(year, 10, 1).getDay(); // 0=Sun..5=Fri
    var firstFri = 1 + ((5 - nov1Day + 7) % 7);
    return new Date(year, 10, firstFri + 21);
  }

  function detectHolidayForDate(now) {
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    var d = now.getDate();
    var todayMid = new Date(y, now.getMonth(), d).getTime();

    // 1. New Year's Party: Dec 27 - Jan 3 (8 days)
    if ((m === 12 && d >= 27) || (m === 1 && d <= 3)) return "new_year";

    // 2. Winter Frost: Jan 18 - Jan 24 (7 days)
    if (m === 1 && d >= 18 && d <= 24) return "winter_frost";

    // Movable Easter & Carnival (Gauss/Meeus)
    var easterMid = computeGregorianEaster(y).getTime();
    var diffEaster = Math.round((todayMid - easterMid) / 86400000);

    // 6. Easter Egg Hunt: Good Friday (Easter - 2) to Easter Monday (Easter + 1) — priority over St. Patrick on Mar 19-20 overlap
    if (diffEaster >= -2 && diffEaster <= 1) return "easter";

    // 4. Valentine's Day (Sarky Edition): Feb 11 - Feb 15 (5 days)
    if (m === 2 && d >= 11 && d <= 15) return "valentine";

    // 3. Carnival Party: Giovedì Grasso (Easter - 52) to Martedì Grasso (Easter - 47) (6 days)
    if (diffEaster >= -52 && diffEaster <= -47) return "carnival";

    // 5. St. Patrick's Week: Mar 14 - Mar 20 (7 days)
    if (m === 3 && d >= 14 && d <= 20) return "st_patrick";

    // 7. Sakura & Spring: Apr 22 - Apr 29 (8 days)
    if (m === 4 && d >= 22 && d <= 29) return "sakura_spring";

    // 8. Arcade Pixel Week: May 20 - May 27 (8 days)
    if (m === 5 && d >= 20 && d <= 27) return "arcade_pixel";

    // 9. Solstice Luna Park: Jun 19 - Jun 26 (8 days)
    if (m === 6 && d >= 19 && d <= 26) return "solstice_lunapark";

    // 10. Pirate Island: Jul 15 - Jul 22 (8 days)
    if (m === 7 && d >= 15 && d <= 22) return "pirate_island";

    // 11. Summer Beach Party: Aug 8 - Aug 20 (13 days)
    if (m === 8 && d >= 8 && d <= 20) return "summer";

    // 12. Back to School Party: Sep 8 - Sep 16 (9 days)
    if (m === 9 && d >= 8 && d <= 16) return "back_to_school";

    // 13. Cosmic Space Week: Oct 4 - Oct 10 (7 days)
    if (m === 10 && d >= 4 && d <= 10) return "cosmic_space";

    // 14. Halloween: Oct 25 - Nov 1 (8 days)
    if ((m === 10 && d >= 25) || (m === 11 && d === 1)) return "halloween";

    // 15. Black Friday & Cyber Monday: Wed before 4th Fri Nov (4thFri - 2) -> Mon after (4thFri + 3) (6 days)
    var bfMid = computeFourthFridayNov(y).getTime();
    var diffBf = Math.round((todayMid - bfMid) / 86400000);
    if (diffBf >= -2 && diffBf <= 3) return "black_friday";

    // 16. Christmas: Dec 15 - Dec 26 (12 days)
    if (m === 12 && d >= 15 && d <= 26) return "christmas";

    return "none";
  }

  // Clean, crisp non-overlapping side SVG badges for all 16 official events
  function getHolidayBadgeHtml(key) {
    var curDate = new Date();
    var nyBadgeLabel = curDate.getMonth() === 11 ? "NEW YEAR'S EVE" : "HAPPY NEW YEAR";
    var badges = {
      new_year:
        '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2L14.4 9.2L21.6 12L14.4 14.8L12 22L9.6 14.8L2.4 12L9.6 9.2L12 2Z" fill="#ffd700"/><circle cx="19" cy="5" r="2" fill="#00f0ff"/></svg><span>✦ ' + nyBadgeLabel + "</span>",
      winter_frost:
        '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2V22M2 12H22M4.9 4.9L19.1 19.1M19.1 4.9L4.9 19.1" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="3" fill="#e0f2fe"/></svg><span>FROST</span>',
      carnival:
        '<svg viewBox="0 0 24 18" fill="none"><path d="M1 8C3 2 9 2 12 6C15 2 21 2 23 8C22 14 16 16 12 12C8 16 2 14 1 8Z" fill="#ff1e90" stroke="#ffe600" stroke-width="1.5"/><circle cx="8" cy="8.5" r="2" fill="#05060b"/><circle cx="16" cy="8.5" r="2" fill="#05060b"/></svg><span>CARNIVAL</span>',
      valentine:
        '<svg viewBox="0 0 24 24" fill="none"><path d="M12 21L3.5 12.6C1.5 10.4 2 6.8 4.8 5.6C7.2 4.6 9.8 6 12 8.6C14.2 6 16.8 4.6 19.2 5.6C22 6.8 22.5 10.4 20.5 12.6L12 21Z" fill="#ff2a85"/><line x1="2" y1="19" x2="22" y2="4" stroke="#ffd700" stroke-width="1.8"/></svg><span>SARKY ♥</span>',
      st_patrick:
        '<svg viewBox="0 0 24 24" fill="none"><circle cx="9" cy="9" r="4" fill="#00ff88"/><circle cx="15" cy="9" r="4" fill="#00ff88"/><circle cx="12" cy="14" r="4" fill="#00ff88"/><path d="M12 15V22" stroke="#ffd700" stroke-width="2" stroke-linecap="round"/></svg><span>LUCKY</span>',
      easter:
        '<svg viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="13" rx="7" ry="9" fill="#ffe066" stroke="#ff7ac6" stroke-width="1.8"/><path d="M6 12L9 15L12 12L15 15L18 12" stroke="#72efdd" stroke-width="1.8"/></svg><span>EASTER</span>',
      sakura_spring:
        '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="6" r="4" fill="#ff7eb6"/><circle cx="18" cy="11" r="4" fill="#ff7eb6"/><circle cx="15.5" cy="18" r="4" fill="#ff7eb6"/><circle cx="8.5" cy="18" r="4" fill="#ff7eb6"/><circle cx="6" cy="11" r="4" fill="#ff7eb6"/><circle cx="12" cy="12.5" r="2.6" fill="#7ef9ff"/></svg><span>SAKURA</span>',
      arcade_pixel:
        '<svg viewBox="0 0 24 18" fill="none"><rect x="6" y="2" width="12" height="10" fill="#39ff14"/><rect x="3" y="6" width="18" height="6" fill="#39ff14"/><rect x="7" y="6" width="3" height="3" fill="#05060b"/><rect x="14" y="6" width="3" height="3" fill="#05060b"/><rect x="5" y="12" width="3" height="4" fill="#39ff14"/><rect x="16" y="12" width="3" height="4" fill="#39ff14"/></svg><span>8-BIT</span>',
      solstice_lunapark:
        '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#ffb703" stroke-width="2"/><path d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4" stroke="#00f5d4" stroke-width="1.3"/><circle cx="12" cy="12" r="2.5" fill="#fb5607"/></svg><span>LUNA</span>',
      pirate_island:
        '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="10" r="6.5" fill="#f59e0b"/><circle cx="9.5" cy="10" r="1.6" fill="#05060b"/><circle cx="14.5" cy="10" r="1.6" fill="#05060b"/><path d="M5 19L19 15M5 15L19 19" stroke="#14b8a6" stroke-width="2" stroke-linecap="round"/></svg><span>PIRATE</span>',
      summer:
        '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="6" fill="#ffd166"/><path d="M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7 7M17 17L19.1 19.1M19.1 4.9L17 7M7 17L4.9 19.1" stroke="#ff7b54" stroke-width="2" stroke-linecap="round"/></svg><span>SUMMER</span>',
      back_to_school:
        '<svg viewBox="0 0 24 24" fill="none"><path d="M22 3L2 11L10 14L14 22L22 3Z" fill="#eaff00" stroke="#38bdf8" stroke-width="1.5" stroke-linejoin="round"/></svg><span>SCHOOL</span>',
      cosmic_space:
        '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="5.5" fill="#8b5cf6"/><ellipse cx="12" cy="12" rx="11" ry="3.8" transform="rotate(-22 12 12)" stroke="#22d3ee" stroke-width="1.8"/></svg><span>SPACE</span>',
      halloween:
        '<svg viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="14" rx="9" ry="7" fill="#ff6b00" stroke="#a855f7" stroke-width="1.5"/><rect x="11" y="4" width="2.2" height="4" fill="#22c55e"/><polygon points="8,13 10,11 10.5,14" fill="#05060b"/><polygon points="16,13 14,11 13.5,14" fill="#05060b"/></svg><span>SPOOKY</span>',
      black_friday:
        '<svg viewBox="0 0 24 24" fill="none"><polygon points="13,2 4,14 11,14 10,22 20,10 13,10" fill="#ffd60a" stroke="#ff0055" stroke-width="1.2"/></svg><span>VIP CYBER</span>',
      christmas:
        '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,2 4,19 20,19" fill="#22c55e" stroke="#ffd700" stroke-width="1.4"/><rect x="10.5" y="19" width="3" height="3.5" fill="#ef4444"/><circle cx="12" cy="3" r="1.8" fill="#ffd700"/></svg><span>XMAS</span>',
    };
    return badges[key] || "";
  }

  var SARKY_VALENTINE_QUIPS = [
    "Sarky Valentine Check: Roses are red, violets are blue, they saw your text 4 hours ago and chose peace.",
    "Happy Valentine's Day! Downloading Fapesoft apps is officially cheaper than couples therapy.",
    "404 Romance Not Found — at least Sarky gives you brutally honest daily quotes.",
    "Your soulmate is probably doomscrolling right now too. Send them a Sarky reality check.",
  ];

  var navHolidayBadge = document.getElementById("navHolidayBadge");
  var heroHolidayBadge = document.getElementById("heroHolidayBadge");
  var holidayBannerPill = document.getElementById("holidayBannerPill");
  var holidayShowBtn = document.getElementById("holidayActionBtn") || document.getElementById("holidayShowBtn");
  var holidayHeroBackdrop = document.getElementById("holidayHeroBackdrop");
  var holidayLightsBar = document.getElementById("holidayLightsBar");
  var holidayEdgeFx = document.getElementById("holidayEdgeFx");
  var holidayStage = document.getElementById("holidayStage");
  var holidayThemeSelect = document.getElementById("holidayThemeSelect");

  var activeHoliday = "none";
  var holidayIntervals = [];
  var holidayTimeouts = [];
  var holidayRafs = [];
  var holidayClickHandler = null;
  var holidayMoveHandler = null;
  var easterFoundCount = 0;

  var SANTA_CONVOY_SVG =
    '<svg viewBox="0 0 380 96" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<polygon points="354,32 380,10 380,58" fill="rgba(255,215,0,0.28)"/>' +
    '<path d="M126 52 Q210 62 340 34" stroke="#ffd700" stroke-width="2" fill="none"/>' +
    '<path d="M12 82 Q70 86 126 78 Q138 74 142 62" stroke="#ffd700" stroke-width="4.5" stroke-linecap="round" fill="none"/>' +
    '<path d="M22 44 L126 44 L118 74 L28 74 Z" fill="#dc2626" stroke="#ffd700" stroke-width="2.4"/>' +
    '<rect x="30" y="28" width="18" height="16" rx="2" fill="#22c55e" stroke="#ffd700" stroke-width="1.5"/>' +
    '<rect x="50" y="24" width="20" height="20" rx="2" fill="#00f0ff" stroke="#ff2a85" stroke-width="1.5"/>' +
    '<circle cx="94" cy="30" r="11" fill="#fde68a"/><path d="M84 32 Q94 45 104 32 Z" fill="#ffffff"/>' +
    '<path d="M82 24 C86 10 104 10 112 20 L84 24 Z" fill="#ef4444"/><circle cx="113" cy="20" r="3.5" fill="#ffffff"/>' +
    '<rect x="82" y="40" width="26" height="18" rx="6" fill="#ef4444"/>' +
    '<g transform="translate(166,24)"><ellipse cx="18" cy="22" rx="15" ry="8" fill="#92400e"/><circle cx="32" cy="14" r="6" fill="#92400e"/><path d="M32 8 L36 1 M32 8 L28 2" stroke="#d97706" stroke-width="2"/><path d="M8 28 L3 42 M26 28 L33 42" stroke="#78350f" stroke-width="3" stroke-linecap="round"/></g>' +
    '<g transform="translate(216,18)"><ellipse cx="18" cy="22" rx="15" ry="8" fill="#b45309"/><circle cx="32" cy="14" r="6" fill="#b45309"/><path d="M32 8 L36 1 M32 8 L28 2" stroke="#fbbf24" stroke-width="2"/><path d="M8 28 L2 40 M26 28 L34 40" stroke="#78350f" stroke-width="3" stroke-linecap="round"/></g>' +
    '<g transform="translate(266,24)"><ellipse cx="18" cy="22" rx="15" ry="8" fill="#92400e"/><circle cx="32" cy="14" r="6" fill="#92400e"/><path d="M32 8 L36 1 M32 8 L28 2" stroke="#d97706" stroke-width="2"/><path d="M8 28 L3 42 M26 28 L33 42" stroke="#78350f" stroke-width="3" stroke-linecap="round"/></g>' +
    '<g transform="translate(316,18)"><ellipse cx="18" cy="22" rx="16" ry="8.5" fill="#b45309"/><circle cx="33" cy="14" r="6.5" fill="#b45309"/><path d="M33 8 L38 0 M33 8 L28 1" stroke="#ffd700" stroke-width="2.2"/><path d="M8 28 L2 41 M27 28 L35 41" stroke="#78350f" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="14" r="4.5" fill="#ff1e56"/><circle cx="40" cy="14" r="2" fill="#ffffff"/></g>' +
    "</svg>";

  var COBWEB_SVG =
    '<svg viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M110 0L0 0M110 0L10 38M110 0L34 74M110 0L72 100M110 0L110 110" stroke="#a855f7" stroke-width="1.6"/>' +
    '<path d="M86 0Q88 22 110 24M62 0Q68 42 110 48M36 0Q46 64 110 74M12 0Q28 84 110 98" stroke="#ff6b00" stroke-width="1.3"/></svg>';

  var INVADER_SVG =
    '<svg viewBox="0 0 24 18" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="5" y="1" width="2" height="2" fill="#39ff14"/><rect x="17" y="1" width="2" height="2" fill="#39ff14"/>' +
    '<rect x="7" y="3" width="10" height="2" fill="#39ff14"/><rect x="5" y="5" width="14" height="6" fill="#39ff14"/>' +
    '<rect x="2" y="7" width="20" height="4" fill="#39ff14"/><rect x="8" y="6" width="2.5" height="2.5" fill="#05060b"/>' +
    '<rect x="13.5" y="6" width="2.5" height="2.5" fill="#05060b"/><rect x="4" y="12" width="3" height="4" fill="#ff00ff"/>' +
    '<rect x="17" y="12" width="3" height="4" fill="#ff00ff"/></svg>';

  function clearHolidayEngine() {
    holidayIntervals.forEach(function (id) { clearInterval(id); });
    holidayIntervals = [];
    holidayTimeouts.forEach(function (id) { clearTimeout(id); });
    holidayTimeouts = [];
    holidayRafs.forEach(function (id) { cancelAnimationFrame(id); });
    holidayRafs = [];
    if (holidayClickHandler) {
      document.removeEventListener("click", holidayClickHandler);
      holidayClickHandler = null;
    }
    if (holidayMoveHandler) {
      document.removeEventListener("pointermove", holidayMoveHandler);
      holidayMoveHandler = null;
    }
    if (holidayLightsBar) {
      holidayLightsBar.className = "holiday-lights-bar";
      holidayLightsBar.innerHTML = "";
    }
    if (holidayHeroBackdrop) holidayHeroBackdrop.innerHTML = "";
    if (holidayEdgeFx) holidayEdgeFx.innerHTML = "";
    if (holidayStage) holidayStage.innerHTML = "";
    if (holidayBannerPill) {
      holidayBannerPill.classList.remove("active");
      holidayBannerPill.textContent = "";
    }
    if (holidayShowBtn) {
      holidayShowBtn.classList.remove("active", "btn-fired");
    }
    if (navHolidayBadge) { navHolidayBadge.classList.remove("active"); navHolidayBadge.innerHTML = ""; }
    if (heroHolidayBadge) { heroHolidayBadge.classList.remove("active"); heroHolidayBadge.innerHTML = ""; }
    document.body.classList.remove("frost-frozen", "bf-overclock", "stpat-rush");
    document.querySelectorAll(".ufo-levitate").forEach(function (el) { el.classList.remove("ufo-levitate"); });
    clearHolidayParticles();
  }

  var HOLIDAY_SHOW_LABELS = {
    new_year: "🎆 LAUNCH FIREWORKS!",
    winter_frost: "❄️ FREEZE RAY!",
    carnival: "🎉 CONFETTI BLAST!",
    valentine: "💘 SHOOT CUPID ARROW!",
    st_patrick: "🍀 LUCKY GOLD RUSH!",
    easter: "🐣 HOP & DROP EGGS!",
    sakura_spring: "🌸 SAKURA WIND GUST!",
    arcade_pixel: "👾 INSERT COIN: LASER BARRAGE!",
    solstice_lunapark: "🎡 SPIN THE WHEEL OF CHAOS!",
    pirate_island: "🏴‍☠️ FIRE BROADSIDE CANNONS!",
    summer: "☀️ BEACH WAVE SPLASH!",
    back_to_school: "✈️ LAUNCH PAPER FLEET!",
    cosmic_space: "🚀 ORBITAL ROCKET LAUNCH!",
    halloween: "🎃 SPOOKY THUNDER!",
    black_friday: "🖤 CYBER OVERCLOCK!",
    christmas: "🎄 CALL SANTA'S SLEIGH!",
  };

  function setShowButton(label) {
    if (!holidayShowBtn) return;
    holidayShowBtn.textContent = label;
    holidayShowBtn.classList.add("active");
  }

  function spawnForkedLightning(startX, color) {
    var pts = [[startX, 0]];
    var x = startX;
    var y = 0;
    var steps = 12;
    var stepY = fxH / steps;
    for (var s = 1; s <= steps; s++) {
      x += (Math.random() - 0.5) * 95;
      y = s * stepY;
      pts.push([x, y]);
      if (s === 4 || s === 7) {
        var bpts = [[x, y]];
        var bx = x;
        var by = y;
        var bdir = Math.random() > 0.5 ? 1 : -1;
        for (var bs = 0; bs < 4; bs++) {
          bx += bdir * (26 + Math.random() * 28);
          by += stepY * 0.72;
          bpts.push([bx, by]);
        }
        pushFx({ kind: "lightning_bolt", points: bpts, color: color, life: 0.95, maxLife: 0.95, isBurst: true, holiday: true });
      }
    }
    pushFx({ kind: "lightning_bolt", points: pts, color: color, life: 1.05, maxLife: 1.05, isBurst: true, holiday: true });
  }

  // ---- UNIFIED CLIMAX SHOW ENGINE FOR ALL 16 OFFICIAL EVENTS ----
  function triggerHolidayShow(holidayKey, forceAudio) {
    var key = holidayKey || activeHoliday;
    if (!key || key === "none") return;

    // Immediate visual pop on button + subtle center pulse
    if (holidayShowBtn && forceAudio) {
      holidayShowBtn.classList.remove("btn-fired");
      void holidayShowBtn.offsetWidth;
      holidayShowBtn.classList.add("btn-fired");
      holidayTimeouts.push(setTimeout(function () {
        if (holidayShowBtn) holidayShowBtn.classList.remove("btn-fired");
      }, 360));
    }

    if (key === "new_year") {
      // 1) 7-rocket fan across whole sky + instant golden/crossette center blooms + champagne confetti
      SFX.fireworkLaunch(forceAudio);
      var xs = [0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88];
      var vars = ["weeping_willow", "crossette", "double_peony", "palm_comet", "brocade_crown", "ring_star", "weeping_willow"];
      // Instant upper-sky opening blooms so screen lights up immediately!
      spawnVectorFirework(fxW * 0.32, fxH * 0.26, "weeping_willow", forceAudio, true);
      spawnVectorFirework(fxW * 0.68, fxH * 0.24, "crossette", false, true);
      xs.forEach(function (pct, idx) {
        holidayTimeouts.push(setTimeout(function () {
          if (document.hidden) return;
          launchFireworkRocket(fxW * pct, fxH * (0.14 + (idx % 3) * 0.08), vars[idx], forceAudio && idx < 2, true);
        }, idx * 180));
      });
      // Champagne metallic confetti cascade
      for (var nyConf = 0; nyConf < 45; nyConf++) {
        pushFx({
          kind: "confetti", shape: nyConf % 4,
          x: Math.random() * fxW, y: fxH * (0.08 + Math.random() * 0.36),
          vx: (Math.random() - 0.5) * 1.1, vy: 0.45 + Math.random() * 0.65,
          gravity: 0.004, drag: 0.994, sway: 0.45,
          size: 7 + Math.random() * 5,
          color: nyConf % 3 === 0 ? "#ffd700" : (nyConf % 3 === 1 ? "#00f0ff" : "#ffffff"),
          vrot: (Math.random() - 0.5) * 0.035,
          isBurst: true, life: 5.5, maxLife: 5.5, holiday: true,
        });
      }
    } else if (key === "winter_frost") {
      // 2) Cryogenic center shockwave + glacial card borders + 160 floating hex ice crystals & shards!
      SFX.iceShatter(forceAudio);
      document.body.classList.add("frost-frozen");
      holidayTimeouts.push(setTimeout(function () { document.body.classList.remove("frost-frozen"); }, 4200));
      pushFx({ kind: "shockwave", x: fxW * 0.5, y: fxH * 0.38, radius: 12, maxRadius: fxW * 0.42, color: "#38bdf8", isBurst: true, life: 1.5, maxLife: 1.5, holiday: true });
      pushFx({ kind: "shockwave", x: fxW * 0.5, y: fxH * 0.38, radius: 4, maxRadius: fxW * 0.28, color: "#ffffff", isBurst: true, life: 1.2, maxLife: 1.2, holiday: true });
      var iceCols = ["#38bdf8", "#e0f2fe", "#bae6fd", "#818cf8", "#ffffff"];
      for (var wf = 0; wf < 160; wf++) {
        var wa = Math.random() * Math.PI * 2;
        var wsp = 1.2 + Math.random() * 3.8;
        pushFx({
          kind: wf % 2 === 0 ? "dendrite" : "confetti",
          variant: wf % 3, shape: 2,
          x: fxW * (0.14 + Math.random() * 0.72),
          y: fxH * (0.14 + Math.random() * 0.48),
          vx: Math.cos(wa) * wsp, vy: Math.sin(wa) * wsp - 0.6,
          gravity: 0.012, drag: 0.982, sway: 0.35,
          size: 8 + Math.random() * 9,
          color: iceCols[wf % iceCols.length],
          rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.03,
          isBurst: true, life: 5.0 + Math.random() * 2.0, maxLife: 7.0, holiday: true,
        });
      }
    } else if (key === "carnival") {
      // 3) 4 cannons (bottom corners + mid sides) firing 220 3D confetti, streamers & 12 bursting balloons/masks!
      SFX.partyHorn(forceAudio);
      var carCols = ["#ffe600", "#ff1e90", "#00f0ff", "#9d4edd", "#c8ff00", "#ff6b00", "#ffffff"];
      var origins = [
        { x: 24, y: fxH - 24, dx: 1, h: fxH * 0.8 },
        { x: fxW - 24, y: fxH - 24, dx: -1, h: fxH * 0.8 },
        { x: 14, y: fxH * 0.48, dx: 1, h: fxH * 0.42 },
        { x: fxW - 14, y: fxH * 0.48, dx: -1, h: fxH * 0.42 },
      ];
      for (var o = 0; o < origins.length; o++) {
        var org = origins[o];
        for (var ci = 0; ci < 55; ci++) {
          var gravC = 0.028;
          var vyC = calcLaunchVy(gravC, org.h * (0.65 + Math.random() * 0.42));
          pushFx({
            kind: ci % 5 === 0 ? "streamer" : "confetti",
            shape: ci % 5,
            x: org.x, y: org.y,
            vx: org.dx * (2.2 + Math.random() * 5.2),
            vy: vyC,
            gravity: gravC, drag: 0.986, sway: 0.52,
            size: 8 + Math.random() * 6,
            color: carCols[ci % carCols.length],
            rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.045,
            isBurst: true, life: 6.2 + Math.random() * 2.0, maxLife: 8.2, holiday: true,
          });
        }
      }
      var maskGlyphs = ["🎈", "🎭", "🎊", "🪅"];
      for (var mb = 0; mb < 12; mb++) {
        pushFx({
          kind: "emoji", sprite: getEmojiSprite(maskGlyphs[mb % maskGlyphs.length]),
          x: fxW * (0.14 + (mb / 12) * 0.72), y: fxH * (0.22 + (mb % 3) * 0.16),
          vx: (Math.random() - 0.5) * 1.6, vy: -(0.6 + Math.random() * 0.9),
          drag: 0.994, sway: 0.4, size: 34, mouseSlap: true,
          isBurst: true, life: 5.5, maxLife: 5.5, holiday: true,
        });
      }
    } else if (key === "valentine") {
      // 4) Diagonal Cupid laser arrows detonating 6 giant concentric neon hearts + 20 Sarky candy hearts!
      SFX.cupidTwang(forceAudio);
      var spots = [
        [0.2, 0.25], [0.5, 0.22], [0.8, 0.25],
        [0.32, 0.48], [0.68, 0.48], [0.5, 0.36],
      ];
      spots.forEach(function (pt, idx) {
        var tx = fxW * pt[0];
        var ty = fxH * pt[1];
        pushFx({
          kind: "laser", x: idx % 2 === 0 ? 0 : fxW, y: fxH * 0.72,
          vx: (tx - (idx % 2 === 0 ? 0 : fxW)) * 0.04, vy: (ty - fxH * 0.72) * 0.04,
          color: "#ff4d8d", isBurst: true, life: 0.85, maxLife: 0.85, holiday: true,
        });
        // Concentric neon vector heart sparks right at target
        var colors = ["#ff2a85", "#ff85b3", "#ffd700", "#ffffff"];
        for (var i = 0; i < 24; i++) {
          var t = (Math.PI * 2 / 24) * i;
          var hx = 16 * Math.pow(Math.sin(t), 3);
          var hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          pushFx({
            kind: "spark", x: tx, y: ty,
            vx: hx * 0.2, vy: hy * 0.2,
            gravity: 0.006, drag: 0.96, twinkle: i % 3 === 0,
            color: colors[i % colors.length],
            isBurst: true, life: 3.4, maxLife: 3.4, holiday: true,
          });
        }
        pushFx({ kind: "shockwave", x: tx, y: ty, radius: 10, maxRadius: 155, color: "#ff2a85", isBurst: true, life: 1.4, maxLife: 1.4, holiday: true });
      });
      var sarkyLines = ["SEEN 3H AGO", "404 ROMANCE", "RED FLAG 🚩", "LEFT ON READ", "BLOCKED 💅", "GHOSTED 👻", "TOXIC EX", "NO TEXT BACK"];
      for (var sc = 0; sc < 20; sc++) {
        var spr = getTextBadgeSprite(sarkyLines[sc % sarkyLines.length], "#ff2a85", "#ffe4f0", "#ffffff", 12);
        pushFx({
          kind: "emoji", sprite: spr,
          x: fxW * (0.12 + Math.random() * 0.76), y: fxH * (0.18 + Math.random() * 0.44),
          vx: (Math.random() - 0.5) * 1.4, vy: -(0.35 + Math.random() * 0.65),
          drag: 0.994, sway: 0.42, size: spr.width * 1.02,
          vrot: (Math.random() - 0.5) * 0.015, mouseSlap: true,
          isBurst: true, life: 5.5, maxLife: 5.5, holiday: true,
        });
      }
    } else if (key === "st_patrick") {
      // 5) GRAND DOUBLE NEON RAINBOW + 3 HIGH GEYSERS (80% HEIGHT!) OF 180+ COINS/CLOVERS/HORSESHOES/HATS + GOLD RAIN + CARD GLOW!
      SFX.goldClink(forceAudio);
      document.body.classList.add("stpat-rush");
      holidayTimeouts.push(setTimeout(function () { document.body.classList.remove("stpat-rush"); }, 4500));
      pushActor({ type: "rainbow_arc", life: 4.8, isBurst: true });
      pushFx({ kind: "shockwave", x: fxW * 0.5, y: fxH * 0.42, radius: 14, maxRadius: fxW * 0.45, color: "#00ff88", isBurst: true, life: 1.5, maxLife: 1.5, holiday: true });
      pushFx({ kind: "shockwave", x: fxW * 0.5, y: fxH * 0.42, radius: 6, maxRadius: fxW * 0.3, color: "#ffd700", isBurst: true, life: 1.3, maxLife: 1.3, holiday: true });

      var spGlyphs = ["🪙", "🍀", "☘️", "🧲", "🎩", "✨"];
      var geyserXs = [fxW * 0.12, fxW * 0.5, fxW * 0.88];
      var gravG = 0.042;
      for (var gxIdx = 0; gxIdx < geyserXs.length; gxIdx++) {
        var gx = geyserXs[gxIdx];
        var spreadDir = gxIdx === 0 ? 1 : (gxIdx === 2 ? -1 : 0);
        for (var gi = 0; gi < 48; gi++) {
          var targetH = fxH * (0.64 + Math.random() * 0.24);
          var vy0 = calcLaunchVy(gravG, targetH);
          var vx0 = spreadDir * (1.2 + Math.random() * 3.4) + (Math.random() - 0.5) * 4.2;
          pushFx({
            kind: gi % 4 === 0 ? "confetti" : "emoji",
            shape: 1,
            sprite: getEmojiSprite(spGlyphs[gi % spGlyphs.length]),
            x: gx + (Math.random() - 0.5) * 32, y: fxH - 18,
            vx: vx0, vy: vy0,
            gravity: gravG, drag: 0.996, sway: 0.18,
            size: gi % 4 === 0 ? 9 : (26 + Math.random() * 12),
            color: gi % 2 === 0 ? "#ffd700" : "#00ff88",
            vrot: (Math.random() - 0.5) * 0.055,
            bounces: 2, mouseSlap: true,
            isBurst: true, life: 5.5 + Math.random() * 1.8, maxLife: 7.3, holiday: true,
          });
        }
      }
      // Instant shimmering gold & emerald rain directly in upper-center screen!
      for (var gr = 0; gr < 56; gr++) {
        pushFx({
          kind: gr % 2 === 0 ? "emoji" : "confetti",
          shape: gr % 4,
          sprite: getEmojiSprite(spGlyphs[gr % spGlyphs.length]),
          x: fxW * (0.08 + Math.random() * 0.84),
          y: fxH * (0.08 + Math.random() * 0.42),
          vx: (Math.random() - 0.5) * 1.2, vy: 0.55 + Math.random() * 0.75,
          gravity: 0.008, drag: 0.994, sway: 0.35,
          size: gr % 2 === 0 ? 28 : 9,
          color: gr % 3 === 0 ? "#00ff88" : "#ffd700",
          vrot: (Math.random() - 0.5) * 0.04,
          isBurst: true, life: 5.2, maxLife: 5.2, holiday: true,
        });
      }
    } else if (key === "easter") {
      // 6) 5 hopping bunnies + 24 giant patterned eggs hatching center-screen into daisies, butterflies & pastel stars!
      SFX.win(forceAudio);
      var eCols = ["#ff7ac6", "#72efdd", "#ffe066", "#b8ff6b", "#c084fc"];
      for (var bn = 0; bn < 5; bn++) {
        var bd = bn % 2 === 0 ? 1 : -1;
        pushActor({
          type: "easter_bunny", x: fxW * (0.1 + bn * 0.2), dir: bd,
          vx: bd * (fxW / (12 * 60)), timer: 0.4 + bn * 0.3, life: 7.5, isBurst: true,
        });
      }
      var gravE = 0.036;
      for (var eg = 0; eg < 24; eg++) {
        var vyE = calcLaunchVy(gravE, fxH * (0.58 + Math.random() * 0.22));
        pushFx({
          kind: "egg_pattern", variant: eg % 5, hatch: true,
          x: fxW * (0.1 + (eg / 24) * 0.8), y: fxH - 22,
          vx: (Math.random() - 0.5) * 2.2, vy: vyE,
          gravity: gravE, drag: 0.995, size: 15 + Math.random() * 4,
          color: eCols[eg % eCols.length], color2: "#ffffff",
          vrot: (Math.random() - 0.5) * 0.035,
          isBurst: true, life: 4.8, maxLife: 4.8, holiday: true,
        });
      }
      // Instant center-screen butterflies, chicks & daisies!
      for (var ef = 0; ef < 54; ef++) {
        pushFx({
          kind: ef % 3 === 0 ? "butterfly" : (ef % 3 === 1 ? "petal" : "emoji"),
          variant: 1, sprite: getEmojiSprite(ef % 2 === 0 ? "🐣" : "🌷"),
          x: fxW * (0.12 + Math.random() * 0.76), y: fxH * (0.16 + Math.random() * 0.46),
          vx: (Math.random() - 0.5) * 1.8, vy: (Math.random() - 0.5) * 1.1 - 0.3,
          drag: 0.992, sway: 0.35, size: ef % 3 === 2 ? 26 : 12,
          color: eCols[ef % eCols.length], color2: "#ffffff",
          isBurst: true, life: 5.5, maxLife: 5.5, holiday: true,
        });
      }
    } else if (key === "sakura_spring") {
      // 7) Sweeping diagonal spring vortex of 200 3D Sakura petals, 5-petal blossoms & cyan/pink fireflies!
      SFX.breezeWhoosh(forceAudio);
      var skCols = ["#ff7eb6", "#ffb3d9", "#ffe4f0", "#7ef9ff", "#ffffff"];
      pushFx({ kind: "shockwave", x: fxW * 0.45, y: fxH * 0.42, radius: 14, maxRadius: fxW * 0.42, color: "#ff7eb6", isBurst: true, life: 1.5, maxLife: 1.5, holiday: true });
      for (var sk = 0; sk < 200; sk++) {
        var skMode = sk % 5;
        pushFx({
          kind: "petal", variant: skMode === 0 ? 1 : (skMode === 4 ? 2 : 0),
          x: fxW * (0.04 + Math.random() * 0.78),
          y: fxH * (0.1 + Math.random() * 0.56),
          vx: 1.4 + Math.random() * 2.2,
          vy: (Math.random() - 0.42) * 1.2,
          drag: 0.992, sway: 0.55, swaySpeed: 0.028,
          size: skMode === 0 ? 13 : (skMode === 4 ? 5 : 9 + Math.random() * 5),
          color: skCols[sk % skCols.length],
          rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.035,
          cursorBreeze: true,
          isBurst: true, life: 6.0 + Math.random() * 2.0, maxLife: 8.0, holiday: true,
        });
      }
    } else if (key === "arcade_pixel") {
      // 8) TRUE FULL-SCREEN ARCADE CLIMAX: fresh alien wave + Boss UFO + twin giant neon plasma beams + 16 homing lasers + 140 8-bit pixel cubes + giant score badges!
      SFX.laserZap(forceAudio);
      SFX.win(forceAudio);
      // Ensure fresh alien wave if few remain
      var aliveAliens = Array.from(document.querySelectorAll(".invader-alien")).filter(function (a) { return a.style.visibility !== "hidden"; });
      if (aliveAliens.length < 8 && typeof window.__arcadeRebuildWave === "function") {
        window.__arcadeRebuildWave();
        aliveAliens = Array.from(document.querySelectorAll(".invader-alien"));
      }
      // Twin giant neon plasma columns shooting straight to top
      pushFx({ kind: "plasma_beam", x: fxW * 0.34, targetY: fxH * 0.14, size: 22, color: "#39ff14", isBurst: true, life: 1.2, maxLife: 1.2, holiday: true });
      pushFx({ kind: "plasma_beam", x: fxW * 0.66, targetY: fxH * 0.14, size: 22, color: "#00f0ff", isBurst: true, life: 1.2, maxLife: 1.2, holiday: true });
      // 16 homing tracer laser missiles across upper-middle sky
      var laserCols = ["#39ff14", "#00f0ff", "#ff00ff", "#ffd700"];
      for (var m = 0; m < 16; m++) {
        var txM = fxW * (0.1 + (m / 15) * 0.8);
        var tyM = fxH * (0.16 + (m % 3) * 0.14);
        pushFx({
          kind: "laser", x: fxW * 0.5, y: fxH - 24,
          vx: (txM - fxW * 0.5) * 0.035, vy: (tyM - (fxH - 24)) * 0.035,
          color: laserCols[m % laserCols.length],
          isBurst: true, life: 1.0, maxLife: 1.0, holiday: true,
        });
      }
      // Detonate visible aliens AND spawn 140 bright 8-bit neon pixel cubes across upper-middle screen!
      aliveAliens.slice(0, 12).forEach(function (al, idx) {
        holidayTimeouts.push(setTimeout(function () {
          if (al.style.visibility !== "hidden") zapAlien(al, false, "+1000");
        }, idx * 70));
      });
      var cubeCols = ["#39ff14", "#ff00ff", "#00f0ff", "#ffd700", "#ff0055", "#ffffff"];
      for (var px = 0; px < 140; px++) {
        var cxP = fxW * (0.14 + (px % 7) * 0.12);
        var cyP = fxH * (0.18 + (px % 3) * 0.14);
        var pa = Math.random() * Math.PI * 2;
        var psp = 1.4 + Math.random() * 4.2;
        pushFx({
          kind: "pixel_cube", x: cxP, y: cyP,
          vx: Math.cos(pa) * psp, vy: Math.sin(pa) * psp - 0.5,
          gravity: 0.018, drag: 0.98, size: 7 + (px % 3) * 3,
          color: cubeCols[px % cubeCols.length],
          isBurst: true, life: 4.0 + Math.random() * 1.5, maxLife: 5.5, holiday: true,
        });
      }
      // Giant floating 8-bit score badges & Boss UFO!
      var badgesArc = ["+9999 HIGH SCORE!", "WAVE CLEAR!", "BOSS UFO DOWN!", "CRITICAL HIT!"];
      for (var ba = 0; ba < badgesArc.length; ba++) {
        var aSpr = getTextBadgeSprite(badgesArc[ba], "#05060b", laserCols[ba], laserCols[ba], 14);
        pushFx({
          kind: "emoji", sprite: aSpr,
          x: fxW * (0.2 + ba * 0.2), y: fxH * (0.22 + (ba % 2) * 0.15),
          vx: 0, vy: -0.45, drag: 0.995, size: aSpr.width * 1.15,
          isBurst: true, life: 3.4, maxLife: 3.4, holiday: true,
        });
      }
      pushFx({ kind: "shockwave", x: fxW * 0.5, y: fxH * 0.26, radius: 14, maxRadius: fxW * 0.36, color: "#39ff14", isBurst: true, life: 1.4, maxLife: 1.4, holiday: true });
    } else if (key === "solstice_lunapark") {
      // 9) 2 crossing glowing 4-car rollercoaster trains + golden tickets, stars & 4 colorful Luna Park fireworks!
      SFX.partyHorn(forceAudio);
      pushActor({ type: "coaster", x: fxW * 0.18, y: fxH * 0.28, vx: fxW / (9 * 60), variant: 0.3, life: 12, isBurst: true });
      pushActor({ type: "coaster", x: fxW * 0.38, y: fxH * 0.48, vx: fxW / (10 * 60), variant: 2.1, life: 12, isBurst: true });
      [0.2, 0.4, 0.6, 0.8].forEach(function (pct, idx) {
        spawnVectorFirework(fxW * pct, fxH * (0.2 + (idx % 2) * 0.12), idx % 2 === 0 ? "ring_star" : "double_peony", forceAudio && idx === 0, true);
      });
      var lpGlyphs = ["🎟️", "⭐", "🍭", "🎡", "✨"];
      for (var lp = 0; lp < 48; lp++) {
        pushFx({
          kind: "emoji", sprite: getEmojiSprite(lpGlyphs[lp % lpGlyphs.length]),
          x: fxW * (0.1 + Math.random() * 0.8), y: fxH * (0.18 + Math.random() * 0.42),
          vx: (Math.random() - 0.5) * 1.8, vy: -0.6 + Math.random() * 1.2,
          drag: 0.99, sway: 0.35, size: 28,
          isBurst: true, life: 5.0, maxLife: 5.0, holiday: true,
        });
      }
    } else if (key === "pirate_island") {
      // 10) Crossed broadside salvo of 12 flaming cannonballs + mid-air treasure chests, doubloons, compasses & maps!
      SFX.cannonBoom(forceAudio);
      var gravP = 0.04;
      for (var pb = 0; pb < 12; pb++) {
        var fromL = pb % 2 === 0;
        var vyP = calcLaunchVy(gravP, fxH * (0.62 + Math.random() * 0.2));
        pushFx({
          kind: "rocket", variant: "pirate_cannon",
          x: fromL ? 42 : fxW - 42, y: fxH - 32,
          vx: (fromL ? 1 : -1) * (3.2 + Math.random() * 3.0),
          vy: vyP, gravity: gravP, drag: 0.996,
          targetY: fxH * (0.18 + Math.random() * 0.28),
          color: "#fbbf24", isBurst: true, life: 3.4, maxLife: 3.4, holiday: true,
        });
      }
      // Instant center-sky treasure bursts!
      [0.28, 0.5, 0.72].forEach(function (pct) {
        var cx = fxW * pct;
        var cy = fxH * 0.3;
        var pGlyphs = ["🪙", "💰", "💎", "🧭", "⚓", "🗺️", "💀"];
        for (var i = 0; i < 24; i++) {
          var a = Math.random() * Math.PI * 2;
          var sp = 1.4 + Math.random() * 3.0;
          pushFx({
            kind: "emoji", sprite: getEmojiSprite(pGlyphs[i % pGlyphs.length]),
            x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.8,
            gravity: 0.02, drag: 0.985, size: 28 + Math.random() * 8,
            bounces: 1, mouseSlap: true, isBurst: true, life: 5.0, maxLife: 5.0, holiday: true,
          });
        }
        pushFx({ kind: "shockwave", x: cx, y: cy, radius: 10, maxRadius: 150, color: "#f59e0b", isBurst: true, life: 1.4, maxLife: 1.4, holiday: true });
      });
    } else if (key === "summer") {
      // 11) Huge turquoise/coral beach wave splash from bottom + 22 beach balls, watermelons, flamingos & starfish high in center screen!
      SFX.beachBounce(forceAudio);
      var sumGlyphs = ["🏖️", "🍉", "🦩", "⭐", "🍦", "🕶️", "🌴", "🌺"];
      var gravS = 0.036;
      for (var sb = 0; sb < 26; sb++) {
        var vyS = calcLaunchVy(gravS, fxH * (0.64 + Math.random() * 0.22));
        pushFx({
          kind: "emoji", sprite: getEmojiSprite(sumGlyphs[sb % sumGlyphs.length]),
          x: fxW * (0.08 + (sb / 26) * 0.84), y: fxH - 18,
          vx: (Math.random() - 0.5) * 3.0, vy: vyS,
          gravity: gravS, drag: 0.995, size: 32 + Math.random() * 10,
          vrot: (Math.random() - 0.5) * 0.04, bounces: 3, mouseSlap: true,
          isBurst: true, life: 6.2, maxLife: 6.2, holiday: true,
        });
      }
      // Sparkling turquoise & coral water droplets & bubbles sweeping center screen
      for (var sw = 0; sw < 90; sw++) {
        var vyW = calcLaunchVy(0.034, fxH * (0.45 + Math.random() * 0.35));
        pushFx({
          kind: sw % 2 === 0 ? "bubble" : "confetti",
          shape: 1,
          x: fxW * (0.05 + Math.random() * 0.9),
          y: sw < 45 ? fxH - 14 : fxH * (0.2 + Math.random() * 0.42),
          vx: (Math.random() - 0.5) * 2.4,
          vy: sw < 45 ? vyW : -(0.5 + Math.random() * 0.8),
          gravity: sw < 45 ? 0.034 : 0, drag: 0.992, sway: 0.35,
          size: sw % 2 === 0 ? (6 + Math.random() * 7) : 7,
          color: sw % 3 === 0 ? "#ff7b54" : (sw % 3 === 1 ? "#00e5ff" : "#ffd166"),
          isBurst: true, life: 5.0, maxLife: 5.0, holiday: true,
        });
      }
      pushFx({ kind: "shockwave", x: fxW * 0.5, y: fxH * 0.52, radius: 18, maxRadius: fxW * 0.44, color: "#00e5ff", isBurst: true, life: 1.5, maxLife: 1.5, holiday: true });
    } else if (key === "back_to_school") {
      // 12) Synchronized launch of 15 big acrobatic paper airplanes + chalk trails + A+/10+/E=mc² bursts!
      SFX.breezeWhoosh(forceAudio);
      var pCols = ["#eaff00", "#38bdf8", "#fb7185", "#ffffff"];
      for (var pl = 0; pl < 15; pl++) {
        var fromLeft = pl % 2 === 0;
        pushActor({
          type: "paper_plane", variant: pl % 3,
          x: fromLeft ? fxW * (0.06 + (pl % 4) * 0.07) : fxW * (0.94 - (pl % 4) * 0.07),
          y: fxH * (0.18 + (pl % 5) * 0.11),
          vx: (fromLeft ? 1 : -1) * (fxW / (10 * 60)),
          vy: (Math.random() - 0.5) * 0.15,
          speed: 1.1 + (pl % 3) * 0.3,
          size: 18 + (pl % 2) * 5, dir: fromLeft ? 1 : -1,
          color: pCols[pl % pCols.length], color2: "#38bdf8",
          life: 12, isBurst: true,
        });
      }
      var fList = ["A+", "10+", "E=mc²", "π ≈ 3.14", "∑ x²", "★ 100%"];
      for (var cf = 0; cf < 64; cf++) {
        var isForm = cf % 2 === 0;
        var fSpr = isForm ? getTextBadgeSprite(fList[cf % fList.length], "#0b101d", pCols[cf % pCols.length], pCols[cf % pCols.length], 13) : null;
        pushFx({
          kind: isForm ? "emoji" : "confetti",
          shape: 3, sprite: fSpr,
          x: fxW * (0.12 + Math.random() * 0.76), y: fxH * (0.15 + Math.random() * 0.48),
          vx: (Math.random() - 0.5) * 2.0, vy: -(0.35 + Math.random() * 0.75),
          drag: 0.992, sway: 0.35, size: isForm ? fSpr.width * 1.05 : 8,
          color: pCols[cf % pCols.length],
          isBurst: true, life: 5.5, maxLife: 5.5, holiday: true,
        });
      }
    } else if (key === "cosmic_space") {
      // 13) 3 giant orbital rockets + center UFO tractor beam levitating cards + meteor swarm + supernova sparkles!
      SFX.warpRocket(forceAudio);
      [0.22, 0.5, 0.78].forEach(function (pct) {
        launchFireworkRocket(fxW * pct, fxH * 0.22, "double_peony", false, true);
      });
      pushActor({ type: "ufo", x: fxW * 0.22, y: fxH * 0.24, vx: fxW / (10 * 60), life: 12, isBurst: true });
      for (var ms = 0; ms < 8; ms++) {
        pushActor({
          type: "shooting_star",
          x: fxW * (0.04 + ms * 0.08), y: fxH * (0.12 + (ms % 4) * 0.12),
          vx: 4.2 + (ms % 3), vy: 1.3 + (ms % 2) * 0.5,
          color: ms % 2 === 0 ? "#22d3ee" : "#a78bfa", life: 4.5, isBurst: true,
        });
      }
      // Supernova starburst directly in center-upper sky
      var spCols = ["#22d3ee", "#8b5cf6", "#a78bfa", "#ffffff", "#38bdf8"];
      for (var sn = 0; sn < 90; sn++) {
        var sa = (Math.PI * 2 / 90) * sn;
        var ssp = 1.6 + Math.random() * 4.4;
        pushFx({
          kind: "spark", x: fxW * 0.5, y: fxH * 0.32,
          vx: Math.cos(sa) * ssp, vy: Math.sin(sa) * ssp,
          gravity: 0.004, drag: 0.965, twinkle: sn % 2 === 0,
          color: spCols[sn % spCols.length], size: 7,
          isBurst: true, life: 4.2, maxLife: 4.2, holiday: true,
        });
      }
      var cards = document.querySelectorAll(".spotlight-card, .app-card");
      cards.forEach(function (card, idx) {
        if (idx < 6) {
          card.classList.add("ufo-levitate");
          holidayTimeouts.push(setTimeout(function () { card.classList.remove("ufo-levitate"); }, 2800));
        }
      });
    } else if (key === "halloween") {
      // 14) Twin forked purple/orange lightning bolts top-to-bottom + flash + center explosion of 35 bats, ghosts & pumpkins + sparks!
      SFX.spookyThunder(forceAudio);
      var flash = document.getElementById("halloweenFlash");
      if (flash) {
        flash.classList.add("strike");
        holidayTimeouts.push(setTimeout(function () { flash.classList.remove("strike"); }, 140));
        holidayTimeouts.push(setTimeout(function () { flash.classList.add("strike"); }, 240));
        holidayTimeouts.push(setTimeout(function () { flash.classList.remove("strike"); }, 380));
      }
      spawnForkedLightning(fxW * 0.3, "#a855f7");
      spawnForkedLightning(fxW * 0.7, "#ff6b00");
      var hwGlyphs = ["🦇", "👻", "🎃", "💀", "🕷️"];
      for (var hw = 0; hw < 42; hw++) {
        var ha = Math.random() * Math.PI * 2;
        var hsp = 1.4 + Math.random() * 3.2;
        pushFx({
          kind: "emoji", sprite: getEmojiSprite(hwGlyphs[hw % hwGlyphs.length]),
          x: fxW * 0.5 + (Math.random() - 0.5) * 140, y: fxH * 0.34 + (Math.random() - 0.5) * 80,
          vx: Math.cos(ha) * hsp, vy: Math.sin(ha) * hsp - 0.8,
          gravity: 0.018, drag: 0.985, size: 30 + Math.random() * 10,
          bounces: 2, mouseSlap: true, isBurst: true, life: 5.5, maxLife: 5.5, holiday: true,
        });
      }
      for (var hs = 0; hs < 48; hs++) {
        var hsa = (Math.PI * 2 / 48) * hs;
        pushFx({
          kind: "spark", x: fxW * 0.5, y: fxH * 0.34,
          vx: Math.cos(hsa) * (2.5 + Math.random() * 3.2), vy: Math.sin(hsa) * (2.5 + Math.random() * 3.2),
          gravity: 0.012, drag: 0.96, color: hs % 2 === 0 ? "#ff6b00" : "#a855f7",
          isBurst: true, life: 3.4, maxLife: 3.4, holiday: true,
        });
      }
    } else if (key === "black_friday") {
      // 15) Gold/crimson EMP shockwave + forked electric arcs + 3D wireframe cubes + holo badges!
      SFX.glitch(forceAudio);
      document.body.classList.add("bf-overclock");
      holidayTimeouts.push(setTimeout(function () { document.body.classList.remove("bf-overclock"); }, 3400));
      pushFx({ kind: "shockwave", x: fxW * 0.5, y: fxH * 0.38, radius: 14, maxRadius: fxW * 0.48, color: "#ffd60a", isBurst: true, life: 1.5, maxLife: 1.5, holiday: true });
      pushFx({ kind: "shockwave", x: fxW * 0.5, y: fxH * 0.38, radius: 6, maxRadius: fxW * 0.34, color: "#ff0055", isBurst: true, life: 1.3, maxLife: 1.3, holiday: true });
      spawnForkedLightning(fxW * 0.25, "#ffd60a");
      spawnForkedLightning(fxW * 0.75, "#ff0055");
      var bfTags = ["-99% BOREDOM", "OVERCLOCKED", "FREE PLAY", "CYBER VIP", "GOLD DROP"];
      for (var bt = 0; bt < 16; bt++) {
        var bSpr = getTextBadgeSprite(bfTags[bt % bfTags.length], "#030305", bt % 2 === 0 ? "#ffd60a" : "#ff0055", "#ffd60a", 13);
        pushFx({
          kind: "emoji", sprite: bSpr,
          x: fxW * (0.14 + Math.random() * 0.72), y: fxH * (0.16 + Math.random() * 0.44),
          vx: (Math.random() - 0.5) * 1.8, vy: -(0.35 + Math.random() * 0.65),
          drag: 0.992, sway: 0.3, size: bSpr.width * 1.05,
          isBurst: true, life: 5.0, maxLife: 5.0, holiday: true,
        });
      }
      for (var bc = 0; bc < 64; bc++) {
        var ba = Math.random() * Math.PI * 2;
        var bsp = 1.6 + Math.random() * 3.8;
        pushFx({
          kind: bc % 3 === 0 ? "wire_cube" : "spark",
          x: fxW * 0.5, y: fxH * 0.36,
          vx: Math.cos(ba) * bsp, vy: Math.sin(ba) * bsp,
          gravity: 0.008, drag: 0.97, size: bc % 3 === 0 ? (13 + Math.random() * 9) : 6,
          color: bc % 3 === 0 ? "#ffd60a" : (bc % 3 === 1 ? "#ff0055" : "#00f0ff"),
          vrot: (Math.random() - 0.5) * 0.04,
          isBurst: true, life: 4.5, maxLife: 4.5, holiday: true,
        });
      }
    } else if (key === "christmas") {
      // 16) Immediate Santa Sleigh convoy + 10 parachute gifts + dense burst of snow, candy canes, gingerbread & golden stars!
      launchSantaConvoy(forceAudio);
      for (var pg = 0; pg < 7; pg++) {
        holidayTimeouts.push(setTimeout(function (idx) {
          dropChristmasParachuteGift(fxW * (0.1 + idx * 0.13), 70 + (idx % 2) * 35);
        }, pg * 160, pg));
      }
      var xGlyphs = ["🎁", "🍬", "🍪", "⭐", "🔔", "❄️"];
      for (var xc = 0; xc < 95; xc++) {
        pushFx({
          kind: xc % 3 === 0 ? "emoji" : "dendrite",
          variant: xc % 3,
          sprite: getEmojiSprite(xGlyphs[xc % xGlyphs.length]),
          x: fxW * (0.06 + Math.random() * 0.88),
          y: fxH * (0.08 + Math.random() * 0.46),
          vx: (Math.random() - 0.5) * 1.4, vy: 0.45 + Math.random() * 0.8,
          gravity: 0.006, drag: 0.994, sway: 0.42,
          size: xc % 3 === 0 ? 28 : (9 + Math.random() * 7),
          color: xc % 2 === 0 ? "#ffffff" : "#ffd700",
          vrot: (Math.random() - 0.5) * 0.025,
          isBurst: true, life: 5.5 + Math.random() * 1.5, maxLife: 7.0, holiday: true,
        });
      }
    }
  }

  // Permanent binding on #holidayActionBtn reading live activeHoliday!
  if (holidayShowBtn) {
    holidayShowBtn.addEventListener("click", function () {
      triggerHolidayShow(activeHoliday, true);
    });
  }

  function spawnAmbientSprite(glyphs, fromBottom, extraCfg) {
    if (document.hidden || REDUCED_MOTION) return;
    var g = glyphs[Math.floor(Math.random() * glyphs.length)];
    var cfg = extraCfg || {};
    var rise = !!fromBottom;
    var lifeSec = cfg.life || (6.2 + Math.random() * 2.8);
    pushFx({
      kind: "emoji",
      sprite: cfg.sprite || getEmojiSprite(g),
      x: cfg.x !== undefined ? cfg.x : 24 + Math.random() * Math.max(80, fxW - 48),
      y: cfg.y !== undefined ? cfg.y : (rise ? fxH + 26 : -26),
      vx: cfg.vx !== undefined ? cfg.vx : (Math.random() - 0.5) * 0.45,
      vy: cfg.vy !== undefined ? cfg.vy : (rise ? -(0.65 + Math.random() * 0.6) : (0.65 + Math.random() * 0.65)),
      gravity: cfg.gravity !== undefined ? cfg.gravity : 0,
      drag: cfg.drag !== undefined ? cfg.drag : 0.996,
      sway: cfg.sway !== undefined ? cfg.sway : 0.35,
      swaySpeed: cfg.swaySpeed !== undefined ? cfg.swaySpeed : 0.024,
      size: cfg.size || (24 + Math.random() * 12),
      rot: (Math.random() - 0.5) * 0.3,
      vrot: cfg.vrot !== undefined ? cfg.vrot : (Math.random() - 0.5) * 0.015,
      bounces: cfg.bounces || 0,
      mouseSlap: !!cfg.mouseSlap,
      cursorBreeze: !!cfg.cursorBreeze,
      life: lifeSec,
      maxLife: lifeSec,
      holiday: true,
    });
  }

  // ---- 1) NEW YEAR AMBIENT (Champagne Bubbles, Metallic Confetti, Warm Lanterns) ----
  function seedNewYearAtmosphere() {
    // Soft background glowing lanterns / stars
    for (var s = 0; s < 36; s++) {
      pushFx({
        kind: "star_bg",
        x: Math.random() * fxW, y: Math.random() * fxH,
        vx: (Math.random() - 0.5) * 0.08, vy: -(0.08 + Math.random() * 0.14),
        drag: 1, size: 1.5 + Math.random() * 2.2,
        color: s % 3 === 0 ? "#ffd700" : (s % 3 === 1 ? "#00f0ff" : "#fff3b0"),
        swaySpeed: 0.03, life: 99999, maxLife: 99999, holiday: true,
      });
    }
    // Gentle rising champagne bubbles
    for (var b = 0; b < 22; b++) {
      pushFx({
        kind: "bubble",
        x: Math.random() * fxW, y: fxH * (0.25 + Math.random() * 0.75),
        vx: 0, vy: -(0.35 + Math.random() * 0.45),
        drag: 0.999, sway: 0.22, swaySpeed: 0.02,
        size: 3 + Math.random() * 4.5,
        color: b % 2 === 0 ? "#ffd700" : "#ffe57f",
        life: 6.5 + Math.random() * 2.5, maxLife: 9.0, holiday: true,
      });
    }
  }

  // ---- 2) WINTER FROST (4 Calm Layers: Snow Dust, Swaying Flakes, 3-Pattern Hex Dendrites, Frost Mists) ----
  function spawnWinterLayer(count, scatterY) {
    if (document.hidden || REDUCED_MOTION) return;
    var cols = ["#e0f2fe", "#bae6fd", "#7dd3fc", "#ffffff"];
    for (var i = 0; i < count; i++) {
      var layer = i % 3;
      if (layer === 0) {
        // Distant near-suspended snow dust
        pushFx({
          kind: "star_bg",
          x: Math.random() * fxW,
          y: scatterY ? Math.random() * fxH : -12,
          vx: 0.15 + Math.random() * 0.18,
          vy: 0.24 + Math.random() * 0.25,
          drag: 1, sway: 0.18, swaySpeed: 0.015,
          size: 1.6 + Math.random() * 1.6,
          color: "#e0f2fe", cursorBreeze: true,
          life: 8.5 + Math.random() * 2.5, maxLife: 11.0, holiday: true,
        });
      } else if (layer === 1) {
        // Mid-plane swaying snow flake
        pushFx({
          kind: "confetti", shape: 1,
          x: Math.random() * fxW,
          y: scatterY ? Math.random() * fxH : -14,
          vx: 0.28 + Math.random() * 0.25,
          vy: 0.55 + Math.random() * 0.45,
          drag: 0.998, sway: 0.42, swaySpeed: 0.022,
          size: 5 + Math.random() * 4,
          color: cols[i % cols.length], cursorBreeze: true,
          life: 7.5 + Math.random() * 2.5, maxLife: 10.0, holiday: true,
        });
      } else {
        // Foreground detailed rotating hexagonal dendrite (3 geometric variants, 7-10s drift)
        pushFx({
          kind: "dendrite", variant: i % 3,
          x: Math.random() * fxW,
          y: scatterY ? Math.random() * fxH : -22,
          vx: 0.35 + Math.random() * 0.35,
          vy: 0.72 + Math.random() * 0.5,
          drag: 0.998, sway: 0.36, swaySpeed: 0.018,
          size: 9 + Math.random() * 7,
          color: cols[i % cols.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.016,
          cursorBreeze: true,
          life: 8.0 + Math.random() * 2.5, maxLife: 10.5, holiday: true,
        });
      }
    }
  }

  function triggerFreezeRay(forceAudio, superShatter) {
    var frozen = document.body.classList.toggle("frost-frozen");
    if (frozen && !superShatter) {
      SFX.iceShatter(forceAudio);
      spawnShockwave(fxW * 0.5, fxH * 0.38, "#38bdf8", 2);
      spawnWinterLayer(28, false);
    } else {
      document.body.classList.remove("frost-frozen");
      SFX.iceShatter(forceAudio);
      // Graceful floating crystal shatter
      var cols = ["#38bdf8", "#e0f2fe", "#bae6fd", "#818cf8", "#ffffff"];
      var shards = superShatter ? 72 : 36;
      for (var i = 0; i < shards; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = 1.6 + Math.random() * 3.0;
        pushFx({
          kind: i % 2 === 0 ? "dendrite" : "confetti",
          variant: i % 3, shape: 2,
          x: fxW * (0.15 + Math.random() * 0.7),
          y: fxH * (0.2 + Math.random() * 0.55),
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.8,
          gravity: 0.012, drag: 0.985, sway: 0.3,
          size: 7 + Math.random() * 7,
          color: cols[i % cols.length],
          rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.03,
          life: 5.2 + Math.random() * 2.0, maxLife: 7.2, holiday: true,
        });
      }
    }
  }

  // ---- 3) CARNIVAL PARTY (Soft Dense 5-Shape Confetti, Slow Streamers, Placidly Floating Balloons/Masks) ----
  function spawnCarnivalDrift(count, scatterY) {
    if (document.hidden || REDUCED_MOTION) return;
    var cols = ["#ffe600", "#ff1e90", "#00f0ff", "#9d4edd", "#c8ff00", "#ff6b00"];
    for (var i = 0; i < count; i++) {
      var isStreamer = i % 7 === 0;
      pushFx({
        kind: isStreamer ? "streamer" : "confetti",
        shape: i % 5,
        x: Math.random() * fxW,
        y: scatterY ? Math.random() * fxH : -20 - Math.random() * 50,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.62 + Math.random() * 0.58,
        gravity: 0.002, drag: 0.996,
        sway: 0.62 + Math.random() * 0.35,
        swaySpeed: 0.022 + Math.random() * 0.012,
        size: 7 + Math.random() * 6,
        color: cols[i % cols.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.035,
        cursorBreeze: true,
        life: 7.0 + Math.random() * 2.5, maxLife: 9.5, holiday: true,
      });
    }
  }

  function fireCarnivalCannons(forceAudio) {
    SFX.partyHorn(forceAudio);
    var cols = ["#ffe600", "#ff1e90", "#00f0ff", "#9d4edd", "#c8ff00", "#ffffff"];
    // Soft graceful arcs from left and right corners
    for (var side = 0; side < 2; side++) {
      var sx = side === 0 ? 26 : fxW - 26;
      var dir = side === 0 ? 1 : -1;
      for (var i = 0; i < 28; i++) {
        var ang = side === 0 ? (-Math.PI * 0.42 + Math.random() * 0.36) : (-Math.PI * 0.58 - Math.random() * 0.36);
        var spd = 3.2 + Math.random() * 3.2;
        pushFx({
          kind: i % 6 === 0 ? "streamer" : "confetti",
          shape: i % 5,
          x: sx, y: fxH - 28,
          vx: Math.cos(ang) * spd + dir * 0.6,
          vy: Math.sin(ang) * spd,
          gravity: 0.024, drag: 0.985, sway: 0.55, swaySpeed: 0.026,
          size: 8 + Math.random() * 6,
          color: cols[i % cols.length],
          rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.04,
          life: 6.5 + Math.random() * 2.2, maxLife: 8.7, holiday: true,
        });
      }
    }
  }

  // ---- 4) VALENTINE'S DAY SARKY EDITION (4 Heart Styles, Ascending Ruby Bubbles, Slow Cupids & 10 Sarky Lines) ----
  function spawnValentineDrift(count, scatterY) {
    if (document.hidden || REDUCED_MOTION) return;
    var sarkyLines = [
      "SEEN 3H AGO", "404 ROMANCE", "RED FLAG 🚩", "LEFT ON READ",
      "BLOCKED 💅", "IT'S NOT ME", "GHOSTED 👻", "TOXIC EX", "NO TEXT BACK", "SARKY LOVE"
    ];
    var colors = ["#ff2a85", "#ff4d8d", "#ff85b3", "#ffd700"];
    for (var i = 0; i < count; i++) {
      var style = i % 4;
      var sx = Math.random() * fxW;
      var sy = scatterY ? Math.random() * fxH : fxH + 28;
      if (style === 0) {
        // Double vector heart
        pushFx({
          kind: "heart_vec", variant: i % 2,
          x: sx, y: sy,
          vx: (Math.random() - 0.5) * 0.25, vy: -(0.5 + Math.random() * 0.45),
          drag: 0.998, sway: 0.35, swaySpeed: 0.02,
          size: 11 + Math.random() * 7,
          color: colors[i % colors.length],
          vrot: (Math.random() - 0.5) * 0.015,
          life: 7.5 + Math.random() * 2.0, maxLife: 9.5, holiday: true,
        });
      } else if (style === 1) {
        // Luminous ruby/pink rising bubble
        pushFx({
          kind: "bubble",
          x: sx, y: sy,
          vx: 0, vy: -(0.45 + Math.random() * 0.45),
          drag: 0.999, sway: 0.26, swaySpeed: 0.018,
          size: 4 + Math.random() * 6,
          color: "#ff85b3",
          life: 7.0 + Math.random() * 2.0, maxLife: 9.0, holiday: true,
        });
      } else if (style === 2) {
        // Winged love letter / pixel heart
        spawnAmbientSprite(["💌", "❤️‍🔥", "💖", "💝"], true, { x: sx, y: sy, vy: -(0.55 + Math.random() * 0.4), size: 26, life: 8.0 });
      } else {
        // Pre-rendered Sarky candy heart badge (zero fillText in tickFx!)
        var phrase = sarkyLines[Math.floor(Math.random() * sarkyLines.length)];
        var bSpr = getTextBadgeSprite(phrase, "#ff2a85", "#ffe4f0", "#ffffff", 11);
        pushFx({
          kind: "emoji", sprite: bSpr,
          x: sx, y: sy,
          vx: (Math.random() - 0.5) * 0.3, vy: -(0.48 + Math.random() * 0.38),
          drag: 0.998, sway: 0.38, swaySpeed: 0.02,
          size: bSpr.width * 0.95,
          vrot: (Math.random() - 0.5) * 0.012,
          mouseSlap: true,
          life: 8.0 + Math.random() * 2.0, maxLife: 10.0, holiday: true,
        });
      }
    }
  }

  function launchSarkyCupidWave(forceAudio) {
    SFX.cupidTwang(forceAudio);
    spawnHeartBurst(fxW * (0.28 + Math.random() * 0.44), fxH * (0.22 + Math.random() * 0.28));
    spawnValentineDrift(14, false);
  }

  // ---- 5) ST. PATRICK'S WEEK (Slow-Motion Golden Arcs, 3/4-Leaf Clovers, Horseshoes, Hats, Gold Dust) ----
  function eruptGoldPots(forceAudio, countPerPot) {
    SFX.goldClink(forceAudio);
    var glyphs = ["🪙", "🍀", "☘️", "🧲", "🎩", "✨"];
    var n = countPerPot || 12;
    [36, fxW - 86].forEach(function (px, sIdx) {
      var inward = sIdx === 0 ? 1 : -1;
      for (var i = 0; i < n; i++) {
        pushFx({
          kind: "emoji", sprite: getEmojiSprite(glyphs[i % glyphs.length]),
          x: px, y: fxH - 36,
          vx: inward * (1.2 + Math.random() * 2.4),
          vy: -(3.6 + Math.random() * 2.4),
          gravity: 0.032, drag: 0.994, sway: 0.18,
          size: 22 + Math.random() * 12,
          vrot: (Math.random() - 0.5) * 0.04,
          bounces: 2, mouseSlap: true,
          life: 5.8 + Math.random() * 1.8, maxLife: 7.6, holiday: true,
        });
      }
    });
    // Suspended emerald & gold dust
    for (var d = 0; d < 18; d++) {
      pushFx({
        kind: "star_bg",
        x: Math.random() * fxW, y: fxH * (0.3 + Math.random() * 0.65),
        vx: (Math.random() - 0.5) * 0.2, vy: -(0.22 + Math.random() * 0.28),
        drag: 0.999, size: 2 + Math.random() * 2.2,
        color: d % 2 === 0 ? "#ffd700" : "#00ff88",
        life: 6.5 + Math.random() * 2.0, maxLife: 8.5, holiday: true,
      });
    }
  }

  // ---- 6) EASTER EGG HUNT (5-Pattern Eggs, Flapping Butterflies, Daisies, Chicks, 5 Golden Eggs) ----
  function spawnEasterMeadow(count, scatterY) {
    if (document.hidden || REDUCED_MOTION) return;
    var cols = ["#ff7ac6", "#72efdd", "#ffe066", "#b8ff6b", "#c084fc"];
    for (var i = 0; i < count; i++) {
      var kind = i % 4;
      var sx = Math.random() * fxW;
      var sy = scatterY ? Math.random() * fxH : -22;
      if (kind === 0) {
        // Painted egg with 5 decorative patterns
        pushFx({
          kind: "egg_pattern", variant: i % 5, hatch: false,
          x: sx, y: sy,
          vx: (Math.random() - 0.5) * 0.35, vy: 0.55 + Math.random() * 0.45,
          drag: 0.996, sway: 0.35, swaySpeed: 0.022,
          size: 11 + Math.random() * 5,
          color: cols[i % cols.length], color2: "#ffffff",
          vrot: (Math.random() - 0.5) * 0.02,
          life: 7.2 + Math.random() * 2.0, maxLife: 9.2, holiday: true,
        });
      } else if (kind === 1) {
        // Flapping pastel butterfly gliding horizontally
        var dir = i % 2 === 0 ? 1 : -1;
        pushFx({
          kind: "butterfly",
          x: scatterY ? sx : (dir > 0 ? -24 : fxW + 24),
          y: 90 + Math.random() * (fxH * 0.65),
          vx: dir * (0.65 + Math.random() * 0.45),
          vy: (Math.random() - 0.5) * 0.22,
          drag: 1, sway: 0.2, swaySpeed: 0.04,
          size: 13 + Math.random() * 5,
          color: cols[i % cols.length], color2: cols[(i + 2) % cols.length],
          life: 8.5 + Math.random() * 2.5, maxLife: 11.0, holiday: true,
        });
      } else if (kind === 2) {
        // Full spring daisy flower
        pushFx({
          kind: "petal", variant: 1,
          x: sx, y: sy,
          vx: (Math.random() - 0.5) * 0.3, vy: 0.52 + Math.random() * 0.42,
          drag: 0.997, sway: 0.45, swaySpeed: 0.022,
          size: 8 + Math.random() * 4,
          color: i % 3 === 0 ? "#ffffff" : cols[i % cols.length],
          vrot: (Math.random() - 0.5) * 0.022,
          cursorBreeze: true,
          life: 7.5 + Math.random() * 2.0, maxLife: 9.5, holiday: true,
        });
      } else {
        spawnAmbientSprite(["🐣", "🌷", "🌼"], false, { x: sx, y: sy, vy: 0.58, size: 24, life: 7.8 });
      }
    }
  }

  function launchEasterWave(forceAudio) {
    SFX.win(forceAudio);
    var cols = ["#ff7ac6", "#72efdd", "#ffe066", "#b8ff6b", "#c084fc"];
    for (var i = 0; i < 10; i++) {
      pushFx({
        kind: "egg_pattern", variant: i % 5, hatch: true,
        x: fxW * (0.12 + i * 0.085), y: fxH - 32,
        vx: (Math.random() - 0.5) * 1.4, vy: -(3.6 + Math.random() * 1.4),
        gravity: 0.028, drag: 0.994, size: 14,
        color: cols[i % cols.length], color2: "#ffffff",
        vrot: (Math.random() - 0.5) * 0.03,
        life: 4.8, maxLife: 4.8, holiday: true,
      });
    }
    spawnEasterMeadow(12, false);
  }

  function spawnFiveEasterEggs() {
    if (!holidayStage) return;
    var found = 0;
    var spots = [
      { top: "17%", left: "4%" }, { top: "34%", right: "4%" },
      { top: "55%", left: "3%" }, { top: "71%", right: "5%" },
      { top: "84%", left: "11%" },
    ];
    if (holidayBannerPill) holidayBannerPill.textContent = "🐣 EASTER HUNT · 🥚 0 / 5 EGGS";
    spots.forEach(function (pos) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "easter-hidden-egg";
      btn.innerHTML = "🥚";
      btn.setAttribute("aria-label", "Hidden Golden Easter Egg");
      if (pos.top) btn.style.top = pos.top;
      if (pos.left) btn.style.left = pos.left;
      if (pos.right) btn.style.right = pos.right;
      btn.addEventListener("click", function () {
        if (btn.classList.contains("found")) return;
        btn.classList.add("found");
        found++;
        var r = btn.getBoundingClientRect();
        SFX.coin(true);
        spawnConfettiBurst(r.left + 22, r.top + 22, 34, ["#b8ff6b", "#ff7ac6", "#72efdd", "#ffe066", "#ffffff"]);
        if (holidayBannerPill) holidayBannerPill.textContent = "🐣 EASTER HUNT · 🥚 " + found + " / 5 EGGS";
        if (found >= 5) {
          SFX.win(true);
          showAchievement("EASTER EGG MASTER · 5/5 FOUND!");
          launchEasterWave(true);
        }
      });
      holidayStage.appendChild(btn);
    });
  }

  // ---- 7) SAKURA & SPRING (Zen Dance: Single Petals, 5-Petal Blossoms, Lanterns & Glowing Fireflies) ----
  function spawnSakuraZen(count, scatterY) {
    if (document.hidden || REDUCED_MOTION) return;
    var petalCols = ["#ff7eb6", "#ffb3d9", "#ffe4f0", "#ffffff"];
    for (var i = 0; i < count; i++) {
      var mode = i % 5;
      var sx = scatterY ? Math.random() * fxW : (Math.random() > 0.35 ? -20 - Math.random() * 80 : Math.random() * fxW);
      var sy = scatterY ? Math.random() * fxH : (Math.random() > 0.5 ? -20 : Math.random() * fxH * 0.55);
      if (mode <= 2) {
        // Curved single Sakura petal with slow 3D tumble (8-12s crossing)
        pushFx({
          kind: "petal", variant: 0,
          x: sx, y: sy,
          vx: 0.72 + Math.random() * 0.58,
          vy: 0.36 + Math.random() * 0.36,
          drag: 0.999, sway: 0.42, swaySpeed: 0.02,
          size: 6 + Math.random() * 6,
          color: petalCols[i % petalCols.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.024,
          cursorBreeze: true,
          life: 9.0 + Math.random() * 3.0, maxLife: 12.0, holiday: true,
        });
      } else if (mode === 3) {
        // Whole 5-petal Sakura blossom rotating slowly
        pushFx({
          kind: "petal", variant: 1,
          x: sx, y: sy,
          vx: 0.52 + Math.random() * 0.42,
          vy: 0.28 + Math.random() * 0.3,
          drag: 0.999, sway: 0.36, swaySpeed: 0.018,
          size: 10 + Math.random() * 5,
          color: i % 2 === 0 ? "#ff7eb6" : "#ffd1e6",
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.018,
          cursorBreeze: true,
          life: 9.5 + Math.random() * 2.5, maxLife: 12.0, holiday: true,
        });
      } else {
        // Luminous cyan/pink firefly orb or soft spring lantern
        pushFx({
          kind: "petal", variant: 2,
          x: scatterY ? sx : Math.random() * fxW,
          y: scatterY ? sy : fxH + 18,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -(0.35 + Math.random() * 0.35),
          drag: 0.999, sway: 0.45, swaySpeed: 0.022,
          size: 4 + Math.random() * 3.5,
          color: i % 2 === 0 ? "#7ef9ff" : "#ff7eb6",
          cursorBreeze: true,
          life: 8.5 + Math.random() * 2.5, maxLife: 11.0, holiday: true,
        });
      }
    }
  }

  function triggerSakuraGust(forceAudio) {
    SFX.breezeWhoosh(forceAudio);
    var petalCols = ["#ff7eb6", "#ffb3d9", "#ffe4f0", "#7ef9ff"];
    for (var i = 0; i < 42; i++) {
      pushFx({
        kind: "petal", variant: i % 4 === 0 ? 1 : 0,
        x: -20 - Math.random() * 140,
        y: Math.random() * fxH * 0.85,
        vx: 1.8 + Math.random() * 1.4,
        vy: 0.45 + Math.random() * 0.55,
        drag: 0.995, sway: 0.5, swaySpeed: 0.026,
        size: 7 + Math.random() * 6,
        color: petalCols[i % petalCols.length],
        rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.032,
        cursorBreeze: true,
        life: 8.0 + Math.random() * 2.5, maxLife: 10.5, holiday: true,
      });
    }
  }

  // ---- 8) ARCADE PIXEL WEEK (Authentic 80s Cadenced 3-Species Invaders + Smooth dt Turret + Power-Ups) ----
  function spawnSpaceInvadersBattle() {
    if (!holidayStage) return;
    // 3 distinct classic pixel-alien species
    var species = [
      '<svg viewBox="0 0 11 8" fill="#39ff14"><rect x="2" y="0" width="1" height="1"/><rect x="8" y="0" width="1" height="1"/><rect x="3" y="1" width="1" height="1"/><rect x="7" y="1" width="1" height="1"/><rect x="2" y="2" width="7" height="1"/><rect x="1" y="3" width="2" height="1"/><rect x="4" y="3" width="3" height="1"/><rect x="8" y="3" width="2" height="1"/><rect x="0" y="4" width="11" height="1"/><rect x="0" y="5" width="1" height="2"/><rect x="2" y="5" width="7" height="1"/><rect x="10" y="5" width="1" height="2"/><rect x="3" y="7" width="2" height="1"/><rect x="6" y="7" width="2" height="1"/></svg>',
      '<svg viewBox="0 0 11 8" fill="#00f0ff"><rect x="4" y="0" width="3" height="1"/><rect x="2" y="1" width="7" height="1"/><rect x="1" y="2" width="9" height="1"/><rect x="1" y="3" width="2" height="1"/><rect x="4" y="3" width="3" height="1"/><rect x="8" y="3" width="2" height="1"/><rect x="1" y="4" width="9" height="1"/><rect x="3" y="5" width="2" height="1"/><rect x="6" y="5" width="2" height="1"/><rect x="2" y="6" width="2" height="1"/><rect x="7" y="6" width="2" height="1"/><rect x="1" y="7" width="1" height="1"/><rect x="9" y="7" width="1" height="1"/></svg>',
      '<svg viewBox="0 0 11 8" fill="#ff00ff"><rect x="3" y="0" width="5" height="1"/><rect x="1" y="1" width="9" height="1"/><rect x="0" y="2" width="11" height="1"/><rect x="0" y="3" width="3" height="1"/><rect x="4" y="3" width="3" height="1"/><rect x="8" y="3" width="3" height="1"/><rect x="0" y="4" width="11" height="1"/><rect x="2" y="5" width="2" height="1"/><rect x="7" y="5" width="2" height="1"/><rect x="1" y="6" width="2" height="1"/><rect x="5" y="6" width="1" height="1"/><rect x="8" y="6" width="2" height="1"/></svg>',
    ];
    var aliens = [];
    var dir = 1;
    var offsetX = 0;

    function buildWave() {
      aliens.forEach(function (al) { if (al.parentNode) al.parentNode.removeChild(al); });
      aliens = [];
      offsetX = 0;
      var cols = 6;
      var rows = 3;
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "invader-alien";
          btn.innerHTML = species[r];
          btn.style.top = (76 + r * 36) + "px";
          btn.style.left = (12 + c * 14.2) + "%";
          btn.setAttribute("aria-label", "Arcade Alien");
          (function (el) {
            el.addEventListener("click", function (ev) {
              ev.stopPropagation();
              zapAlien(el, true, "+1000 PTS");
            });
          })(btn);
          holidayStage.appendChild(btn);
          aliens.push(btn);
        }
      }
    }
    window.__arcadeRebuildWave = buildWave;
    buildWave();

    // Classic stepped 80s arcade march every 650ms!
    holidayIntervals.push(setInterval(function () {
      if (document.hidden) return;
      var aliveList = aliens.filter(function (a) { return a.style.visibility !== "hidden"; });
      if (!aliveList.length) {
        spawnScorePop(fxW * 0.5, 130, "WAVE CLEAR! +5000");
        buildWave();
        return;
      }
      offsetX += dir * 16;
      if (Math.abs(offsetX) > 48) dir *= -1;
      aliveList.forEach(function (al, idx) {
        al.style.transform = "translate3d(" + offsetX + "px," + ((idx % 2 === 0 ? 1 : -1) * (dir > 0 ? 3 : -3)) + "px,0)";
      });
      // Occasional readable alien laser shot downward
      if (Math.random() > 0.35) {
        var shooter = aliveList[Math.floor(Math.random() * aliveList.length)];
        var sr = shooter.getBoundingClientRect();
        pushFx({
          kind: "laser", x: sr.left + 17, y: sr.bottom,
          vx: 0, vy: 4.5, color: "#ff00ff", life: 2.2, maxLife: 2.2, holiday: true,
        });
      }
    }, 650));

    // Smooth dt-driven bottom laser ship patrolling calmly (~11s across screen)
    var turret = document.createElement("div");
    turret.className = "arcade-turret";
    turret.innerHTML = '<svg viewBox="0 0 44 26" width="52" height="32"><rect x="19" y="0" width="6" height="8" fill="#39ff14"/><rect x="10" y="8" width="24" height="8" fill="#00f0ff"/><rect x="2" y="16" width="40" height="10" fill="#39ff14"/></svg>';
    holidayStage.appendChild(turret);
    var tx = fxW * 0.5;
    var tDir = 1;
    var lastTurretT = 0;
    function stepTurret(now) {
      if (!turret.parentNode) return;
      if (!lastTurretT) lastTurretT = now;
      var dt = Math.min(0.05, (now - lastTurretT) / 1000);
      lastTurretT = now;
      tx += tDir * (fxW / 11) * dt;
      if (tx > fxW - 76) tDir = -1;
      if (tx < 24) tDir = 1;
      turret.style.transform = "translate3d(" + tx + "px,0,0)";
      holidayRafs.push(requestAnimationFrame(stepTurret));
    }
    holidayRafs.push(requestAnimationFrame(stepTurret));

    // Well-paced auto laser shot every 1.4s + floating power-ups
    holidayIntervals.push(setInterval(function () {
      if (document.hidden || !turret.parentNode) return;
      var aliveList = aliens.filter(function (a) { return a.style.visibility !== "hidden"; });
      if (!aliveList.length) return;
      var best = aliveList[Math.floor(Math.random() * aliveList.length)];
      var br = best.getBoundingClientRect();
      pushFx({ kind: "laser", x: tx + 26, y: fxH - 36, vx: (br.left + 17 - (tx + 26)) * 0.04, vy: -9.5, color: "#39ff14", life: 1.2, maxLife: 1.2, holiday: true });
      holidayTimeouts.push(setTimeout(function () {
        if (best.style.visibility !== "hidden") zapAlien(best, false, Math.random() > 0.72 ? "CRITICAL!" : "+1000");
      }, 280));
    }, 1450));

    // Floating Arcade Power-Ups (1UP, ★, coins)
    holidayIntervals.push(setInterval(function () {
      if (document.hidden) return;
      var pu = ["1UP", "★ 500", "COIN"];
      var pick = pu[Math.floor(Math.random() * pu.length)];
      var bSpr = getTextBadgeSprite(pick, "#05060b", "#39ff14", "#39ff14", 11);
      pushFx({
        kind: "emoji", sprite: bSpr,
        x: 60 + Math.random() * Math.max(80, fxW - 120), y: fxH + 24,
        vx: 0, vy: -0.65, drag: 1, sway: 0.3, swaySpeed: 0.025,
        size: bSpr.width, life: 8.0, maxLife: 8.0, holiday: true,
      });
    }, 2400));

    // Bonus red mother UFO gliding calmly across the top every 12s (11s crossing)
    function launchMotherUfo() {
      if (!holidayStage || document.hidden) return;
      var ufo = document.createElement("button");
      ufo.type = "button";
      ufo.className = "arcade-bonus-ufo";
      ufo.textContent = "🛸";
      ufo.style.filter = "hue-rotate(150deg)";
      ufo.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var ur = ufo.getBoundingClientRect();
        SFX.win(true);
        spawnScorePop(ur.left + 14, ur.top + 10, "BONUS +5000!");
        spawnConfettiBurst(ur.left + 14, ur.top + 10, 32, ["#ff0055", "#39ff14", "#ffd700"]);
        if (ufo.parentNode) ufo.parentNode.removeChild(ufo);
      });
      holidayStage.appendChild(ufo);
      var st = performance.now();
      var dur = 11000;
      function stepU(now) {
        var p = (now - st) / dur;
        if (p >= 1 || !ufo.parentNode) { if (ufo.parentNode) ufo.parentNode.removeChild(ufo); return; }
        ufo.style.transform = "translate3d(" + (-80 + (window.innerWidth + 180) * p) + "px,0,0)";
        holidayRafs.push(requestAnimationFrame(stepU));
      }
      holidayRafs.push(requestAnimationFrame(stepU));
    }
    launchMotherUfo();
    holidayIntervals.push(setInterval(launchMotherUfo, 12000));
  }

  function spawnScorePop(x, y, txt) {
    if (!holidayStage) return;
    var el = document.createElement("span");
    el.className = "score-pop";
    el.textContent = txt;
    el.style.left = x + "px";
    el.style.top = y + "px";
    holidayStage.appendChild(el);
    holidayTimeouts.push(setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 900));
  }

  function zapAlien(alienEl, forceAudio, label) {
    var r = alienEl.getBoundingClientRect();
    var ax = r.left + r.width * 0.5;
    var ay = r.top + r.height * 0.5;
    SFX.laserZap(forceAudio);
    pushFx({ kind: "laser", x: ax, y: fxH, vx: 0, vy: -14, color: "#39ff14", life: 0.7, maxLife: 0.7, holiday: true });
    spawnConfettiBurst(ax, ay, 18, ["#39ff14", "#ff00ff", "#00f0ff", "#ffffff"]);
    spawnScorePop(ax - 24, ay - 8, label || "+1000 PTS");
    alienEl.style.visibility = "hidden";
  }

  function triggerLaserBarrage(forceAudio) {
    SFX.laserZap(forceAudio);
    var aliens = Array.from(document.querySelectorAll(".invader-alien")).filter(function (a) { return a.style.visibility !== "hidden"; });
    aliens.slice(0, 6).forEach(function (al, idx) {
      holidayTimeouts.push(setTimeout(function () { zapAlien(al, forceAudio && idx === 0, "+1000"); }, idx * 140));
    });
  }

  // ---- 9) SOLSTICE LUNA PARK (Slow Ferris Wheel, Scenic 4-Car Coaster, Glowing Balloons, Tickets & Distant Fireworks) ----
  function launchRollercoaster(forceAudio) {
    SFX.partyHorn(forceAudio);
    pushActor({
      type: "coaster", x: -200, y: 120 + Math.random() * 110,
      vx: fxW / (11 * 60), variant: Math.random() * Math.PI,
      life: 16,
    });
    launchFireworkRocket(fxW * (0.25 + Math.random() * 0.5), fxH * 0.2, "double_peony", false);
  }

  // ---- 10) PIRATE ISLAND (2 Opposing Galleons on 16s Crossing, Parabolic Broadsides, Gliding Seagulls) ----
  function firePirateBroadside(forceAudio) {
    SFX.cannonBoom(forceAudio);
    for (var b = 0; b < 3; b++) {
      holidayTimeouts.push(setTimeout(function () {
        var fromLeft = Math.random() > 0.5;
        pushFx({
          kind: "rocket", variant: "pirate_cannon",
          x: fromLeft ? 48 : fxW - 48, y: fxH - 42,
          vx: (fromLeft ? 1 : -1) * (2.2 + Math.random() * 1.4),
          vy: -(4.2 + Math.random() * 1.4),
          gravity: 0.044, drag: 0.996,
          targetY: fxH * (0.24 + Math.random() * 0.24),
          color: "#fbbf24", life: 3.6, maxLife: 3.6, holiday: true,
        });
      }, b * 360));
    }
  }

  // ---- 11) SUMMER / FERRAGOSTO (Chill Dense Beach Icons, Iridescent Bubbles, Gliding Seagulls) ----
  function dropSummerBeachBalls(forceAudio, count) {
    if (forceAudio) SFX.beachBounce(true);
    var glyphs = ["🏖️", "🍉", "🍦", "⭐", "🦩", "🕶️", "🌴", "🌺"];
    var n = count || 8;
    for (var i = 0; i < n; i++) {
      pushFx({
        kind: "emoji", sprite: getEmojiSprite(glyphs[i % glyphs.length]),
        x: 40 + Math.random() * Math.max(100, fxW - 80),
        y: -30 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 0.85,
        vy: 0.55 + Math.random() * 0.65,
        gravity: 0.016, drag: 0.994, sway: 0.35, swaySpeed: 0.02,
        size: 28 + Math.random() * 12,
        vrot: (Math.random() - 0.5) * 0.025,
        bounces: 3, mouseSlap: true,
        life: 7.5 + Math.random() * 2.5, maxLife: 10.0, holiday: true,
      });
    }
    for (var b = 0; b < 10; b++) {
      pushFx({
        kind: "bubble",
        x: Math.random() * fxW, y: fxH - 12,
        vx: (Math.random() - 0.5) * 0.25, vy: -(0.45 + Math.random() * 0.45),
        drag: 0.999, sway: 0.3, swaySpeed: 0.02,
        size: 4 + Math.random() * 6, color: "#00e5ff",
        life: 6.5 + Math.random() * 2.0, maxLife: 8.5, holiday: true,
      });
    }
  }

  // ---- 12) BACK TO SCHOOL (16+ Slow Gliding 3-Model Paper Planes + Chalk Formulas/Music/Grades) ----
  function spawnChalkElements(count, scatterY) {
    if (document.hidden || REDUCED_MOTION) return;
    var formulas = ["A+", "10+", "E=mc²", "π ≈ 3.14", "∑ x²", "♪ ♫", "★ 100%"];
    var cols = ["#eaff00", "#38bdf8", "#fb7185", "#ffffff"];
    for (var i = 0; i < count; i++) {
      if (i % 3 === 0) {
        var ftxt = formulas[Math.floor(Math.random() * formulas.length)];
        var bSpr = getTextBadgeSprite(ftxt, "rgba(11,16,29,0.8)", cols[i % cols.length], cols[i % cols.length], 12);
        pushFx({
          kind: "emoji", sprite: bSpr,
          x: Math.random() * fxW, y: scatterY ? Math.random() * fxH : fxH + 24,
          vx: (Math.random() - 0.5) * 0.25, vy: -(0.42 + Math.random() * 0.35),
          drag: 0.999, sway: 0.3, swaySpeed: 0.02,
          size: bSpr.width, vrot: (Math.random() - 0.5) * 0.012,
          life: 7.5 + Math.random() * 2.5, maxLife: 10.0, holiday: true,
        });
      } else {
        spawnAmbientSprite(["✏️", "📐", "📚", "⭐", "🎒"], true, {
          y: scatterY ? Math.random() * fxH : fxH + 24,
          vy: -(0.45 + Math.random() * 0.35), size: 25, life: 8.0,
        });
      }
    }
  }

  function launchPaperFleet(forceAudio) {
    SFX.breezeWhoosh(forceAudio);
    var cols = ["#eaff00", "#38bdf8", "#fb7185", "#ffffff"];
    for (var i = 0; i < 6; i++) {
      var fromLeft = i % 2 === 0;
      pushActor({
        type: "paper_plane", variant: i % 3,
        x: fromLeft ? -40 - i * 45 : fxW + 40 + i * 45,
        y: 105 + Math.random() * (fxH * 0.52),
        vx: (fromLeft ? 1 : -1) * (fxW / ((11.5 + Math.random() * 3.5) * 60)),
        vy: (Math.random() - 0.5) * 0.12,
        speed: 0.8 + Math.random() * 0.5,
        size: 16 + (i % 2) * 5, dir: fromLeft ? 1 : -1,
        color: cols[i % cols.length], color2: "#38bdf8",
        life: 16,
      });
    }
    spawnChalkElements(6, false);
  }

  // ---- 13) COSMIC SPACE (Hypnotic 3-Depth Starfield, Ringed Planets, Calm UFOs & Progressive Rockets) ----
  function launchOrbitalRocket(forceAudio) {
    SFX.warpRocket(forceAudio);
    [0.24, 0.5, 0.76].forEach(function (pct, idx) {
      holidayTimeouts.push(setTimeout(function () {
        pushFx({
          kind: "rocket", variant: "double_peony",
          x: fxW * pct, y: fxH + 12,
          vx: (Math.random() - 0.5) * 0.35, vy: -4.2,
          gravity: -0.025, drag: 1, targetY: fxH * 0.18,
          color: "#22d3ee", life: 2.6, maxLife: 2.6, holiday: true,
        });
      }, idx * 320));
    });
    // Occasional long graceful deep-space meteor
    pushActor({
      type: "shooting_star",
      x: -40, y: 75 + Math.random() * (fxH * 0.35),
      vx: 4.2, vy: 1.4, color: "#a78bfa", life: 4.0,
    });
    var cards = document.querySelectorAll(".spotlight-card, .app-card");
    if (cards.length) {
      var pick = cards[Math.floor(Math.random() * Math.min(cards.length, 4))];
      pick.classList.add("ufo-levitate");
      holidayTimeouts.push(setTimeout(function () { pick.classList.remove("ufo-levitate"); }, 2200));
    }
  }

  // ---- 14) HALLOWEEN (Slow Gothic Bats, Drifting Ghosts, Pumpkins, Autumn Leaves, Spaced Lightning 9-11s) ----
  function spawnHalloweenDrift(count, scatterY) {
    if (document.hidden || REDUCED_MOTION) return;
    var leafCols = ["#ff6b00", "#f59e0b", "#ef4444", "#a855f7"];
    for (var i = 0; i < count; i++) {
      var m = i % 3;
      if (m === 0) {
        // Tumbling autumn leaf
        pushFx({
          kind: "leaf",
          x: Math.random() * fxW,
          y: scatterY ? Math.random() * fxH : -18,
          vx: 0.35 + Math.random() * 0.3,
          vy: 0.52 + Math.random() * 0.42,
          drag: 0.998, sway: 0.52, swaySpeed: 0.022,
          size: 9 + Math.random() * 5,
          color: leafCols[i % leafCols.length],
          rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.026,
          cursorBreeze: true,
          life: 8.0 + Math.random() * 2.5, maxLife: 10.5, holiday: true,
        });
      } else if (m === 1) {
        spawnAmbientSprite(["👻", "🎃"], false, {
          y: scatterY ? Math.random() * fxH : -28,
          vy: 0.48 + Math.random() * 0.32, sway: 0.55, size: 28, life: 8.5, mouseSlap: true,
        });
      } else {
        spawnAmbientSprite(["🍬", "🦴", "🕯️"], true, {
          y: scatterY ? Math.random() * fxH : fxH + 26,
          vy: -(0.45 + Math.random() * 0.3), sway: 0.38, size: 24, life: 8.0,
        });
      }
    }
  }

  function triggerHalloweenStorm(forceAudio) {
    SFX.spookyThunder(forceAudio);
    var flash = document.getElementById("halloweenFlash");
    if (flash) {
      flash.classList.add("strike");
      holidayTimeouts.push(setTimeout(function () { flash.classList.remove("strike"); }, 140));
      holidayTimeouts.push(setTimeout(function () { flash.classList.add("strike"); }, 260));
      holidayTimeouts.push(setTimeout(function () { flash.classList.remove("strike"); }, 400));
    }
    spawnHalloweenDrift(10, false);
  }

  // ---- 15) BLACK FRIDAY (40 Slow Hypnotic Matrix Columns, Isometric Wireframe Cubes & Levitating Holo Tags) ----
  function triggerCyberOverclock(forceAudio) {
    SFX.glitch(forceAudio);
    document.body.classList.add("bf-overclock");
    holidayTimeouts.push(setTimeout(function () { document.body.classList.remove("bf-overclock"); }, 2400));
    var tags = ["VIP", "FREE PLAY", "CYBER WEEK", "ZERO BOREDOM", "GOLD DROP"];
    for (var i = 0; i < 4; i++) {
      var tSpr = getTextBadgeSprite(tags[Math.floor(Math.random() * tags.length)], "#030305", i % 2 === 0 ? "#ffd60a" : "#ff0055", "#ffd60a", 12);
      pushFx({
        kind: "emoji", sprite: tSpr,
        x: fxW * (0.14 + i * 0.23), y: fxH + 24,
        vx: (Math.random() - 0.5) * 0.25, vy: -(0.55 + Math.random() * 0.35),
        drag: 0.999, sway: 0.28, swaySpeed: 0.02,
        size: tSpr.width, life: 7.5, maxLife: 7.5, holiday: true,
      });
    }
    // Slow rotating isometric wireframe cubes
    for (var c = 0; c < 6; c++) {
      pushFx({
        kind: "wire_cube",
        x: fxW * (0.1 + Math.random() * 0.8),
        y: fxH * (0.15 + Math.random() * 0.65),
        vx: (Math.random() - 0.5) * 0.25, vy: -(0.22 + Math.random() * 0.22),
        drag: 1, size: 12 + Math.random() * 10,
        color: c % 2 === 0 ? "#ffd60a" : "#ff0055",
        vrot: (Math.random() > 0.5 ? 1 : -1) * 0.015,
        life: 8.0 + Math.random() * 2.0, maxLife: 10.0, holiday: true,
      });
    }
    spawnShockwave(fxW * 0.5, fxH * 0.42, "#ffd60a", 2);
  }

  // ---- 16) CHRISTMAS (240+ Slow 3-Depth Snowflakes, 13.5s Majestic Santa Sleigh, Parachute Gifts & Comets) ----
  function spawnSnowflake(burstCount, scatterY) {
    if (document.hidden || REDUCED_MOTION) return;
    var n = burstCount || 4;
    for (var i = 0; i < n; i++) {
      var depth = i % 3;
      if (depth === 0) {
        // Distant tiny snow
        pushFx({
          kind: "star_bg",
          x: Math.random() * fxW, y: scatterY ? Math.random() * fxH : -10,
          vx: (Math.random() - 0.5) * 0.15, vy: 0.3 + Math.random() * 0.25,
          drag: 1, sway: 0.22, swaySpeed: 0.016,
          size: 1.6 + Math.random() * 1.4, color: "#e0f2fe",
          cursorBreeze: true, life: 10.0 + Math.random() * 3.0, maxLife: 13.0, holiday: true,
        });
      } else if (depth === 1) {
        // Mid swaying snowflake
        pushFx({
          kind: "confetti", shape: 1,
          x: Math.random() * fxW, y: scatterY ? Math.random() * fxH : -14,
          vx: (Math.random() - 0.5) * 0.2, vy: 0.52 + Math.random() * 0.4,
          drag: 0.999, sway: 0.45, swaySpeed: 0.02,
          size: 5 + Math.random() * 4, color: "#ffffff",
          cursorBreeze: true, life: 8.5 + Math.random() * 3.0, maxLife: 11.5, holiday: true,
        });
      } else {
        // Foreground crystal dendrite
        pushFx({
          kind: "dendrite", variant: i % 3,
          x: Math.random() * fxW, y: scatterY ? Math.random() * fxH : -22,
          vx: (Math.random() - 0.5) * 0.25, vy: 0.68 + Math.random() * 0.45,
          drag: 0.999, sway: 0.42, swaySpeed: 0.018,
          size: 8 + Math.random() * 6, color: "#f0f9ff",
          vrot: (Math.random() - 0.5) * 0.014,
          cursorBreeze: true, life: 8.0 + Math.random() * 3.0, maxLife: 11.0, holiday: true,
        });
      }
    }
  }

  function dropChristmasParachuteGift(gx, gy) {
    if (!holidayStage) return;
    var gift = document.createElement("button");
    gift.type = "button";
    gift.className = "santa-parachute-gift";
    gift.innerHTML = '<span class="chute-sway-inner"><span class="chute-canopy"></span><span class="chute-strings"></span><span class="chute-box">🎁</span></span>';
    gift.style.left = Math.max(24, Math.min(window.innerWidth - 74, gx)) + "px";
    gift.style.top = gy + "px";
    gift.setAttribute("aria-label", "Catch Santa Parachute Gift");
    var y = gy;
    var done = false;
    var lastT = 0;
    function popG(e) {
      if (done) return;
      done = true;
      if (e) e.stopPropagation();
      var r = gift.getBoundingClientRect();
      SFX.coin(true);
      spawnConfettiBurst(r.left + 20, r.top + 30, 26, ["#ef4444", "#22c55e", "#ffd700", "#ffffff"]);
      if (gift.parentNode) gift.parentNode.removeChild(gift);
    }
    gift.addEventListener("click", popG);
    gift.addEventListener("pointerenter", popG);
    holidayStage.appendChild(gift);
    function stepG(now) {
      if (done || !gift.parentNode) return;
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      // Gentle 8-10s parachute descent!
      y += 88 * dt;
      gift.style.top = y + "px";
      if (y > window.innerHeight + 80) {
        done = true;
        if (gift.parentNode) gift.parentNode.removeChild(gift);
        return;
      }
      holidayRafs.push(requestAnimationFrame(stepG));
    }
    holidayRafs.push(requestAnimationFrame(stepG));
  }

  function launchSantaConvoy(forceAudio) {
    if (!holidayStage || document.hidden || REDUCED_MOTION) return;
    SFX.jingleBells(forceAudio);
    var convoy = document.createElement("div");
    convoy.className = "santa-convoy";
    convoy.innerHTML =
      '<div class="santa-bubble">HO HO HO! 🎁</div>' +
      '<svg viewBox="0 0 380 86" width="380" height="86" fill="none">' +
      '<path d="M12 68 Q45 78 96 68 L112 58" stroke="#ffd700" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M16 40 L94 40 L102 62 L24 62 Z" fill="#dc2626" stroke="#ffd700" stroke-width="2.5"/>' +
      '<circle cx="48" cy="27" r="10" fill="#fde68a"/><path d="M36 22 Q48 8 60 22 Z" fill="#ef4444"/><circle cx="59" cy="14" r="3.5" fill="#fff"/>' +
      '<rect x="64" y="26" width="14" height="14" rx="2" fill="#22c55e" stroke="#ffd700" stroke-width="1.6"/>' +
      '<rect x="78" y="30" width="12" height="10" rx="2" fill="#38bdf8" stroke="#fff" stroke-width="1.4"/>' +
      '<path d="M104 46 L338 42" stroke="#ffd700" stroke-width="1.8" stroke-dasharray="5 3"/>' +
      '<g fill="#b45309" stroke="#fde68a" stroke-width="1.2">' +
      '<ellipse cx="165" cy="48" rx="16" ry="8"/><circle cx="179" cy="37" r="6"/><path d="M179 31 L184 22 M177 31 L173 23" stroke="#fde68a" stroke-width="1.6"/>' +
      '<ellipse cx="222" cy="44" rx="16" ry="8"/><circle cx="236" cy="33" r="6"/><path d="M236 27 L241 18 M234 27 L230 19" stroke="#fde68a" stroke-width="1.6"/>' +
      '<ellipse cx="279" cy="47" rx="16" ry="8"/><circle cx="293" cy="36" r="6"/><path d="M293 30 L298 21 M291 30 L287 22" stroke="#fde68a" stroke-width="1.6"/>' +
      '<ellipse cx="336" cy="43" rx="17" ry="8.5"/><circle cx="351" cy="32" r="6.5"/><path d="M351 25 L356 16 M349 25 L345 17" stroke="#fde68a" stroke-width="1.6"/>' +
      '</g><circle cx="358" cy="33" r="4.5" fill="#ff1e56"/></svg>';
    holidayStage.appendChild(convoy);

    // Golden Christmas comet across the sky
    pushActor({
      type: "shooting_star", x: -40, y: 110,
      vx: 3.4, vy: 0.75, color: "#ffd700", life: 5.5,
    });

    var start = performance.now();
    // Majestic 13.5-second sleigh crossing!
    var duration = 13500;
    var drops = [0.24, 0.5, 0.74];
    var dropped = {};
    function stepConvoy(now) {
      var p = (now - start) / duration;
      if (p >= 1 || !convoy.parentNode) {
        if (convoy.parentNode) convoy.parentNode.removeChild(convoy);
        return;
      }
      var x = -420 + (window.innerWidth + 860) * p;
      var y = 78 + Math.sin(p * Math.PI * 3.5) * 24;
      convoy.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      if (Math.random() > 0.72) {
        pushFx({
          kind: "star_bg", x: x + 28, y: y + 54,
          vx: -0.35, vy: 0.25, drag: 0.99, size: 2.2,
          color: "#ffd700", life: 2.2, maxLife: 2.2, holiday: true,
        });
      }
      drops.forEach(function (mark) {
        if (!dropped[mark] && p >= mark) {
          dropped[mark] = true;
          dropChristmasParachuteGift(x + 68, y + 66);
        }
      });
      holidayRafs.push(requestAnimationFrame(stepConvoy));
    }
    holidayRafs.push(requestAnimationFrame(stepConvoy));
  }

  function applyHolidayTheme(key) {
    clearHolidayEngine();
    var now = new Date();
    var resolved = key === "auto" ? detectHolidayForDate(now) : key;
    activeHoliday = resolved || "none";
    if (resolved === "none" || !resolved) {
      document.body.removeAttribute("data-holiday");
      return;
    }
    document.body.setAttribute("data-holiday", resolved);
    if (HOLIDAY_SHOW_LABELS[resolved]) {
      setShowButton(HOLIDAY_SHOW_LABELS[resolved]);
    }

    var badgeHtml = getHolidayBadgeHtml(resolved);
    if (badgeHtml) {
      if (navHolidayBadge) { navHolidayBadge.innerHTML = badgeHtml; navHolidayBadge.classList.add("active"); }
      if (heroHolidayBadge) { heroHolidayBadge.innerHTML = badgeHtml; heroHolidayBadge.classList.add("active"); }
    }

    if (resolved === "new_year") {
      // 1) NEW YEAR'S PARTY (Majestic 6-Variety Pyro Hang-Time + Champagne Bubbles + Metallic Confetti + Lanterns)
      function updateNYBanner() {
        if (!holidayBannerPill) return;
        var cur = new Date();
        holidayBannerPill.classList.add("active");
        if (cur.getMonth() === 11) {
          var nextYear = cur.getFullYear() + 1;
          var target = new Date(nextYear, 0, 1, 0, 0, 0);
          var diff = Math.max(0, Math.floor((target - cur) / 1000));
          var days = Math.floor(diff / 86400);
          var h = String(Math.floor((diff % 86400) / 3600)).padStart(2, "0");
          var m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
          var s = String(diff % 60).padStart(2, "0");
          var timeText = (days > 0 ? days + " DAYS : " : "") + h + " HOURS : " + m + " MINUTES : " + s + " SECONDS";
          holidayBannerPill.textContent = "🎆 NEW YEAR'S EVE COUNTDOWN · " + timeText;
        } else {
          var yr = cur.getFullYear();
          holidayBannerPill.textContent = "🥂 HAPPY NEW YEAR " + yr + "!";
        }
      }
      updateNYBanner();
      holidayIntervals.push(setInterval(updateNYBanner, 1000));

      // Immediate welcoming sky + ambient champagne bubbles & lanterns
      seedNewYearAtmosphere();
      launchFireworkRocket(fxW * 0.24, fxH * 0.22, "weeping_willow", false);
      holidayTimeouts.push(setTimeout(function () { launchFireworkRocket(fxW * 0.74, fxH * 0.19, "double_peony", false); }, 550));
      holidayTimeouts.push(setTimeout(function () { launchFireworkRocket(fxW * 0.5, fxH * 0.16, "palm_comet", false); }, 1150));

      // Graceful 1.85s cadence (single or soft staggered pair) + wide choreography every 9s
      holidayIntervals.push(setInterval(function () {
        if (document.hidden) return;
        launchFireworkRocket(undefined, undefined, "", false);
        if (Math.random() > 0.58) {
          holidayTimeouts.push(setTimeout(function () {
            if (!document.hidden) launchFireworkRocket(undefined, undefined, "", false);
          }, 420));
        }
      }, 1850));
      holidayIntervals.push(setInterval(function () {
        if (!document.hidden) launchGrandFinaleVolley(false);
      }, 9000));
      holidayIntervals.push(setInterval(function () {
        if (document.hidden) return;
        // Continuous champagne bubbles & slow metallic confetti
        pushFx({
          kind: "bubble", x: Math.random() * fxW, y: fxH + 14,
          vx: 0, vy: -(0.38 + Math.random() * 0.42),
          drag: 0.999, sway: 0.24, swaySpeed: 0.02,
          size: 3.5 + Math.random() * 4.5, color: Math.random() > 0.5 ? "#ffd700" : "#ffe57f",
          life: 7.5, maxLife: 7.5, holiday: true,
        });
        if (Math.random() > 0.4) {
          pushFx({
            kind: "confetti", shape: Math.floor(Math.random() * 4),
            x: Math.random() * fxW, y: -14,
            vx: (Math.random() - 0.5) * 0.35, vy: 0.5 + Math.random() * 0.45,
            drag: 0.997, sway: 0.45, swaySpeed: 0.022,
            size: 6 + Math.random() * 4,
            color: Math.random() > 0.5 ? "#ffd700" : "#e2e8f0",
            vrot: (Math.random() - 0.5) * 0.025,
            life: 8.0, maxLife: 8.0, holiday: true,
          });
        }
      }, 420));

      holidayClickHandler = function (e) {
        if (e.target.closest("a, button, input, select, textarea, .app-card, .spotlight-card")) return;
        launchFireworkRocket(e.clientX, Math.min(e.clientY, fxH * 0.55), "", false);
      };
      document.addEventListener("click", holidayClickHandler);
    } else if (resolved === "winter_frost") {
      if (holidayLightsBar) holidayLightsBar.classList.add("is-frost");
      if (holidayEdgeFx) holidayEdgeFx.innerHTML = '<div class="frost-edge-frame"></div>';
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "❄️ WINTER FROST WEEK"; }
      spawnWinterLayer(135, true);
      holidayIntervals.push(setInterval(function () { spawnWinterLayer(5, false); }, 280));
      holidayIntervals.push(setInterval(function () {
        if (!document.hidden) triggerFreezeRay(false, false);
      }, 8500));
    } else if (resolved === "carnival") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🎭 CARNIVAL ARCADE PARTY"; }
      spawnCarnivalDrift(160, true);
      // 12 placidly ascending balloons & Venetian masks (~13-16s ascent)
      var cGlyphs = ["🎈", "🎭", "🎊", "🪅"];
      for (var cb = 0; cb < 12; cb++) {
        pushActor({
          type: "balloon_float",
          sprite: getEmojiSprite(cGlyphs[cb % cGlyphs.length]),
          x: 40 + Math.random() * Math.max(100, fxW - 80),
          y: Math.random() * fxH,
          vy: -(0.45 + Math.random() * 0.32),
          size: 30 + Math.random() * 12,
          life: 99999,
        });
      }
      holidayIntervals.push(setInterval(function () { spawnCarnivalDrift(6, false); }, 320));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) fireCarnivalCannons(false); }, 8500));
    } else if (resolved === "valentine") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "💘 SARKY VALENTINE'S EDITION"; }
      // 3 calm gliding Cupids (~13s smooth crossing)
      for (var cu = 0; cu < 3; cu++) {
        var dirC = cu % 2 === 0 ? 1 : -1;
        pushActor({
          type: "cupid",
          x: (fxW / 3) * cu, y: 105 + cu * 95,
          vx: dirC * (fxW / (13 * 60)), size: 40,
          timer: cu * 0.9, life: 99999,
        });
      }
      spawnValentineDrift(55, true);
      holidayIntervals.push(setInterval(function () { spawnValentineDrift(4, false); }, 650));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchSarkyCupidWave(false); }, 7500));
    } else if (resolved === "st_patrick") {
      if (holidayHeroBackdrop) {
        holidayHeroBackdrop.innerHTML =
          '<svg class="stpat-rainbow-svg" viewBox="0 0 600 180" fill="none">' +
          '<path d="M20 180 A280 280 0 0 1 580 180" stroke="#ef4444" stroke-width="10" opacity="0.72"/>' +
          '<path d="M32 180 A268 268 0 0 1 568 180" stroke="#f59e0b" stroke-width="10" opacity="0.72"/>' +
          '<path d="M44 180 A256 256 0 0 1 556 180" stroke="#ffd700" stroke-width="10" opacity="0.76"/>' +
          '<path d="M56 180 A244 244 0 0 1 544 180" stroke="#00ff88" stroke-width="10" opacity="0.8"/>' +
          '<path d="M68 180 A232 232 0 0 1 532 180" stroke="#00f0ff" stroke-width="10" opacity="0.72"/>' +
          '<path d="M80 180 A220 220 0 0 1 520 180" stroke="#a855f7" stroke-width="10" opacity="0.68"/></svg>';
      }
      if (holidayEdgeFx) holidayEdgeFx.innerHTML = '<span class="gold-pot-corner left">🪙🏺</span><span class="gold-pot-corner right">🏺🪙</span>';
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🍀 ST. PATRICK'S LUCKY WEEK"; }
      eruptGoldPots(false, 12);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) eruptGoldPots(false, 5); }, 2200));
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["🍀", "☘️", "🪙", "🎩", "🧲"], false, { size: 28, vy: 0.62, life: 7.5 }); }, 480));
    } else if (resolved === "easter") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🐣 EASTER EGG HUNT"; }
      // 3 calm hopping bunnies (~14-16s crossing)
      for (var eb = 0; eb < 3; eb++) {
        var bDir = eb % 2 === 0 ? 1 : -1;
        pushActor({
          type: "easter_bunny", x: (fxW / 3) * eb, dir: bDir,
          vx: bDir * (fxW / ((14 + eb) * 60)), timer: eb * 0.7, life: 99999,
        });
      }
      spawnFiveEasterEggs();
      spawnEasterMeadow(65, true);
      holidayIntervals.push(setInterval(function () { spawnEasterMeadow(4, false); }, 580));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchEasterWave(false); }, 8500));
    } else if (resolved === "sakura_spring") {
      if (holidayHeroBackdrop) {
        var branchSvg = '<svg viewBox="0 0 140 60" fill="none"><path d="M0 10 Q55 12 128 42" stroke="#831843" stroke-width="4" stroke-linecap="round"/><path d="M40 16 Q68 32 90 50" stroke="#831843" stroke-width="2.5"/><circle cx="38" cy="14" r="6" fill="#ff7eb6"/><circle cx="64" cy="20" r="7" fill="#ffb3d9"/><circle cx="92" cy="30" r="6.5" fill="#ff7eb6"/><circle cx="118" cy="40" r="6" fill="#ffd1e6"/><circle cx="82" cy="44" r="5.5" fill="#7ef9ff"/></svg>';
        holidayHeroBackdrop.innerHTML = '<div class="sakura-branch left">' + branchSvg + '</div><div class="sakura-branch right">' + branchSvg + '</div>';
      }
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🌸 SAKURA & SPRING WEEK"; }
      spawnSakuraZen(185, true);
      holidayIntervals.push(setInterval(function () { spawnSakuraZen(5, false); }, 280));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) triggerSakuraGust(false); }, 8500));
    } else if (resolved === "arcade_pixel") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "👾 ARCADE PIXEL WEEK"; }
      spawnSpaceInvadersBattle();
    } else if (resolved === "solstice_lunapark") {
      if (holidayLightsBar) {
        holidayLightsBar.classList.add("is-christmas");
        var lpHtml = "";
        for (var lb = 0; lb < 26; lb++) lpHtml += '<span class="xmas-bulb"></span>';
        holidayLightsBar.innerHTML = lpHtml;
      }
      if (holidayHeroBackdrop) {
        holidayHeroBackdrop.innerHTML =
          '<svg class="lunapark-wheel-svg" viewBox="0 0 120 120" fill="none">' +
          '<circle cx="60" cy="60" r="46" stroke="#ffb703" stroke-width="2.5"/>' +
          '<circle cx="60" cy="60" r="24" stroke="#00f5d4" stroke-width="1.5"/>' +
          '<path d="M60 14 L60 106 M14 60 L106 60 M27 27 L93 93 M93 27 L27 93" stroke="#fb5607" stroke-width="1.5"/>' +
          '<circle cx="60" cy="14" r="4" fill="#00f5d4"/><circle cx="106" cy="60" r="4" fill="#ffb703"/><circle cx="60" cy="106" r="4" fill="#fb5607"/><circle cx="14" cy="60" r="4" fill="#00f5d4"/></svg>';
      }
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🎡 SOLSTICE LUNA PARK"; }
      // 2 scenic 4-car glowing coaster trains (~11s crossing) + ascending fair balloons & distant fireworks
      pushActor({ type: "coaster", x: 100, y: 145, vx: fxW / (11 * 60), variant: 0, life: 99999 });
      pushActor({ type: "coaster", x: -fxW * 0.45, y: 270, vx: fxW / (13 * 60), variant: 2.2, life: 99999 });
      for (var fb = 0; fb < 8; fb++) {
        pushActor({
          type: "balloon_float", sprite: getEmojiSprite(fb % 2 === 0 ? "🎈" : "🎟️"),
          x: Math.random() * fxW, y: Math.random() * fxH,
          vy: -(0.38 + Math.random() * 0.28), size: 28, life: 99999,
        });
      }
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["🎟️", "⭐", "🍭", "🎡"], true, { vy: -0.58, size: 26, life: 7.8 }); }, 750));
      holidayIntervals.push(setInterval(function () {
        if (!document.hidden) launchFireworkRocket(fxW * (0.2 + Math.random() * 0.6), fxH * 0.2, "ring_star", false);
      }, 6500));
    } else if (resolved === "pirate_island") {
      if (holidayEdgeFx) {
        holidayEdgeFx.innerHTML =
          '<div class="summer-waves-wrap">' +
          '<svg class="summer-wave w1" viewBox="0 0 1200 42" preserveAspectRatio="none"><path d="M0 20 Q150 0 300 20 T600 20 T900 20 T1200 20 L1200 42 L0 42 Z" fill="#14b8a6"/></svg>' +
          '<svg class="summer-wave w2" viewBox="0 0 1200 42" preserveAspectRatio="none"><path d="M0 22 Q150 42 300 22 T600 22 T900 22 T1200 22 L1200 42 L0 42 Z" fill="#f59e0b"/></svg></div>';
      }
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🏴‍☠️ PIRATE ISLAND TREASURE"; }
      // 2 opposing galleons on placid 16s crossing + 4 gliding neon seagulls
      pushActor({ type: "pirate_ship", x: 110, dir: 1, vx: fxW / (16 * 60), timer: 0.5, life: 99999 });
      pushActor({ type: "pirate_ship", x: fxW - 110, dir: -1, vx: -(fxW / (17 * 60)), timer: 1.7, life: 99999 });
      for (var sg = 0; sg < 4; sg++) {
        var sdir = sg % 2 === 0 ? 1 : -1;
        pushActor({
          type: "seagull", x: Math.random() * fxW, y: 90 + sg * 55,
          vx: sdir * (fxW / (16 * 60)), size: 12 + (sg % 2) * 3, color: "#14b8a6", life: 99999,
        });
      }
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["🪙", "🧭", "⚓", "🗺️"], false, { size: 25, vy: 0.58, life: 7.5 }); }, 900));
    } else if (resolved === "summer") {
      if (holidayHeroBackdrop) {
        holidayHeroBackdrop.innerHTML =
          '<svg class="summer-sun-svg" viewBox="0 0 220 140" fill="none">' +
          '<defs><linearGradient id="ssg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd166"/><stop offset="55%" stop-color="#ff7b54"/><stop offset="100%" stop-color="#ff3e7f"/></linearGradient></defs>' +
          '<circle cx="110" cy="96" r="68" fill="url(#ssg)"/>' +
          '<rect x="36" y="76" width="148" height="4" fill="#120b15"/><rect x="36" y="88" width="148" height="6" fill="#120b15"/><rect x="36" y="102" width="148" height="8" fill="#120b15"/></svg>' +
          '<svg class="summer-palm left" viewBox="0 0 90 100" fill="none"><path d="M18 100 Q26 62 42 30" stroke="#00e5ff" stroke-width="5" stroke-linecap="round"/><path d="M42 30 Q18 14 4 28 M42 30 Q26 6 18 4 M42 30 Q64 8 82 22 M42 30 Q66 28 84 44" stroke="#ff7b54" stroke-width="4" stroke-linecap="round"/></svg>' +
          '<svg class="summer-palm right" viewBox="0 0 90 100" fill="none"><path d="M18 100 Q26 62 42 30" stroke="#00e5ff" stroke-width="5" stroke-linecap="round"/><path d="M42 30 Q18 14 4 28 M42 30 Q26 6 18 4 M42 30 Q64 8 82 22 M42 30 Q66 28 84 44" stroke="#ff7b54" stroke-width="4" stroke-linecap="round"/></svg>';
      }
      if (holidayEdgeFx) {
        holidayEdgeFx.innerHTML =
          '<div class="summer-waves-wrap">' +
          '<svg class="summer-wave w1" viewBox="0 0 1200 42" preserveAspectRatio="none"><path d="M0 20 Q150 0 300 20 T600 20 T900 20 T1200 20 L1200 42 L0 42 Z" fill="#00e5ff"/></svg>' +
          '<svg class="summer-wave w2" viewBox="0 0 1200 42" preserveAspectRatio="none"><path d="M0 22 Q150 42 300 22 T600 22 T900 22 T1200 22 L1200 42 L0 42 Z" fill="#ff7b54"/></svg></div>';
      }
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "☀️ FERRAGOSTO SUMMER VIBES"; }
      for (var smg = 0; smg < 4; smg++) {
        pushActor({
          type: "seagull", x: Math.random() * fxW, y: 85 + smg * 52,
          vx: (smg % 2 === 0 ? 1 : -1) * (fxW / (17 * 60)), size: 12, color: "#ffd166", life: 99999,
        });
      }
      dropSummerBeachBalls(false, 12);
      holidayIntervals.push(setInterval(function () { dropSummerBeachBalls(false, 3); }, 2200));
    } else if (resolved === "back_to_school") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🎒 BACK TO SCHOOL PARTY"; }
      // 16 smooth gliding 3-model paper airplanes (~11.5-15s crossing) + chalk formulas
      var pCols = ["#eaff00", "#38bdf8", "#fb7185", "#ffffff"];
      for (var pp = 0; pp < 16; pp++) {
        var plDir = pp % 2 === 0 ? 1 : -1;
        pushActor({
          type: "paper_plane", variant: pp % 3,
          x: Math.random() * fxW, y: 90 + Math.random() * (fxH * 0.56),
          vx: plDir * (fxW / ((11.5 + Math.random() * 3.5) * 60)),
          vy: (Math.random() - 0.5) * 0.1,
          speed: 0.75 + Math.random() * 0.5,
          size: 13 + (pp % 3) * 3, dir: plDir,
          color: pCols[pp % pCols.length], color2: "#38bdf8",
          life: 99999,
        });
      }
      spawnChalkElements(22, true);
      holidayIntervals.push(setInterval(function () { spawnChalkElements(3, false); }, 1200));
    } else if (resolved === "cosmic_space") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🚀 COSMIC SPACE WEEK"; }
      // 200+ hypnotic 3-depth twinkling parallax stars
      var starCols = ["#ffffff", "#22d3ee", "#a78bfa", "#38bdf8"];
      for (var st = 0; st < 200; st++) {
        var dp = st % 3;
        pushFx({
          kind: "star_bg",
          x: Math.random() * fxW, y: Math.random() * fxH,
          vx: -(0.06 + dp * 0.14), vy: 0, drag: 1,
          size: 1.0 + dp * 0.9,
          color: starCols[st % starCols.length],
          swaySpeed: 0.025 + Math.random() * 0.02,
          life: 99999, maxLife: 99999, holiday: true,
        });
      }
      // 3 slow drifting ringed planets + 2 patrolling UFOs with calm tractor beams
      pushActor({ type: "planet", x: fxW * 0.2, y: 150, vx: 0.14, size: 32, color: "#8b5cf6", color2: "#22d3ee", life: 99999 });
      pushActor({ type: "planet", x: fxW * 0.78, y: 240, vx: -0.11, size: 24, color: "#22d3ee", color2: "#f472b6", life: 99999 });
      pushActor({ type: "planet", x: fxW * 0.5, y: fxH * 0.7, vx: 0.09, size: 20, color: "#f59e0b", color2: "#fde68a", life: 99999 });
      pushActor({ type: "ufo", x: 140, y: 115, vx: fxW / (15 * 60), life: 99999 });
      pushActor({ type: "ufo", x: fxW - 140, y: 225, vx: -(fxW / (17 * 60)), life: 99999 });
      holidayIntervals.push(setInterval(function () {
        if (!document.hidden) {
          pushActor({
            type: "shooting_star",
            x: Math.random() * fxW * 0.4, y: 60 + Math.random() * (fxH * 0.3),
            vx: 4.5, vy: 1.5, color: "#22d3ee", life: 3.8,
          });
        }
      }, 4800));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchOrbitalRocket(false); }, 10500));
    } else if (resolved === "halloween") {
      if (holidayLightsBar) {
        holidayLightsBar.classList.add("is-halloween");
        holidayLightsBar.innerHTML =
          '<div class="haunted-eyes pair-left"><span class="haunted-eye"><span class="haunted-pupil"></span></span><span class="haunted-eye"><span class="haunted-pupil"></span></span></div>' +
          '<div class="haunted-eyes pair-right"><span class="haunted-eye"><span class="haunted-pupil"></span></span><span class="haunted-eye"><span class="haunted-pupil"></span></span></div>';
      }
      if (holidayEdgeFx) {
        var webSvg = '<svg viewBox="0 0 110 110" fill="none"><path d="M110 0 L0 110 M110 0 L40 110 M110 0 L78 110 M110 0 L0 74 M110 0 L0 36" stroke="#a855f7" stroke-width="1.3"/><path d="M90 0 Q84 22 110 24 M64 0 Q54 44 110 50 M34 0 Q20 72 110 82" stroke="#ff6b00" stroke-width="1.2"/></svg>';
        holidayEdgeFx.innerHTML =
          '<div id="halloweenFlash" class="lightning-flash"></div>' +
          '<div class="halloween-mist-strip"></div>' +
          '<div class="corner-web tl">' + webSvg + '</div><div class="corner-web tr">' + webSvg + '</div>' +
          '<div class="corner-web bl">' + webSvg + '</div><div class="corner-web br">' + webSvg + '</div>' +
          '<div class="hanging-spider s1"><span class="spider-thread"></span><span class="spider-body">🕷️</span></div>' +
          '<div class="hanging-spider s2"><span class="spider-thread"></span><span class="spider-body">🕷️</span></div>';
      }
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🎃 HALLOWEEN SPOOKY TAKEOVER"; }
      // 10 slow gliding Gothic bats (~14s crossing) + drifting ghosts, pumpkins & autumn leaves
      for (var hb = 0; hb < 10; hb++) {
        var hdir = hb % 2 === 0 ? 1 : -1;
        pushActor({
          type: "halloween_bat",
          x: Math.random() * fxW, y: 90 + Math.random() * (fxH * 0.55),
          vx: hdir * (fxW / ((13 + Math.random() * 4) * 60)),
          size: 15 + (hb % 3) * 4, color: "#1e1033", color2: hb % 2 === 0 ? "#a855f7" : "#ff6b00",
          life: 99999,
        });
      }
      spawnHalloweenDrift(42, true);
      holidayMoveHandler = function (e) {
        document.querySelectorAll(".haunted-pupil").forEach(function (pupil) {
          var r = pupil.parentElement.getBoundingClientRect();
          var ang = Math.atan2(e.clientY - (r.top + r.height * 0.5), e.clientX - (r.left + r.width * 0.5));
          pupil.style.transform = "translate3d(" + (Math.cos(ang) * 4.5).toFixed(1) + "px," + (Math.sin(ang) * 3).toFixed(1) + "px,0)";
        });
      };
      document.addEventListener("pointermove", holidayMoveHandler, { passive: true });
      holidayIntervals.push(setInterval(function () { spawnHalloweenDrift(3, false); }, 750));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) triggerHalloweenStorm(false); }, 10000));
    } else if (resolved === "black_friday") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🖤 BLACK FRIDAY CYBER WEEK"; }
      // 40 slow, hypnotic, legible Gold & Crimson Matrix columns (6-10s top to bottom!)
      for (var mc = 0; mc < 40; mc++) {
        var fallSec = 6.5 + Math.random() * 3.8;
        pushActor({
          type: "matrix_col",
          x: (fxW / 40) * mc + Math.random() * 14,
          y: Math.random() * fxH,
          vy: (fxH + 120) / (fallSec * 60),
          size: 46 + Math.random() * 68,
          color: mc % 4 === 0 ? "#ff0055" : (mc % 5 === 0 ? "#00f0ff" : "#ffd60a"),
          life: 99999,
        });
      }
      triggerCyberOverclock(false);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) triggerCyberOverclock(false); }, 8200));
    } else if (resolved === "christmas") {
      if (holidayLightsBar) {
        holidayLightsBar.classList.add("is-christmas");
        var bulbsHtml = "";
        for (var b = 0; b < 26; b++) bulbsHtml += '<span class="xmas-bulb"></span>';
        holidayLightsBar.innerHTML = bulbsHtml;
        holidayLightsBar.querySelectorAll(".xmas-bulb").forEach(function (bulb) {
          bulb.addEventListener("pointerenter", function () {
            bulb.classList.remove("sway");
            void bulb.offsetWidth;
            bulb.classList.add("sway");
            SFX.letterTick();
          });
        });
      }
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🎄 WINTER WONDERLAND"; }
      // Dense 200+ cozy slow snowflakes (7-13s gentle drift) + 13.5s majestic Santa sleigh every 14s
      spawnSnowflake(180, true);
      launchSantaConvoy(false);
      holidayIntervals.push(setInterval(function () { spawnSnowflake(5, false); }, 260));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchSantaConvoy(false); }, 14000));
      holidayIntervals.push(setInterval(function () {
        if (document.hidden) return;
        spawnAmbientSprite(["🍬", "🍪", "🔔", "⭐"], false, { size: 25, vy: 0.52, sway: 0.4, life: 8.5 });
      }, 1500));
    }
  }

  // Always start in Auto (Live Calendar) on every page load
  if (holidayThemeSelect) {
    holidayThemeSelect.value = "auto";
    holidayThemeSelect.addEventListener("change", function () {
      var val = holidayThemeSelect.value || "auto";
      SFX.coin(true);
      applyHolidayTheme(val);
    });
  }
  window.__FAPESOFT_VFX__ = {
    applyHolidayTheme: applyHolidayTheme,
    triggerHolidayShow: triggerHolidayShow,
    stepFrame: tickFx,
    getActiveHoliday: function () { return activeHoliday; },
    getPool: function () { return fxPool; },
    getActors: function () { return ACTOR_POOL; },
  };
  applyHolidayTheme("auto");
})();
