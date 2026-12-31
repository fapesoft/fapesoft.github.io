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
  };

  // =========================================================================
  // 3. MAXIMUM OVERDRIVE Vector Engine (DPR=1, Max 1600px, POOL=650 + ACTOR_POOL=35)
  //    - Dual-Stroke Vector Neon: 2 batched ctx.stroke() per color (4.2px halo + 1.6px core)
  //    - Zero bitmap overdraw, zero canvas blur, zero fillText inside 60fps loop!
  // =========================================================================
  var fxCanvas = document.getElementById("fxCanvas");
  var fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
  var POOL_SIZE = 650;
  var fxPool = [];
  for (var pi = 0; pi < POOL_SIZE; pi++) {
    fxPool.push({ active: false });
  }
  var poolCursor = 0;

  var ACTOR_POOL_SIZE = 35;
  var ACTOR_POOL = [];
  for (var ai = 0; ai < ACTOR_POOL_SIZE; ai++) {
    ACTOR_POOL.push({ active: false });
  }
  var actorCursor = 0;

  var activeParticleCount = 0;
  var activeActorCount = 0;
  var fxRafId = null;
  var fxScale = 1;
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

  ["🍌", "💨", "👑", "💀", "⚡", "🔥", "🎮", "🏆", "🪙", "✨", "❄️", "🦇", "👻", "🎃", "🎈", "🎭", "💘", "🍀", "🐴", "🥚", "🐥", "🏐", "🍉", "⭐", "🕶️", "🌸", "🎟️", "🧰", "🗺️", "🏴‍☠️", "⛵", "🛸", "🪐", "🍬", "🎁", "🎢", "🐇", "👼", "🚀"].forEach(getEmojiSprite);

  function pushFx(cfg) {
    var slot = null;
    for (var tries = 0; tries < 24; tries++) {
      var idx = (poolCursor + tries) % POOL_SIZE;
      if (!fxPool[idx].active) {
        slot = fxPool[idx];
        poolCursor = (idx + 1) % POOL_SIZE;
        activeParticleCount += 1;
        break;
      }
    }
    if (!slot) {
      slot = fxPool[poolCursor];
      poolCursor = (poolCursor + 1) % POOL_SIZE;
    }
    slot.active = true;
    slot.kind = cfg.kind || "dot";
    slot.x = cfg.x || 0;
    slot.y = cfg.y || 0;
    slot.px = cfg.x || 0;
    slot.py = cfg.y || 0;
    slot.vx = cfg.vx || 0;
    slot.vy = cfg.vy || 0;
    slot.g = cfg.g || 0;
    slot.drag = cfg.drag !== undefined ? cfg.drag : 0.99;
    slot.rot = cfg.rot || 0;
    slot.vrot = cfg.vrot || 0;
    slot.size = cfg.size || 10;
    slot.w = cfg.w || 8;
    slot.h = cfg.h || 5;
    slot.r = cfg.r || 12;
    slot.vr = cfg.vr || 10;
    slot.tx = cfg.tx || 0;
    slot.ty = cfg.ty || 0;
    slot.targetY = cfg.targetY || 140;
    slot.color = cfg.color || "#ffd700";
    slot.sprite = cfg.sprite || null;
    slot.img = cfg.img || null;
    slot.life = cfg.life || 60;
    slot.maxLife = cfg.maxLife || cfg.life || 60;
    slot.bounce = Boolean(cfg.bounce);
    slot.slapCd = 0;
    slot.strobe = Boolean(cfg.strobe);
    slot.splitAt = cfg.splitAt || 0;
    slot.hatchAt = cfg.hatchAt || 0;
    slot.variant = cfg.variant || "willow";
    slot.phase = cfg.phase || Math.random() * 6.28;
    slot.fleeCursor = Boolean(cfg.fleeCursor);
    slot.swirlCursor = Boolean(cfg.swirlCursor);
    slot.popOnHover = Boolean(cfg.popOnHover);
    slot.holidayTag = Boolean(cfg.holidayTag);
    slot.lineWidth = cfg.lineWidth || 2.4;
    slot.warp = Boolean(cfg.warp);
    return slot;
  }

  function pushActor(cfg) {
    var slot = null;
    for (var tries = 0; tries < ACTOR_POOL_SIZE; tries++) {
      var idx = (actorCursor + tries) % ACTOR_POOL_SIZE;
      if (!ACTOR_POOL[idx].active) {
        slot = ACTOR_POOL[idx];
        actorCursor = (idx + 1) % ACTOR_POOL_SIZE;
        activeActorCount += 1;
        break;
      }
    }
    if (!slot) {
      slot = ACTOR_POOL[actorCursor];
      actorCursor = (actorCursor + 1) % ACTOR_POOL_SIZE;
    }
    slot.active = true;
    slot.type = cfg.type || "plane";
    slot.x = cfg.x || 0;
    slot.y = cfg.y || 0;
    slot.px = cfg.x || 0;
    slot.py = cfg.y || 0;
    slot.vx = cfg.vx || 0;
    slot.vy = cfg.vy || 0;
    slot.size = cfg.size || 42;
    slot.color = cfg.color || "#ffd700";
    slot.sprite = cfg.sprite || null;
    slot.phase = cfg.phase || Math.random() * 6.28;
    slot.timer = cfg.timer || 0;
    slot.life = cfg.life || 300;
    slot.dir = cfg.dir || 1;
    slot.looping = Boolean(cfg.looping);
    slot.holidayTag = true;
    return slot;
  }

  function clearHolidayParticles() {
    for (var i = 0; i < POOL_SIZE; i++) {
      if (fxPool[i].active && fxPool[i].holidayTag) {
        fxPool[i].active = false;
      }
    }
    for (var j = 0; j < ACTOR_POOL_SIZE; j++) {
      if (ACTOR_POOL[j].active) {
        ACTOR_POOL[j].active = false;
      }
    }
    activeParticleCount = 0;
    activeActorCount = 0;
  }

  function resizeFxCanvas() {
    if (!fxCanvas || !fxCtx) return;
    var vw = Math.max(1, window.innerWidth);
    var vh = Math.max(1, window.innerHeight);
    fxScale = Math.min(1, 1600 / vw);
    fxW = Math.max(1, Math.floor(vw * fxScale));
    fxH = Math.max(1, Math.floor(vh * fxScale));
    fxCanvas.width = fxW;
    fxCanvas.height = fxH;
    fxCtx.setTransform(1, 0, 0, 1, 0, 0);
  }
  resizeFxCanvas();
  window.addEventListener("resize", resizeFxCanvas, { passive: true });

  document.addEventListener(
    "pointermove",
    function (e) {
      var cx = e.clientX * fxScale;
      var cy = e.clientY * fxScale;
      mouseVX = (cx - prevMouseX) * 0.45;
      mouseVY = (cy - prevMouseY) * 0.45;
      prevMouseX = mouseX;
      prevMouseY = mouseY;
      mouseX = cx;
      mouseY = cy;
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
      if (activeParticleCount > 0 || activeActorCount > 0) fxRafId = window.requestAnimationFrame(tickFx);
      return;
    }

    fxCtx.clearRect(0, 0, fxW, fxH);
    var alive = 0;
    var actorsAlive = 0;
    var streakBuckets = {};
    var streakColors = [];
    var dotBuckets = {};
    var dotColors = [];

    function addStreak(col, x1, y1, x2, y2) {
      if (!streakBuckets[col]) {
        streakBuckets[col] = [];
        streakColors.push(col);
      }
      streakBuckets[col].push(x1, y1, x2, y2);
    }

    function addDot(col, x, y, r) {
      if (!dotBuckets[col]) {
        dotBuckets[col] = [];
        dotColors.push(col);
      }
      dotBuckets[col].push(x, y, r);
    }

    // 1) Update & render 650-slot Particle Pool
    for (var i = 0; i < POOL_SIZE; i++) {
      var p = fxPool[i];
      if (!p.active) continue;

      p.life -= 1;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      alive += 1;

      if (p.kind === "ring") {
        p.r += p.vr;
        var ra = p.life / p.maxLife;
        fxCtx.globalAlpha = ra * 0.88;
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 3.2;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.globalAlpha = 1;
        continue;
      }

      if (p.kind === "rocket") {
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.145;
        addStreak(p.color || "#ffd700", p.x, p.y, p.x - p.vx * 4.5, p.y - p.vy * 4.5);
        if (Math.random() < 0.55) {
          addDot("#ffffff", p.x + (Math.random() - 0.5) * 6, p.y + 6, 2);
        }
        if (p.y <= p.targetY || p.vy >= -0.5) {
          p.active = false;
          alive -= 1;
          spawnVectorFirework(p.x, p.y, p.variant, false);
        }
        continue;
      }

      if (p.kind === "beam") {
        addStreak(p.color, p.x, p.y, p.tx, p.ty);
        continue;
      }

      p.px = p.x;
      p.py = p.y;

      // Cosmic Warp-Speed Starfield acceleration from center!
      if (p.warp) {
        p.vx *= 1.035;
        p.vy *= 1.035;
        p.x += p.vx;
        p.y += p.vy;
        addStreak(p.color, p.x, p.y, p.px - p.vx * 1.4, p.py - p.vy * 1.4);
        if (p.x < -20 || p.x > fxW + 20 || p.y < -20 || p.y > fxH + 20) {
          p.active = false;
          alive -= 1;
        }
        continue;
      }

      p.vy += p.g;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;

      // Crossette secondary micro-flower explosion (4 petals per bolt!)
      if (p.splitAt > 0 && p.life === p.splitAt) {
        p.splitAt = 0;
        var scols = ["#ffd700", "#00f0ff", "#ff2a85", "#c8ff00", "#ffffff"];
        var sc = scols[i % scols.length];
        for (var c = 0; c < 4; c++) {
          var ca = (Math.PI * 2 * c) / 4 + 0.4;
          pushFx({
            kind: "streak",
            color: sc,
            x: p.x,
            y: p.y,
            vx: Math.cos(ca) * 5.6,
            vy: Math.sin(ca) * 5.6,
            g: 0.11,
            drag: 0.94,
            life: 24,
            strobe: true,
            holidayTag: true,
          });
        }
      }

      // Easter mid-air hatching egg -> pastel star burst + pixel chick!
      if (p.hatchAt > 0 && p.life === p.hatchAt) {
        p.hatchAt = 0;
        p.active = false;
        alive -= 1;
        var pcols = ["#b8ff6b", "#ff7ac6", "#72efdd", "#ffe066"];
        for (var e = 0; e < 8; e++) {
          var ea = (Math.PI * 2 * e) / 8;
          pushFx({
            kind: "streak",
            color: pcols[e % 4],
            x: p.x,
            y: p.y,
            vx: Math.cos(ea) * 5.5,
            vy: Math.sin(ea) * 5.5,
            g: 0.12,
            drag: 0.95,
            life: 28,
            holidayTag: true,
          });
        }
        pushFx({
          kind: "sprite",
          sprite: getEmojiSprite("🐥"),
          x: p.x,
          y: p.y,
          vx: (Math.random() - 0.5) * 4,
          vy: -4,
          g: 0.18,
          size: 32,
          life: 65,
          holidayTag: true,
        });
        continue;
      }

      if (p.kind === "streak") {
        if (!p.strobe || p.life % 4 >= 1) {
          addStreak(p.color, p.x, p.y, p.px - p.vx * 3.1, p.py - p.vy * 3.1);
        }
        continue;
      }

      if (p.kind === "dot") {
        addDot(p.color, p.x, p.y, p.size);
        continue;
      }

      if (p.swirlCursor) {
        var sdx = p.x - mouseX;
        var sdy = p.y - mouseY;
        var sd2 = sdx * sdx + sdy * sdy;
        if (sd2 < 32400 && sd2 > 1) {
          var sd = Math.sqrt(sd2);
          p.vx += mouseVX * 0.12 + (sdy / sd) * 0.42;
          p.vy += mouseVY * 0.12 - (sdx / sd) * 0.42;
        }
      }

      if (p.fleeCursor) {
        var bdx = p.x - mouseX;
        var bdy = p.y - mouseY;
        var bd2 = bdx * bdx + bdy * bdy;
        if (bd2 < 19600 && bd2 > 1) {
          var bd = Math.sqrt(bd2);
          p.vx += (bdx / bd) * 2.5;
          p.vy += (bdy / bd) * 2.5;
        }
      }

      if (p.popOnHover) {
        var hdx = p.x - mouseX;
        var hdy = p.y - mouseY;
        if (hdx * hdx + hdy * hdy < 1600) {
          p.active = false;
          alive -= 1;
          SFX.boing();
          spawnConfettiBurst(p.x / fxScale, p.y / fxScale, 14);
          spawnShockwave(p.x / fxScale, p.y / fxScale, p.color || "#ff1e90", 1);
          continue;
        }
      }

      if (p.bounce) {
        if (p.x < p.size * 0.5) {
          p.x = p.size * 0.5;
          p.vx = Math.abs(p.vx) * 0.82;
        } else if (p.x > fxW - p.size * 0.5) {
          p.x = fxW - p.size * 0.5;
          p.vx = -Math.abs(p.vx) * 0.82;
        }
        if (p.y > fxH - p.size * 0.5) {
          p.y = fxH - p.size * 0.5;
          p.vy = -Math.abs(p.vy) * 0.76;
          p.vx *= 0.94;
        }
        var dx = p.x - mouseX;
        var dy = p.y - mouseY;
        var distSq = dx * dx + dy * dy;
        var hitR = p.size * 0.9 + 26;
        if (distSq < hitR * hitR && distSq > 1) {
          var dist = Math.sqrt(distSq);
          var push = 11 + Math.min(14, Math.abs(mouseVX) + Math.abs(mouseVY));
          p.vx += (dx / dist) * push + mouseVX * 0.45;
          p.vy += (dy / dist) * push - 5 + mouseVY * 0.45;
          p.vrot += (Math.random() - 0.5) * 0.35;
          if (!p.slapCd || p.life < p.slapCd) {
            if (activeHoliday === "summer") {
              HOLIDAY_SFX.beachBounce();
              for (var sp = 0; sp < 5; sp++) {
                pushFx({ kind: "dot", color: "#00e5ff", x: p.x, y: p.y, vx: (Math.random() - 0.5) * 8, vy: -3 - Math.random() * 5, g: 0.28, size: 3, life: 24, holidayTag: true });
              }
            } else {
              SFX.boing();
            }
            p.slapCd = p.life - 18;
          }
        }
      }

      var alpha = p.life < 22 ? p.life / 22 : 1;
      fxCtx.globalAlpha = alpha;

      if (p.kind === "streamer") {
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 3.2;
        fxCtx.beginPath();
        for (var s = 0; s < 6; s++) {
          var sx = p.x + Math.sin(p.phase + s * 0.85 + p.life * 0.2) * 11;
          var sy = p.y - s * 9;
          if (s === 0) fxCtx.moveTo(sx, sy);
          else fxCtx.lineTo(sx, sy);
        }
        fxCtx.stroke();
      } else if (p.kind === "hex") {
        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 1.8;
        var r = p.size;
        fxCtx.beginPath();
        for (var h = 0; h < 6; h++) {
          var ha = (Math.PI * h) / 3;
          fxCtx.moveTo(0, 0);
          fxCtx.lineTo(Math.cos(ha) * r, Math.sin(ha) * r);
        }
        fxCtx.stroke();
        fxCtx.restore();
      } else if (p.kind === "rect") {
        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h * Math.abs(Math.cos(p.rot * 2)) + 1.5);
        fxCtx.restore();
      } else if (p.kind === "sprite" && p.sprite) {
        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        var sh = p.size * 0.5;
        fxCtx.drawImage(p.sprite, -sh, -sh, p.size, p.size);
        fxCtx.restore();
      } else if (p.kind === "icon" && p.img && p.img.complete && p.img.naturalWidth > 0) {
        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        var ih = p.size * 0.5;
        fxCtx.drawImage(p.img, -ih, -ih, p.size, p.size);
        fxCtx.restore();
      }
      fxCtx.globalAlpha = 1;
    }

    // 2) Update & render 35-slot ACTOR_POOL (Foreground Planes, Cupids, Coasters, Galleons, UFOs, Bunnies, Matrix Columns!)
    for (var j = 0; j < ACTOR_POOL_SIZE; j++) {
      var a = ACTOR_POOL[j];
      if (!a.active) continue;
      a.life -= 1;
      if (a.life <= 0) {
        a.active = false;
        continue;
      }
      actorsAlive += 1;
      a.px = a.x;
      a.py = a.y;
      a.timer += 1;

      if (a.type === "plane") {
        // Looping vector paper airplane with colored dashed chalk trail!
        a.phase += 0.06;
        var loopX = a.looping ? Math.cos(a.phase * 1.4) * 2.6 : 0;
        var loopY = Math.sin(a.phase) * (a.looping ? 4.2 : 2.1);
        a.x += a.vx + loopX;
        a.y += a.vy + loopY;
        var pang = Math.atan2(a.y - a.py, a.x - a.px);
        fxCtx.save();
        fxCtx.strokeStyle = a.color;
        fxCtx.setLineDash([5, 5]);
        fxCtx.lineWidth = 2;
        fxCtx.beginPath();
        fxCtx.moveTo(a.x, a.y);
        fxCtx.lineTo(a.x - Math.cos(pang) * 48, a.y - Math.sin(pang) * 48);
        fxCtx.stroke();
        fxCtx.setLineDash([]);
        fxCtx.translate(a.x, a.y);
        fxCtx.rotate(pang);
        fxCtx.fillStyle = a.color;
        var ps = a.size * 0.5;
        fxCtx.beginPath();
        fxCtx.moveTo(ps, 0);
        fxCtx.lineTo(-ps * 0.75, -ps * 0.5);
        fxCtx.lineTo(-ps * 0.4, 0);
        fxCtx.lineTo(-ps * 0.75, ps * 0.5);
        fxCtx.closePath();
        fxCtx.fill();
        fxCtx.restore();
        if (a.x > fxW + 80 || a.x < -80) a.active = false;
      } else if (a.type === "cupid") {
        a.phase += 0.05;
        a.x += a.vx;
        a.y += Math.sin(a.phase) * 1.8;
        var cs = getEmojiSprite("👼");
        fxCtx.drawImage(cs, a.x - 22, a.y - 22, 44, 44);
        if (a.timer % 36 === 0) {
          // Shoot neon pink laser arrow exploding a multi-ring vector heart!
          var tx = Math.max(80, Math.min(fxW - 80, a.x + a.dir * (140 + Math.random() * 140)));
          var ty = Math.max(80, Math.min(fxH - 120, a.y + (Math.random() - 0.5) * 140));
          addStreak("#ff2a85", a.x, a.y, tx, ty);
          spawnHeartBurst(tx, ty);
        }
        if (a.x > fxW + 70 || a.x < -70) a.active = false;
      } else if (a.type === "coaster") {
        // 4-Car glowing rollercoaster train racing on sinusoidal neon track!
        a.x += a.vx;
        var trackY = function (xx) {
          return fxH * 0.24 + Math.sin(xx * 0.011 + a.phase) * 58;
        };
        // Draw short neon rail ahead/behind train
        for (var seg = -90; seg < 110; seg += 18) {
          addStreak("#00f5d4", a.x + seg, trackY(a.x + seg) + 14, a.x + seg + 18, trackY(a.x + seg + 18) + 14);
        }
        for (var car = 0; car < 4; car++) {
          var cx = a.x - car * 32 * a.dir;
          var cy = trackY(cx);
          fxCtx.fillStyle = car % 2 === 0 ? "#ffb703" : "#fb5607";
          fxCtx.fillRect(cx - 12, cy - 8, 24, 15);
          fxCtx.fillStyle = "#ffffff";
          fxCtx.fillRect(cx - 6, cy - 5, 12, 4);
        }
        if (a.timer % 6 === 0) {
          pushFx({ kind: "sprite", sprite: getEmojiSprite(a.timer % 12 === 0 ? "🎟️" : "⭐"), x: a.x - 95 * a.dir, y: trackY(a.x), vx: -2 * a.dir, vy: 1.5, g: 0.05, size: 28, life: 65, holidayTag: true });
        }
        if ((a.dir > 0 && a.x > fxW + 180) || (a.dir < 0 && a.x < -180)) a.active = false;
      } else if (a.type === "galleon") {
        // Giant neon pirate galleon sailing on bottom waves firing parabolic broadsides!
        a.x += a.vx;
        if (a.x > fxW + 90) a.x = -80;
        if (a.x < -90) a.x = fxW + 80;
        var gy = fxH - 42 + Math.sin(a.timer * 0.09 + a.phase) * 5;
        var shipSpr = getEmojiSprite("⛵");
        var flagSpr = getEmojiSprite("🏴‍☠️");
        fxCtx.drawImage(shipSpr, a.x - 30, gy - 30, 60, 60);
        fxCtx.drawImage(flagSpr, a.x - 10, gy - 46, 26, 26);
        if (a.timer % 55 === 0) {
          var targetX = Math.max(90, Math.min(fxW - 90, a.x + a.dir * (220 + Math.random() * 200)));
          var targetY = fxH * (0.22 + Math.random() * 0.34);
          addStreak("#f59e0b", a.x, gy - 18, targetX, targetY);
          spawnPirateBurst(targetX, targetY);
        }
      } else if (a.type === "ufo") {
        // Patrolling neon UFO saucer with sweeping tractor beam cone!
        a.phase += 0.04;
        a.x += a.vx;
        if (a.x > fxW + 80) a.x = -70;
        if (a.x < -80) a.x = fxW + 70;
        var uy = a.y + Math.sin(a.phase) * 18;
        if (Math.sin(a.timer * 0.04 + a.phase) > -0.1) {
          fxCtx.fillStyle = a.color === "#22d3ee" ? "rgba(34,211,238,0.16)" : "rgba(57,255,20,0.16)";
          fxCtx.beginPath();
          fxCtx.moveTo(a.x - 12, uy + 14);
          fxCtx.lineTo(a.x + 12, uy + 14);
          fxCtx.lineTo(a.x + 68, uy + 165);
          fxCtx.lineTo(a.x - 68, uy + 165);
          fxCtx.closePath();
          fxCtx.fill();
        }
        fxCtx.drawImage(getEmojiSprite("🛸"), a.x - 28, uy - 28, 56, 56);
      } else if (a.type === "bunny") {
        // Hopping Easter bunny tossing neon painted eggs that hatch mid-air!
        a.x += a.vx;
        if (a.x > fxW + 70) a.x = -60;
        if (a.x < -70) a.x = fxW + 60;
        var by = fxH - 36 - Math.abs(Math.sin(a.timer * 0.14 + a.phase)) * 38;
        fxCtx.drawImage(getEmojiSprite("🐇"), a.x - 26, by - 26, 52, 52);
        if (a.timer % 48 === 0) {
          pushFx({
            kind: "sprite",
            sprite: getEmojiSprite("🥚"),
            x: a.x,
            y: by - 14,
            vx: (Math.random() - 0.5) * 7,
            vy: -(11 + Math.random() * 4),
            g: 0.34,
            drag: 0.99,
            size: 36,
            life: 70,
            hatchAt: 28,
            holidayTag: true,
          });
        }
      } else if (a.type === "matrix_col") {
        // High-density Gold & Crimson Matrix rain column!
        a.y += a.vy;
        if (a.y > fxH + 90) {
          a.y = -40 - Math.random() * 120;
          a.x = Math.random() * fxW;
        }
        addStreak(a.color, a.x, a.y, a.x, a.y - a.size);
        addDot("#ffffff", a.x, a.y, 2.2);
      }
    }

    // 3) Flush batched dots (1 fill per color!)
    if (dotColors.length > 0) {
      for (var di = 0; di < dotColors.length; di++) {
        var dcol = dotColors[di];
        var darr = dotBuckets[dcol];
        fxCtx.fillStyle = dcol;
        fxCtx.beginPath();
        for (var k = 0; k < darr.length; k += 3) {
          fxCtx.moveTo(darr[k] + darr[k + 2], darr[k + 1]);
          fxCtx.arc(darr[k], darr[k + 1], darr[k + 2], 0, Math.PI * 2);
        }
        fxCtx.fill();
      }
    }

    // 4) Flush Dual-Stroke Vector Neon streaks (Pass 1: 4.2px alpha 0.45 + Pass 2: 1.6px alpha 0.95)
    if (streakColors.length > 0) {
      fxCtx.lineCap = "round";
      for (var ci = 0; ci < streakColors.length; ci++) {
        var ckey = streakColors[ci];
        var segs = streakBuckets[ckey];
        fxCtx.strokeStyle = ckey;
        fxCtx.beginPath();
        for (var si = 0; si < segs.length; si += 4) {
          fxCtx.moveTo(segs[si], segs[si + 1]);
          fxCtx.lineTo(segs[si + 2], segs[si + 3]);
        }
        fxCtx.lineWidth = 4.2;
        fxCtx.globalAlpha = 0.45;
        fxCtx.stroke();
        fxCtx.lineWidth = 1.6;
        fxCtx.globalAlpha = 0.95;
        fxCtx.stroke();
      }
      fxCtx.globalAlpha = 1;
    }

    activeParticleCount = alive;
    activeActorCount = actorsAlive;
    if (alive > 0 || actorsAlive > 0) {
      fxRafId = window.requestAnimationFrame(tickFx);
    } else {
      fxCtx.clearRect(0, 0, fxW, fxH);
    }
  }

  function spawnHeartBurst(cx, cy) {
    for (var s = 0; s < 22; s++) {
      var t = (Math.PI * 2 * s) / 22;
      var vx = 16 * Math.pow(Math.sin(t), 3) * 0.46;
      var vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.46;
      pushFx({ kind: "streak", color: s % 3 === 0 ? "#ffd700" : "#ff2a85", x: cx, y: cy, vx: vx, vy: vy, g: 0.06, drag: 0.955, life: 42, holidayTag: true });
    }
    pushFx({ kind: "ring", x: cx, y: cy, r: 10, vr: 10, color: "#ff4d8d", life: 18, maxLife: 18, holidayTag: true });
    startFxLoop();
  }

  function spawnPirateBurst(cx, cy) {
    var loot = ["🧰", "🪙", "💀", "🗺️"];
    pushFx({ kind: "ring", x: cx, y: cy, r: 10, vr: 11, color: "#f59e0b", life: 18, maxLife: 18, holidayTag: true });
    for (var k = 0; k < 8; k++) {
      var a = (Math.PI * 2 * k) / 8 + Math.random() * 0.3;
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite(loot[k % loot.length]),
        x: cx,
        y: cy,
        vx: Math.cos(a) * (5 + Math.random() * 5),
        vy: Math.sin(a) * (5 + Math.random() * 5) - 3,
        g: 0.34,
        drag: 0.985,
        size: 34,
        life: 115,
        bounce: true,
        holidayTag: true,
      });
    }
    startFxLoop();
  }

  function spawnPhysicsFountain(originX, originY) {
    if (prefersReducedMotion) return;
    var ox = originX * fxScale;
    var oy = originY * fxScale;
    var emojis = ["🍌", "💨", "👑", "💀", "⚡", "🔥", "🎮", "🍌"];
    for (var i = 0; i < 24; i++) {
      var angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.45;
      var speed = 9 + Math.random() * 13;
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite(emojis[i % emojis.length]),
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        g: 0.42,
        drag: 0.992,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 0.22,
        size: 34 + Math.floor(Math.random() * 12),
        life: 190,
        bounce: true,
      });
    }
    var iconCount = Math.min(10, APPS_DATA.length);
    for (var j = 0; j < iconCount; j++) {
      var app = APPS_DATA[Math.floor(Math.random() * APPS_DATA.length)];
      var ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.5;
      var spd = 10 + Math.random() * 12;
      pushFx({
        kind: "icon",
        img: getCachedIcon(app.icon),
        x: ox,
        y: oy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 4,
        g: 0.42,
        drag: 0.992,
        rot: (Math.random() - 0.5) * 0.6,
        vrot: (Math.random() - 0.5) * 0.16,
        size: 38,
        life: 200,
        bounce: true,
      });
    }
    startFxLoop();
  }

  function spawnConfettiBurst(cx, cy, count, customColors) {
    if (prefersReducedMotion) return;
    var x = cx * fxScale;
    var y = cy * fxScale;
    var colors = customColors || ["#c8ff00", "#ff2a85", "#00f0ff", "#7c3aed", "#ffb800", "#ffffff"];
    var n = Math.min(count || 42, 75);
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 4 + Math.random() * 13;
      pushFx({
        kind: "rect",
        color: colors[i % colors.length],
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 5,
        g: 0.28,
        drag: 0.985,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 0.34,
        w: 9 + Math.random() * 6,
        h: 5 + Math.random() * 5,
        life: 110 + Math.floor(Math.random() * 40),
      });
    }
    startFxLoop();
  }

  function spawnLaserSparks(x, y, count) {
    if (prefersReducedMotion) return;
    var sx = x * fxScale;
    var sy = y * fxScale;
    var cols = ["#c8ff00", "#ff2a85", "#00f0ff", "#ffd700"];
    var n = Math.min(count || 16, 28);
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 4 + Math.random() * 9;
      pushFx({ kind: "streak", color: cols[i % cols.length], x: sx, y: sy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, g: 0.14, drag: 0.93, life: 24 + Math.floor(Math.random() * 10) });
    }
    startFxLoop();
  }

  function spawnShockwave(x, y, color, count) {
    if (prefersReducedMotion) return;
    var sx = x * fxScale;
    var sy = y * fxScale;
    var rings = count || 2;
    for (var k = 0; k < rings; k++) {
      pushFx({ kind: "ring", x: sx, y: sy, r: 14 + k * 20, vr: 13 + k * 5, color: color || "#ffd700", life: 24 + k * 4, maxLife: 24 + k * 4, holidayTag: true });
    }
    startFxLoop();
  }

  function spawnDiscoLasers() {
    if (prefersReducedMotion) return;
    var colors = ["#c8ff00", "#ff2a85", "#00f0ff", "#ffb800", "#7c3aed"];
    for (var i = 0; i < 8; i++) {
      var fromLeft = i % 2 === 0;
      pushFx({ kind: "beam", x: fromLeft ? 0 : fxW, y: 0, tx: Math.random() * fxW, ty: fxH, color: colors[i % colors.length], life: 22, maxLife: 22 });
    }
    startFxLoop();
  }

  // MAXIMUM OVERDRIVE Dual-Stroke Vector Fireworks (65-88 sparks, 200-320px radius, double shockwave!)
  function spawnVectorFirework(cx, cy, forcedVariant, forceAudio) {
    if (prefersReducedMotion) return;
    var variants = ["willow", "chrysanthemum", "crossette", "star"];
    var v = forcedVariant || variants[Math.floor(Math.random() * variants.length)];
    var primary = v === "willow" ? "#ffd700" : v === "chrysanthemum" ? "#00f0ff" : v === "crossette" ? "#ff2a85" : "#ffd700";
    var secondary = v === "chrysanthemum" ? "#ff2a85" : "#00f0ff";

    // Double expanding vector shockwave rings!
    pushFx({ kind: "ring", x: cx, y: cy, r: 14, vr: 14, color: primary, life: 22, maxLife: 22, holidayTag: true });
    pushFx({ kind: "ring", x: cx, y: cy, r: 6, vr: 9, color: secondary, life: 26, maxLife: 26, holidayTag: true });
    HOLIDAY_SFX.fireworkBoom(Boolean(forceAudio));

    if (v === "willow") {
      // Giant Golden Willow (72 long drooping cascading streaks!)
      for (var i = 0; i < 72; i++) {
        var ang = (Math.PI * 2 * i) / 72 + (Math.random() - 0.5) * 0.14;
        var spd = 5.5 + Math.random() * 7.8;
        pushFx({
          kind: "streak",
          color: i % 5 === 0 ? "#ffffff" : (i % 3 === 0 ? "#ffe57f" : "#ffd700"),
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          g: 0.155,
          drag: 0.964,
          life: 54 + Math.floor(Math.random() * 20),
          strobe: i % 4 === 0,
          holidayTag: true,
        });
      }
    } else if (v === "chrysanthemum") {
      // Double Neon Chrysanthemum (48 outer + 28 inner dense concentric rings = 76 sparks!)
      var outerC = Math.random() > 0.5 ? "#ff2a85" : "#c8ff00";
      var innerC = outerC === "#ff2a85" ? "#00f0ff" : "#ffd700";
      for (var j = 0; j < 48; j++) {
        var oa = (Math.PI * 2 * j) / 48 + (Math.random() - 0.5) * 0.05;
        var ospd = 9.5 + Math.random() * 2.8;
        pushFx({ kind: "streak", color: outerC, x: cx, y: cy, vx: Math.cos(oa) * ospd, vy: Math.sin(oa) * ospd, g: 0.095, drag: 0.96, life: 48, holidayTag: true });
      }
      for (var k = 0; k < 28; k++) {
        var ia = (Math.PI * 2 * k) / 28;
        var ispd = 5.4 + Math.random() * 1.4;
        pushFx({ kind: "streak", color: innerC, x: cx, y: cy, vx: Math.cos(ia) * ispd, vy: Math.sin(ia) * ispd, g: 0.085, drag: 0.955, life: 40, holidayTag: true });
      }
    } else if (v === "crossette") {
      // Crackling Crossette: 16 bold bolts each splitting into 4 secondary micro-flowers (16 + 64 = 80 total!)
      var cCols = ["#ffd700", "#00f0ff", "#ff2a85", "#c8ff00"];
      for (var m = 0; m < 16; m++) {
        var ma = (Math.PI * 2 * m) / 16 + (Math.random() - 0.5) * 0.1;
        var mspd = 8.4 + Math.random() * 2.8;
        pushFx({ kind: "streak", color: cCols[m % cCols.length], x: cx, y: cy, vx: Math.cos(ma) * mspd, vy: Math.sin(ma) * mspd, g: 0.09, drag: 0.96, life: 42, splitAt: 20, holidayTag: true });
      }
    } else {
      // Giant Star + Outer Ring Burst (68 total sparks!)
      for (var s = 0; s < 40; s++) {
        var t = (Math.PI * 2 * s) / 40;
        var sr = s % 4 === 0 ? 11.4 : (s % 2 === 0 ? 7.6 : 5.2);
        pushFx({ kind: "streak", color: s % 2 === 0 ? "#ffd700" : "#00f0ff", x: cx, y: cy, vx: Math.cos(t - Math.PI * 0.5) * sr, vy: Math.sin(t - Math.PI * 0.5) * sr, g: 0.075, drag: 0.96, life: 52, strobe: s % 5 === 0, holidayTag: true });
      }
      for (var r = 0; r < 28; r++) {
        var ra = (Math.PI * 2 * r) / 28;
        pushFx({ kind: "streak", color: "#ff2a85", x: cx, y: cy, vx: Math.cos(ra) * 9.8, vy: Math.sin(ra) * 9.8, g: 0.09, drag: 0.958, life: 44, holidayTag: true });
      }
    }
    startFxLoop();
  }

  function launchFireworkRocket(targetX, targetY, variant, forceAudio) {
    if (prefersReducedMotion) return;
    var x = typeof targetX === "number" ? targetX : fxW * (0.08 + Math.random() * 0.84);
    var ty = typeof targetY === "number" ? targetY : fxH * (0.1 + Math.random() * 0.36);
    var cols = ["#ffd700", "#00f0ff", "#ff2a85", "#c8ff00"];
    HOLIDAY_SFX.fireworkWhistle(Boolean(forceAudio));
    pushFx({
      kind: "rocket",
      x: x + (Math.random() - 0.5) * 30,
      y: fxH + 10,
      vx: (Math.random() - 0.5) * 1.8,
      vy: -(12.5 + Math.random() * 3.8),
      targetY: ty,
      color: cols[Math.floor(Math.random() * cols.length)],
      variant: variant || "",
      life: 92,
      holidayTag: true,
    });
    startFxLoop();
  }

  function launchGrandFinaleVolley(forceAudio) {
    if (prefersReducedMotion) return;
    // Synchronized 7-rocket fan across the entire sky + gold/platinum confetti shower!
    var variants = ["willow", "chrysanthemum", "crossette", "star", "crossette", "chrysanthemum", "willow"];
    for (var i = 0; i < 7; i++) {
      (function (idx) {
        var tid = setTimeout(function () {
          if (activeHoliday !== "new_year") return;
          var rx = fxW * (0.09 + idx * 0.136);
          var ry = fxH * (0.12 + (idx % 3) * 0.08);
          launchFireworkRocket(rx, ry, variants[idx], forceAudio && idx < 2);
        }, idx * 135);
        holidayTimeouts.push(tid);
      })(i);
    }
    for (var c = 0; c < 42; c++) {
      pushFx({
        kind: "rect",
        color: c % 3 === 0 ? "#ffffff" : (c % 2 === 0 ? "#ffd700" : "#e2e8f0"),
        x: Math.random() * fxW,
        y: -15 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 2.6,
        vy: 2.2 + Math.random() * 3.0,
        g: 0.03,
        drag: 0.992,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 0.25,
        w: 9,
        h: 5,
        life: 160,
        holidayTag: true,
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
    var yr = new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear();
    var badges = {
      new_year:
        '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2L14.4 9.2L21.6 12L14.4 14.8L12 22L9.6 14.8L2.4 12L9.6 9.2L12 2Z" fill="#ffd700"/><circle cx="19" cy="5" r="2" fill="#00f0ff"/></svg><span>NYE ' + yr + "</span>",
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
  var holidayShowBtn = document.getElementById("holidayShowBtn");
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
    holidayRafs.forEach(function (id) { window.cancelAnimationFrame(id); });
    holidayRafs = [];
    if (holidayClickHandler) {
      document.removeEventListener("click", holidayClickHandler);
      holidayClickHandler = null;
    }
    if (holidayMoveHandler) {
      document.removeEventListener("pointermove", holidayMoveHandler);
      holidayMoveHandler = null;
    }
    clearHolidayParticles();
    document.body.classList.remove("frost-frozen", "bf-overclock");
    document.querySelectorAll(".ufo-levitate").forEach(function (el) { el.classList.remove("ufo-levitate"); });
    if (holidayStage) holidayStage.innerHTML = "";
    if (holidayEdgeFx) holidayEdgeFx.innerHTML = "";
    if (holidayHeroBackdrop) holidayHeroBackdrop.innerHTML = "";
    if (holidayLightsBar) {
      holidayLightsBar.className = "holiday-lights-bar";
      holidayLightsBar.innerHTML = "";
    }
    if (navHolidayBadge) {
      navHolidayBadge.className = "holiday-logo-badge";
      navHolidayBadge.innerHTML = "";
    }
    if (heroHolidayBadge) {
      heroHolidayBadge.className = "holiday-logo-badge hero-badge";
      heroHolidayBadge.innerHTML = "";
    }
    if (holidayBannerPill) {
      holidayBannerPill.className = "holiday-banner-pill";
      holidayBannerPill.textContent = "";
    }
    if (holidayShowBtn) {
      holidayShowBtn.className = "holiday-show-btn";
      holidayShowBtn.textContent = "";
      holidayShowBtn.onclick = null;
    }
    document.body.removeAttribute("data-holiday");
  }

  function setShowButton(label, handler) {
    if (!holidayShowBtn) return;
    holidayShowBtn.textContent = label;
    holidayShowBtn.classList.add("active");
    holidayShowBtn.onclick = function () { handler(true); };
  }

  function spawnAmbientSprite(glyphs, fromBottom, extraCfg) {
    if (prefersReducedMotion || document.hidden) return;
    var g = glyphs[Math.floor(Math.random() * glyphs.length)];
    var cfg = {
      kind: "sprite",
      sprite: getEmojiSprite(g),
      x: Math.random() * fxW,
      y: fromBottom ? fxH + 26 : -26,
      vx: (Math.random() - 0.5) * 2.0,
      vy: fromBottom ? -(1.5 + Math.random() * 1.8) : 1.4 + Math.random() * 1.9,
      g: 0,
      drag: 0.996,
      rot: (Math.random() - 0.5) * 0.6,
      vrot: (Math.random() - 0.5) * 0.05,
      size: 30 + Math.floor(Math.random() * 14),
      life: 210,
      holidayTag: true,
    };
    if (extraCfg) Object.keys(extraCfg).forEach(function (k) { cfg[k] = extraCfg[k]; });
    pushFx(cfg);
    startFxLoop();
  }

  function triggerFreezeRay(forceAudio, superShatter) {
    if (activeHoliday !== "winter_frost") return;
    if (document.body.classList.contains("frost-frozen") || superShatter) {
      document.body.classList.remove("frost-frozen");
      HOLIDAY_SFX.iceShatter(Boolean(forceAudio));
      var shards = superShatter ? 180 : 85;
      for (var i = 0; i < shards; i++) {
        pushFx({
          kind: i % 3 === 0 ? "hex" : "rect",
          color: i % 3 === 0 ? "#ffffff" : (i % 2 === 0 ? "#38bdf8" : "#bae6fd"),
          x: Math.random() * fxW,
          y: fxH * (0.12 + Math.random() * 0.65),
          vx: (Math.random() - 0.5) * 16,
          vy: -4 - Math.random() * 10,
          g: 0.34,
          drag: 0.982,
          rot: Math.random() * 6,
          vrot: (Math.random() - 0.5) * 0.35,
          size: 8 + Math.random() * 8,
          w: 10,
          h: 5,
          life: 95 + Math.floor(Math.random() * 35),
          holidayTag: true,
        });
      }
      startFxLoop();
    } else {
      document.body.classList.add("frost-frozen");
      HOLIDAY_SFX.jingleBells(Boolean(forceAudio));
      holidayTimeouts.push(setTimeout(function () {
        if (activeHoliday === "winter_frost" && document.body.classList.contains("frost-frozen")) {
          triggerFreezeRay(false, false);
        }
      }, 2800));
    }
  }

  function fireCarnivalCannons(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "carnival") return;
    HOLIDAY_SFX.partyHorn(Boolean(forceAudio));
    var colors = ["#ffe600", "#ff1e90", "#00f0ff", "#9d4edd", "#c8ff00", "#ffffff"];
    // 4 cannons: bottom-left, bottom-right, mid-left, mid-right!
    [
      { x: 16, y: fxH - 18, baseA: -Math.PI * 0.34 },
      { x: fxW - 16, y: fxH - 18, baseA: -Math.PI * 0.66 },
      { x: 16, y: fxH * 0.45, baseA: -Math.PI * 0.18 },
      { x: fxW - 16, y: fxH * 0.45, baseA: -Math.PI * 0.82 },
    ].forEach(function (can) {
      for (var i = 0; i < 24; i++) {
        var ang = can.baseA + (Math.random() - 0.5) * 0.6;
        var spd = 11 + Math.random() * 12;
        pushFx({
          kind: i % 4 === 0 ? "streamer" : "rect",
          color: colors[i % colors.length],
          x: can.x,
          y: can.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          g: 0.24,
          drag: 0.985,
          rot: Math.random() * 6,
          vrot: (Math.random() - 0.5) * 0.36,
          w: 11,
          h: 6,
          life: 145 + Math.floor(Math.random() * 45),
          holidayTag: true,
        });
      }
    });
    for (var b = 0; b < 7; b++) {
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite(b % 3 === 0 ? "🎭" : "🎈"),
        x: fxW * (0.08 + Math.random() * 0.84),
        y: fxH + 24 + b * 18,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -(2.4 + Math.random() * 1.8),
        size: 44,
        color: colors[b % colors.length],
        life: 300,
        popOnHover: true,
        holidayTag: true,
      });
    }
    startFxLoop();
  }

  function launchSarkyCupidWave(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "valentine") return;
    HOLIDAY_SFX.cupidTwang(Boolean(forceAudio));
    // Spawn 4 flying Cupids simultaneously across ACTOR_POOL!
    for (var c = 0; c < 4; c++) {
      var fromLeft = c % 2 === 0;
      pushActor({
        type: "cupid",
        x: fromLeft ? -40 - c * 40 : fxW + 40 + c * 40,
        y: fxH * (0.14 + c * 0.14),
        vx: fromLeft ? 4.2 + Math.random() * 1.8 : -(4.2 + Math.random() * 1.8),
        dir: fromLeft ? 1 : -1,
        life: 360,
      });
    }
    // Drop dense Sarky candy hearts!
    var labels = ["SEEN 3H AGO", "404 ROMANCE", "RED FLAG 🚩", "BLOCKED", "LEFT ON READ"];
    if (holidayStage) {
      for (var i = 0; i < 4; i++) {
        (function (idx) {
          var h = document.createElement("button");
          h.type = "button";
          h.className = "sarky-candy-heart";
          h.textContent = "💘 " + labels[(idx + Math.floor(Math.random() * 5)) % 5];
          var sx = Math.round(40 + Math.random() * Math.max(120, window.innerWidth - 200));
          var sy = -30 - idx * 35;
          h.style.left = sx + "px";
          h.style.top = sy + "px";
          holidayStage.appendChild(h);
          var y = sy;
          var popped = false;
          function popH(e) {
            if (popped) return;
            if (e) e.stopPropagation();
            popped = true;
            var r = h.getBoundingClientRect();
            h.remove();
            spawnHeartBurst((r.left + r.width * 0.5) * fxScale, (r.top + r.height * 0.5) * fxScale);
            if (e && e.type === "click") {
              showSpecificMascot("sarky", SARKY_VALENTINE_QUIPS[Math.floor(Math.random() * SARKY_VALENTINE_QUIPS.length)], "💘 SARKY VALENTINE");
            }
          }
          h.addEventListener("click", popH);
          h.addEventListener("pointerenter", popH);
          function stepH() {
            if (popped || activeHoliday !== "valentine") { h.remove(); return; }
            y += 2.1;
            h.style.transform = "translate3d(" + (Math.sin(y * 0.045 + idx) * 20).toFixed(1) + "px, " + (y - sy).toFixed(1) + "px, 0px)";
            if (y < window.innerHeight + 50) holidayRafs.push(window.requestAnimationFrame(stepH));
            else h.remove();
          }
          holidayRafs.push(window.requestAnimationFrame(stepH));
        })(i);
      }
    }
    startFxLoop();
  }

  function eruptGoldPots(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "st_patrick") return;
    HOLIDAY_SFX.goldClink(Boolean(forceAudio));
    var glyphs = ["🪙", "🪙", "🍀", "🍀", "🐴", "✨"];
    [32 * fxScale, fxW - 84 * fxScale].forEach(function (px, side) {
      for (var i = 0; i < 38; i++) {
        var ang = side === 0 ? -Math.PI * 0.36 + (Math.random() - 0.5) * 0.6 : -Math.PI * 0.64 + (Math.random() - 0.5) * 0.6;
        var spd = 11 + Math.random() * 13;
        pushFx({
          kind: "sprite",
          sprite: getEmojiSprite(glyphs[i % glyphs.length]),
          x: px,
          y: fxH - 36,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          g: 0.34,
          drag: 0.992,
          vrot: (Math.random() - 0.5) * 0.32,
          size: 32 + Math.floor(Math.random() * 12),
          life: 175,
          bounce: true,
          holidayTag: true,
        });
      }
    });
    startFxLoop();
  }

  function launchEasterWave(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "easter") return;
    if (forceAudio) SFX.boing(true);
    for (var b = 0; b < 4; b++) {
      var fromLeft = b % 2 === 0;
      pushActor({
        type: "bunny",
        x: fromLeft ? -40 - b * 50 : fxW + 40 + b * 50,
        y: fxH - 36,
        vx: fromLeft ? 3.8 + Math.random() * 1.6 : -(3.8 + Math.random() * 1.6),
        life: 400,
      });
    }
    for (var e = 0; e < 12; e++) {
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite("🥚"),
        x: fxW * (0.08 + Math.random() * 0.84),
        y: fxH - 30,
        vx: (Math.random() - 0.5) * 8,
        vy: -(11 + Math.random() * 5),
        g: 0.32,
        drag: 0.99,
        size: 36,
        life: 72,
        hatchAt: 26 + Math.floor(Math.random() * 10),
        holidayTag: true,
      });
    }
    startFxLoop();
  }

  function spawnFiveEasterEggs() {
    if (!holidayStage) return;
    easterFoundCount = 0;
    var spots = [
      { left: "16px", top: "18%" },
      { right: "16px", top: "32%" },
      { left: "20px", top: "54%" },
      { right: "22px", top: "68%" },
      { left: "50%", bottom: "82px" },
    ];
    spots.forEach(function (pos, idx) {
      var egg = document.createElement("button");
      egg.type = "button";
      egg.className = "easter-hidden-egg";
      egg.textContent = "🥚";
      egg.title = "Hidden Golden Egg #" + (idx + 1);
      Object.keys(pos).forEach(function (k) { egg.style[k] = pos[k]; });
      egg.addEventListener("click", function () {
        if (egg.classList.contains("found")) return;
        egg.classList.add("found");
        easterFoundCount += 1;
        var r = egg.getBoundingClientRect();
        SFX.coin(true);
        spawnConfettiBurst(r.left + 22, r.top + 22, 32, ["#b8ff6b", "#ff7ac6", "#72efdd", "#ffe066"]);
        if (holidayBannerPill) {
          holidayBannerPill.textContent = easterFoundCount >= 5 ? "🏆 ALL 5 GOLDEN EGGS FOUND!" : "🥚 " + easterFoundCount + " / 5 EGGS FOUND";
        }
        if (easterFoundCount >= 5) {
          showAchievement("EASTER EGG MASTER (5/5)!");
          spawnVectorFirework(fxW * 0.35, fxH * 0.28, "chrysanthemum", true);
          spawnVectorFirework(fxW * 0.65, fxH * 0.28, "star", false);
        }
      });
      holidayStage.appendChild(egg);
    });
  }

  function triggerSakuraGust(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "sakura_spring") return;
    if (forceAudio) HOLIDAY_SFX.cupidTwang(true);
    for (var i = 0; i < 65; i++) {
      var isOrb = i % 6 === 0;
      pushFx({
        kind: isOrb ? "dot" : "sprite",
        sprite: isOrb ? null : getEmojiSprite("🌸"),
        color: isOrb ? "#7ef9ff" : "#ff7eb6",
        x: -30 - Math.random() * 240,
        y: Math.random() * fxH * 0.85,
        vx: 6.5 + Math.random() * 6.5,
        vy: 1.2 + Math.random() * 2.8,
        g: 0.012,
        drag: 0.994,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 0.16,
        size: isOrb ? 4 : (18 + Math.floor(Math.random() * 20)),
        life: 175,
        swirlCursor: true,
        holidayTag: true,
      });
    }
    startFxLoop();
  }

  // 8. ARCADE PIXEL: Full 16-Alien 2-Row Space-Invaders Battle + Moving Turret + Red Mother-UFO!
  function spawnSpaceInvadersBattle() {
    if (!holidayStage || activeHoliday !== "arcade_pixel") return;
    holidayStage.querySelectorAll(".invader-alien, .arcade-turret, .arcade-bonus-ufo").forEach(function (el) { el.remove(); });
    var cols = Math.min(8, Math.max(5, Math.floor(window.innerWidth / 150)));
    var aliens = [];
    for (var row = 0; row < 2; row++) {
      for (var c = 0; c < cols; c++) {
        var a = document.createElement("button");
        a.type = "button";
        a.className = "invader-alien";
        a.innerHTML = INVADER_SVG;
        a.title = "Zap Invader (+1000 PTS)!";
        var baseX = 64 + c * ((window.innerWidth - 150) / Math.max(1, cols - 1));
        a.style.left = Math.round(baseX) + "px";
        a.style.top = (76 + row * 36) + "px";
        (function (alienEl) {
          alienEl.addEventListener("click", function (e) {
            e.stopPropagation();
            zapAlien(alienEl, true, "CRITICAL! +2000");
          });
        })(a);
        holidayStage.appendChild(a);
        aliens.push(a);
      }
    }

    // Moving bottom laser turret!
    var turret = document.createElement("div");
    turret.className = "arcade-turret";
    turret.innerHTML =
      '<svg viewBox="0 0 52 32" fill="none"><rect x="22" y="2" width="8" height="12" fill="#00f0ff"/><rect x="10" y="12" width="32" height="10" fill="#39ff14"/><rect x="2" y="20" width="48" height="10" fill="#39ff14" stroke="#ff00ff" stroke-width="2"/></svg>';
    holidayStage.appendChild(turret);
    var turretX = window.innerWidth * 0.5;
    var turretDir = 1;

    var stepDir = 1;
    var offsetX = 0;
    var stepY = 0;
    holidayIntervals.push(setInterval(function () {
      if (activeHoliday !== "arcade_pixel" || document.hidden) return;
      offsetX += stepDir * 16;
      if (Math.abs(offsetX) > 48) {
        stepDir = -stepDir;
        stepY = (stepY + 8) % 24;
      }
      var liveCount = 0;
      aliens.forEach(function (al) {
        if (al.parentNode) {
          liveCount += 1;
          al.style.transform = "translate3d(" + offsetX + "px, " + stepY + "px, 0px)";
        }
      });
      // Alien pixel counter-fire downward!
      if (liveCount > 0) {
        var shooter = aliens.filter(function (x) { return x.parentNode; });
        var pick = shooter[Math.floor(Math.random() * shooter.length)];
        var sr = pick.getBoundingClientRect();
        pushFx({ kind: "streak", color: "#ff00ff", x: (sr.left + 17) * fxScale, y: (sr.bottom) * fxScale, vx: 0, vy: 8.5, g: 0, drag: 1, life: 55, holidayTag: true });
        startFxLoop();
      } else {
        spawnScorePop(window.innerWidth * 0.5, 110, "WAVE CLEAR! +5000");
        spawnSpaceInvadersBattle();
      }
    }, 520));

    // Turret smooth patrol + auto-fire at aliens!
    function stepTurret() {
      if (activeHoliday !== "arcade_pixel" || !turret.parentNode) return;
      turretX += turretDir * 4.5;
      if (turretX > window.innerWidth - 70 || turretX < 20) turretDir = -turretDir;
      turret.style.transform = "translate3d(" + turretX.toFixed(1) + "px, 0px, 0px)";
      holidayRafs.push(window.requestAnimationFrame(stepTurret));
    }
    holidayRafs.push(window.requestAnimationFrame(stepTurret));

    holidayIntervals.push(setInterval(function () {
      if (activeHoliday !== "arcade_pixel" || document.hidden) return;
      var live = aliens.filter(function (x) { return x.parentNode; });
      if (live.length > 0) {
        var target = live[Math.floor(Math.random() * live.length)];
        zapAlien(target, false, "+1000 PTS");
      }
    }, 1700));

    // Red Bonus Mother-UFO sweeping across top!
    var spawnMotherUfo = function () {
      if (!holidayStage || activeHoliday !== "arcade_pixel" || document.hidden) return;
      var ufo = document.createElement("button");
      ufo.type = "button";
      ufo.className = "arcade-bonus-ufo";
      ufo.textContent = "🛸";
      ufo.title = "BONUS MOTHER-UFO (+5000 PTS)!";
      ufo.style.filter = "hue-rotate(150deg)";
      holidayStage.appendChild(ufo);
      var hit = false;
      ufo.addEventListener("click", function (e) {
        e.stopPropagation();
        hit = true;
        var r = ufo.getBoundingClientRect();
        ufo.remove();
        SFX.win(true);
        spawnVectorFirework((r.left + 20) * fxScale, (r.top + 20) * fxScale, "star", true);
        spawnScorePop(r.left, r.top, "BONUS UFO +5000!");
      });
      var st = performance.now();
      function stepU(now) {
        if (hit || activeHoliday !== "arcade_pixel") { ufo.remove(); return; }
        var p = (now - st) / 5200;
        if (p >= 1) { ufo.remove(); return; }
        ufo.style.transform = "translate3d(" + (-70 + (window.innerWidth + 140) * p).toFixed(1) + "px, 0px, 0px)";
        holidayRafs.push(window.requestAnimationFrame(stepU));
      }
      holidayRafs.push(window.requestAnimationFrame(stepU));
    };
    holidayTimeouts.push(setTimeout(spawnMotherUfo, 2500));
    holidayIntervals.push(setInterval(spawnMotherUfo, 10000));
  }

  function spawnScorePop(x, y, txt) {
    if (!holidayStage) return;
    var pop = document.createElement("div");
    pop.className = "score-pop";
    pop.textContent = txt;
    pop.style.left = Math.round(x - 30) + "px";
    pop.style.top = Math.round(y - 10) + "px";
    holidayStage.appendChild(pop);
    holidayTimeouts.push(setTimeout(function () { pop.remove(); }, 860));
  }

  function zapAlien(alienEl, forceAudio, label) {
    if (!alienEl || !alienEl.parentNode) return;
    var r = alienEl.getBoundingClientRect();
    var cx = r.left + r.width * 0.5;
    var cy = r.top + r.height * 0.5;
    alienEl.remove();
    SFX.laser(Boolean(forceAudio));
    pushFx({ kind: "beam", x: cx * fxScale, y: fxH, tx: cx * fxScale, ty: cy * fxScale, color: "#39ff14", life: 14, maxLife: 14, holidayTag: true });
    for (var k = 0; k < 18; k++) {
      var ang = Math.random() * Math.PI * 2;
      pushFx({ kind: "rect", color: k % 3 === 0 ? "#00f0ff" : (k % 2 === 0 ? "#39ff14" : "#ff00ff"), x: cx * fxScale, y: cy * fxScale, vx: Math.cos(ang) * (4 + Math.random() * 8), vy: Math.sin(ang) * (4 + Math.random() * 8), g: 0.22, drag: 0.96, w: 8, h: 8, life: 40, holidayTag: true });
    }
    startFxLoop();
    spawnScorePop(cx, cy, label || "+1000 PTS");
  }

  function triggerLaserBarrage(forceAudio) {
    if (!holidayStage || activeHoliday !== "arcade_pixel") return;
    var live = Array.prototype.slice.call(holidayStage.querySelectorAll(".invader-alien"));
    if (live.length === 0) {
      spawnSpaceInvadersBattle();
      return;
    }
    live.forEach(function (al, idx) {
      holidayTimeouts.push(setTimeout(function () { zapAlien(al, forceAudio && idx < 2, idx % 3 === 0 ? "CRITICAL! +2000" : "+1000 PTS"); }, idx * 75));
    });
  }

  function launchRollercoaster(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "solstice_lunapark") return;
    HOLIDAY_SFX.partyHorn(Boolean(forceAudio));
    pushActor({ type: "coaster", x: -120, y: fxH * 0.24, vx: 7.5, dir: 1, phase: Math.random() * 6, life: 360 });
    pushActor({ type: "coaster", x: fxW + 120, y: fxH * 0.34, vx: -7.2, dir: -1, phase: Math.random() * 6, life: 360 });
    spawnVectorFirework(fxW * (0.25 + Math.random() * 0.5), fxH * 0.2, "chrysanthemum", false);
    startFxLoop();
  }

  function firePirateBroadside(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "pirate_island") return;
    HOLIDAY_SFX.cannonBoom(Boolean(forceAudio));
    for (var i = 0; i < 6; i++) {
      (function (idx) {
        holidayTimeouts.push(setTimeout(function () {
          if (activeHoliday !== "pirate_island") return;
          var tx = fxW * (0.14 + idx * 0.145);
          var ty = fxH * (0.18 + (idx % 3) * 0.11);
          spawnPirateBurst(tx, ty);
        }, idx * 140));
      })(i);
    }
  }

  function dropSummerBeachBalls(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "summer") return;
    HOLIDAY_SFX.beachBounce(Boolean(forceAudio));
    var items = ["🏐", "🍉", "⭐", "🕶️"];
    for (var i = 0; i < 16; i++) {
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite(items[i % items.length]),
        x: fxW * (0.06 + Math.random() * 0.88),
        y: 65 + Math.random() * 60,
        vx: (Math.random() - 0.5) * 10,
        vy: -3 - Math.random() * 5,
        g: 0.28,
        drag: 0.994,
        vrot: (Math.random() - 0.5) * 0.22,
        size: 40 + Math.floor(Math.random() * 14),
        life: 320,
        bounce: true,
        holidayTag: true,
      });
    }
    startFxLoop();
  }

  function launchPaperFleet(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "back_to_school") return;
    if (forceAudio) SFX.boing(true);
    var cols = ["#eaff00", "#38bdf8", "#fb7185", "#ffffff"];
    for (var i = 0; i < 14; i++) {
      var fromLeft = i % 2 === 0;
      pushActor({
        type: "plane",
        x: fromLeft ? -25 - i * 24 : fxW + 25 + i * 24,
        y: fxH * (0.12 + (i % 6) * 0.12),
        vx: fromLeft ? 5.2 + Math.random() * 3.0 : -(5.2 + Math.random() * 3.0),
        vy: (Math.random() - 0.5) * 0.8,
        size: i % 5 === 0 ? 52 : 30,
        color: cols[i % cols.length],
        looping: i % 3 === 0,
        life: 320,
      });
    }
    // Floating A+ / 10+ grades!
    if (holidayStage) {
      ["A+", "10+", "100%"].forEach(function (gr, gi) {
        spawnScorePop(120 + gi * (window.innerWidth * 0.28), 140 + Math.random() * 120, gr);
      });
    }
    startFxLoop();
  }

  function launchOrbitalRocket(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "cosmic_space") return;
    HOLIDAY_SFX.warpRocket(Boolean(forceAudio));
    for (var r = 0; r < 3; r++) {
      var rx = fxW * (0.2 + r * 0.3 + (Math.random() - 0.5) * 0.08);
      pushFx({ kind: "beam", x: rx, y: fxH, tx: rx, ty: 0, color: r % 2 === 0 ? "#22d3ee" : "#8b5cf6", life: 24, maxLife: 24, holidayTag: true });
      for (var i = 0; i < 18; i++) {
        pushFx({ kind: "streak", color: i % 2 === 0 ? "#8b5cf6" : "#22d3ee", x: rx + (Math.random() - 0.5) * 26, y: fxH * Math.random(), vx: (Math.random() - 0.5) * 9, vy: -(6 + Math.random() * 9), g: 0.04, drag: 0.96, life: 34, holidayTag: true });
      }
    }
    // Levitate a random card briefly!
    var cards = document.querySelectorAll(".spotlight-card, .app-card");
    if (cards.length) {
      var pick = cards[Math.floor(Math.random() * Math.min(6, cards.length))];
      pick.classList.add("ufo-levitate");
      holidayTimeouts.push(setTimeout(function () { pick.classList.remove("ufo-levitate"); }, 2200));
    }
    startFxLoop();
  }

  function triggerHalloweenStorm(forceAudio) {
    if (activeHoliday !== "halloween") return;
    HOLIDAY_SFX.spookyThunder(Boolean(forceAudio));
    var flashEl = holidayEdgeFx ? holidayEdgeFx.querySelector(".lightning-flash") : null;
    if (flashEl) {
      flashEl.classList.add("strike");
      holidayTimeouts.push(setTimeout(function () { flashEl.classList.remove("strike"); }, 85));
      holidayTimeouts.push(setTimeout(function () { flashEl.classList.add("strike"); }, 165));
      holidayTimeouts.push(setTimeout(function () { flashEl.classList.remove("strike"); }, 255));
    }
    for (var i = 0; i < 24; i++) {
      var isPump = i % 5 === 0;
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite(isPump ? "🎃" : (i % 3 === 0 ? "👻" : "🦇")),
        x: Math.random() * fxW,
        y: 50 + Math.random() * (fxH * 0.45),
        vx: (Math.random() - 0.5) * 8,
        vy: isPump ? -5 : (Math.random() - 0.5) * 4,
        g: isPump ? 0.36 : 0,
        drag: 0.992,
        size: isPump ? 46 : 36,
        life: 185,
        bounce: isPump,
        fleeCursor: !isPump,
        holidayTag: true,
      });
    }
    startFxLoop();
  }

  function triggerCyberOverclock(forceAudio) {
    if (activeHoliday !== "black_friday") return;
    SFX.glitch(Boolean(forceAudio));
    document.body.classList.add("bf-overclock");
    spawnShockwave(window.innerWidth * 0.5, window.innerHeight * 0.4, "#ffd60a", 3);
    // Electric zigzag lightning bolts across the viewport!
    for (var l = 0; l < 6; l++) {
      var lx = Math.random() * fxW;
      var ly = 0;
      for (var seg = 0; seg < 6; seg++) {
        var nx = lx + (Math.random() - 0.5) * 90;
        var ny = ly + fxH / 6;
        pushFx({ kind: "beam", x: lx, y: ly, tx: nx, ty: ny, color: l % 2 === 0 ? "#ffd60a" : "#ff0055", life: 16, maxLife: 16, holidayTag: true });
        lx = nx;
        ly = ny;
      }
    }
    startFxLoop();
    if (holidayStage) {
      var tags = ["-99% BOREDOM", "FREE TO PLAY", "MEGA DROP", "OVERCLOCK"];
      for (var t = 0; t < 3; t++) {
        var tag = document.createElement("div");
        tag.className = "bf-tag-pill";
        tag.textContent = tags[(t + Math.floor(Math.random() * 4)) % 4];
        tag.style.left = Math.round(40 + Math.random() * Math.max(80, window.innerWidth - 220)) + "px";
        tag.style.top = Math.round(84 + Math.random() * 200) + "px";
        holidayStage.appendChild(tag);
        (function (el) { holidayTimeouts.push(setTimeout(function () { el.remove(); }, 2200)); })(tag);
      }
    }
    holidayTimeouts.push(setTimeout(function () { document.body.classList.remove("bf-overclock"); }, 1400));
  }

  function spawnSnowflake(burstCount) {
    if (prefersReducedMotion || document.hidden) return;
    var n = burstCount || 3;
    for (var i = 0; i < n; i++) {
      var r = Math.random();
      if (r > 0.86) {
        pushFx({ kind: "sprite", sprite: getEmojiSprite("❄️"), x: Math.random() * fxW, y: -22, vx: (Math.random() - 0.5) * 1.4, vy: 2.2 + Math.random() * 1.6, size: 24 + Math.floor(Math.random() * 10), life: 290, holidayTag: true });
      } else {
        var near = r > 0.42;
        pushFx({ kind: "dot", color: near ? "rgba(255,255,255,0.92)" : "rgba(186,230,253,0.58)", x: Math.random() * fxW, y: -8, vx: (Math.random() - 0.5) * 1.1, vy: near ? 1.8 + Math.random() * 1.4 : 0.9 + Math.random() * 0.7, size: near ? 3.2 : 1.8, life: 320, holidayTag: true });
      }
    }
    startFxLoop();
  }

  function dropChristmasParachuteGift(gx, gy) {
    if (!holidayStage || activeHoliday !== "christmas") return;
    var gift = document.createElement("button");
    gift.type = "button";
    gift.className = "santa-parachute-gift";
    gift.innerHTML = '<span class="chute-sway-inner"><span class="chute-canopy"></span><span class="chute-strings"></span><span class="chute-box">🎁</span></span>';
    gift.style.left = Math.round(gx) + "px";
    gift.style.top = Math.round(gy) + "px";
    holidayStage.appendChild(gift);
    var y = gy;
    var caught = false;
    function popG(e) {
      if (caught) return;
      if (e) e.stopPropagation();
      caught = true;
      var r = gift.getBoundingClientRect();
      gift.remove();
      SFX.coin(true);
      spawnConfettiBurst(r.left + 20, r.top + 20, 22, ["#ef4444", "#22c55e", "#ffd700", "#ffffff"]);
    }
    gift.addEventListener("click", popG);
    gift.addEventListener("pointerenter", popG);
    function stepG() {
      if (caught || activeHoliday !== "christmas") { gift.remove(); return; }
      y += 2.2;
      gift.style.transform = "translate3d(0px, " + (y - gy).toFixed(1) + "px, 0px)";
      if (y < window.innerHeight + 60) holidayRafs.push(window.requestAnimationFrame(stepG));
      else gift.remove();
    }
    holidayRafs.push(window.requestAnimationFrame(stepG));
  }

  function launchSantaConvoy(forceAudio) {
    if (!holidayStage || prefersReducedMotion || document.hidden || activeHoliday !== "christmas") return;
    var old = holidayStage.querySelector(".santa-convoy");
    if (old) old.remove();
    HOLIDAY_SFX.jingleBells(Boolean(forceAudio));
    var convoy = document.createElement("div");
    convoy.className = "santa-convoy";
    convoy.innerHTML = '<div class="santa-bubble">HO HO HO! 🎁</div>' + SANTA_CONVOY_SVG;
    holidayStage.appendChild(convoy);

    var startTs = performance.now();
    var dropPoints = [0.18, 0.34, 0.5, 0.66, 0.82];
    var droppedIdx = 0;

    function stepConvoy(now) {
      if (activeHoliday !== "christmas") { convoy.remove(); return; }
      var p = (now - startTs) / 6600;
      if (p >= 1) { convoy.remove(); return; }
      var x = -420 + (window.innerWidth + 840) * p;
      var waveY = Math.sin(p * Math.PI * 5) * 24;
      convoy.style.transform = "translate3d(" + x.toFixed(1) + "px, " + waveY.toFixed(1) + "px, 0px)";
      if (Math.random() < 0.7) {
        pushFx({ kind: "dot", color: Math.random() > 0.4 ? "#ffd700" : "#ffffff", x: (x + 28) * fxScale, y: (120 + waveY) * fxScale, vx: -2, vy: 0.8, size: 2.6, life: 28, holidayTag: true });
        startFxLoop();
      }
      if (droppedIdx < dropPoints.length && p >= dropPoints[droppedIdx]) {
        droppedIdx += 1;
        dropChristmasParachuteGift(Math.max(40, Math.min(window.innerWidth - 70, x + 70)), 122 + waveY);
      }
      holidayRafs.push(window.requestAnimationFrame(stepConvoy));
    }
    holidayRafs.push(window.requestAnimationFrame(stepConvoy));
  }

  function applyHolidayTheme(key) {
    clearHolidayEngine();
    var resolved = key === "auto" ? detectHolidayForDate(new Date()) : key;
    activeHoliday = resolved;
    if (!resolved || resolved === "none" || resolved === "default") return;

    document.body.setAttribute("data-holiday", resolved);

    var badgeHtml = getHolidayBadgeHtml(resolved);
    if (badgeHtml) {
      if (navHolidayBadge) { navHolidayBadge.innerHTML = badgeHtml; navHolidayBadge.classList.add("active"); }
      if (heroHolidayBadge) { heroHolidayBadge.innerHTML = badgeHtml; heroHolidayBadge.classList.add("active"); }
    }

    if (resolved === "new_year") {
      var updateNYPill = function () {
        if (!holidayBannerPill) return;
        var now = new Date();
        var m = now.getMonth() + 1;
        var d = now.getDate();
        if (m === 12 && d === 31) {
          var nextYr = now.getFullYear() + 1;
          var diff = Math.max(0, Math.floor((new Date(nextYr, 0, 1, 0, 0, 0).getTime() - now.getTime()) / 1000));
          holidayBannerPill.textContent =
            "🎆 " + nextYr + " COUNTDOWN · " +
            String(Math.floor(diff / 3600)).padStart(2, "0") + ":" +
            String(Math.floor((diff % 3600) / 60)).padStart(2, "0") + ":" +
            String(diff % 60).padStart(2, "0");
        } else {
          var yr = m === 12 ? now.getFullYear() + 1 : now.getFullYear();
          holidayBannerPill.textContent = "🥂 HAPPY NEW YEAR " + yr + "!";
        }
      };
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        updateNYPill();
        holidayIntervals.push(setInterval(updateNYPill, 1000));
      }
      setShowButton("🎆 LAUNCH GRAND FINALE!", function (force) { launchGrandFinaleVolley(force); });
      // Instant t=0ms opening burst!
      launchFireworkRocket(fxW * 0.24, fxH * 0.22, "willow");
      launchFireworkRocket(fxW * 0.5, fxH * 0.16, "chrysanthemum");
      launchFireworkRocket(fxW * 0.76, fxH * 0.22, "crossette");
      // Sky ALWAYS full: 2-3 rockets every 0.75s + 7-rocket Grand Finale every 6s + continuous gold/platinum confetti!
      holidayIntervals.push(setInterval(function () {
        if (document.hidden) return;
        var count = Math.random() > 0.45 ? 2 : 3;
        for (var r = 0; r < count; r++) launchFireworkRocket();
      }, 750));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchGrandFinaleVolley(false); }, 6000));
      holidayIntervals.push(setInterval(function () {
        if (prefersReducedMotion || document.hidden) return;
        for (var c = 0; c < 4; c++) {
          pushFx({ kind: "rect", color: c % 2 === 0 ? "#ffd700" : "#e2e8f0", x: Math.random() * fxW, y: -12, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 2.4, g: 0.02, rot: Math.random() * 6, vrot: 0.16, w: 8, h: 4, life: 150, holidayTag: true });
        }
        startFxLoop();
      }, 320));
      holidayClickHandler = function (e) {
        if (e.target && e.target.closest && e.target.closest("a, button, input, select, textarea, .lightbox, .slot-modal")) return;
        spawnVectorFirework(e.clientX * fxScale, e.clientY * fxScale, "", true);
      };
      document.addEventListener("click", holidayClickHandler);
    } else if (resolved === "winter_frost") {
      if (holidayLightsBar) holidayLightsBar.classList.add("is-frost");
      if (holidayEdgeFx) holidayEdgeFx.innerHTML = '<div class="frost-edge-frame"></div>';
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "❄️ ARCTIC BLIZZARD WEEK"; }
      setShowButton("❄️ FREEZE RAY!", function (force) { triggerFreezeRay(force, true); });
      // Instant dense blizzard (180+ flakes/needles/hex crystals!)
      for (var wf = 0; wf < 90; wf++) {
        pushFx({ kind: wf % 8 === 0 ? "hex" : (wf % 4 === 0 ? "streak" : "dot"), color: wf % 2 === 0 ? "#e0f2fe" : "#38bdf8", x: Math.random() * fxW, y: Math.random() * fxH, vx: 3.4 + Math.random() * 2.6, vy: 3.2 + Math.random() * 2.8, size: wf % 8 === 0 ? 11 : 2.6, vrot: 0.06, life: 210, holidayTag: true });
      }
      startFxLoop();
      holidayIntervals.push(setInterval(function () {
        if (prefersReducedMotion || document.hidden) return;
        for (var k = 0; k < 6; k++) {
          pushFx({ kind: k === 0 ? "hex" : (k === 1 ? "streak" : "dot"), color: k % 2 === 0 ? "#e0f2fe" : "#38bdf8", x: Math.random() * fxW - 80, y: -12, vx: 3.6 + Math.random() * 2.6, vy: 3.2 + Math.random() * 2.8, size: k === 0 ? 12 : 2.6, vrot: 0.06, life: 210, holidayTag: true });
        }
        startFxLoop();
      }, 95));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) triggerFreezeRay(false, false); }, 5800));
    } else if (resolved === "carnival") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🎭 CARNIVAL MEGA PARTY!"; }
      setShowButton("🎉 CONFETTI BLAST!", function (force) { fireCarnivalCannons(force); });
      fireCarnivalCannons(false);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) fireCarnivalCannons(false); }, 5200));
      holidayIntervals.push(setInterval(function () {
        spawnAmbientSprite(["🎈", "🎭"], true, { popOnHover: true, size: 42 });
      }, 650));
    } else if (resolved === "valentine") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "💘 SARKY VALENTINE EDITION"; }
      setShowButton("💘 SHOOT CUPID ARROW!", function (force) { launchSarkyCupidWave(force); });
      launchSarkyCupidWave(false);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchSarkyCupidWave(false); }, 5500));
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["💘", "💖", "💔"], true, { size: 34 }); }, 360));
    } else if (resolved === "st_patrick") {
      if (holidayHeroBackdrop) {
        holidayHeroBackdrop.innerHTML =
          '<svg class="stpat-rainbow-svg" viewBox="0 0 600 180" fill="none">' +
          '<path d="M12 180 A288 172 0 0 1 588 180" stroke="#ff2a85" stroke-width="9"/>' +
          '<path d="M24 180 A276 160 0 0 1 576 180" stroke="#ff6b00" stroke-width="9"/>' +
          '<path d="M36 180 A264 148 0 0 1 564 180" stroke="#ffd700" stroke-width="9"/>' +
          '<path d="M48 180 A252 136 0 0 1 552 180" stroke="#00ff88" stroke-width="9"/>' +
          '<path d="M60 180 A240 124 0 0 1 540 180" stroke="#00f0ff" stroke-width="9"/>' +
          '<path d="M72 180 A228 112 0 0 1 528 180" stroke="#a855f7" stroke-width="9"/></svg>';
      }
      if (holidayEdgeFx) holidayEdgeFx.innerHTML = '<div class="gold-pot-corner left">🪙🏺</div><div class="gold-pot-corner right">🏺🪙</div>';
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🍀 ST. PATRICK'S GOLD RUSH"; }
      setShowButton("🍀 LUCKY GOLD RUSH!", function (force) { eruptGoldPots(force); });
      eruptGoldPots(false);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) eruptGoldPots(false); }, 4800));
    } else if (resolved === "easter") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🥚 0 / 5 EGGS FOUND"; }
      setShowButton("🐣 HOP & DROP EGGS!", function (force) { launchEasterWave(force); });
      spawnFiveEasterEggs();
      launchEasterWave(false);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchEasterWave(false); }, 5800));
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["🌸", "🌼", "🌷", "✨"], false, { size: 28 }); }, 340));
    } else if (resolved === "sakura_spring") {
      if (holidayLightsBar) {
        holidayLightsBar.className = "holiday-lights-bar is-halloween";
        var branchSvg = '<svg viewBox="0 0 140 56" fill="none"><path d="M0 10 Q45 14 115 36 M40 18 Q65 4 90 12" stroke="#9d174d" stroke-width="4" stroke-linecap="round"/><circle cx="52" cy="14" r="7" fill="#ff7eb6"/><circle cx="84" cy="11" r="6" fill="#ffd1e6"/><circle cx="98" cy="30" r="8" fill="#ff7eb6"/><circle cx="116" cy="36" r="6" fill="#7ef9ff"/></svg>';
        holidayLightsBar.innerHTML = '<div class="sakura-branch left">' + branchSvg + '</div><div class="sakura-branch right">' + branchSvg + "</div>";
      }
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🌸 SAKURA BLOSSOM STORM"; }
      setShowButton("🌸 SAKURA WIND GUST!", function (force) { triggerSakuraGust(force); });
      triggerSakuraGust(false);
      holidayIntervals.push(setInterval(function () {
        if (prefersReducedMotion || document.hidden) return;
        for (var p = 0; p < 5; p++) {
          spawnAmbientSprite(["🌸"], false, { vx: 2.2 + Math.random() * 1.8, vy: 1.6 + Math.random() * 1.5, swirlCursor: true, size: 18 + Math.floor(Math.random() * 18) });
        }
      }, 180));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) triggerSakuraGust(false); }, 5000));
    } else if (resolved === "arcade_pixel") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "👾 LIVE SPACE INVADERS BATTLE!"; }
      setShowButton("👾 INSERT COIN: LASER BARRAGE!", function (force) { triggerLaserBarrage(force); });
      spawnSpaceInvadersBattle();
    } else if (resolved === "solstice_lunapark") {
      if (holidayHeroBackdrop) {
        holidayHeroBackdrop.innerHTML =
          '<svg class="lunapark-wheel-svg" viewBox="0 0 140 140" fill="none">' +
          '<circle cx="70" cy="70" r="60" stroke="#ffb703" stroke-width="3"/><circle cx="70" cy="70" r="36" stroke="#00f5d4" stroke-width="2"/>' +
          '<path d="M70 10V130M10 70H130M28 28L112 112M112 28L28 112" stroke="#fb5607" stroke-width="2"/></svg>';
      }
      if (holidayLightsBar) {
        holidayLightsBar.classList.add("is-christmas");
        var lHtml = "";
        for (var lb = 0; lb < 26; lb++) lHtml += '<span class="xmas-bulb"></span>';
        holidayLightsBar.innerHTML = lHtml;
      }
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🎡 SOLSTICE LUNA PARK"; }
      setShowButton("🎡 SPIN THE WHEEL OF CHAOS!", function (force) { launchRollercoaster(force); });
      launchRollercoaster(false);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchRollercoaster(false); }, 5200));
    } else if (resolved === "pirate_island") {
      if (holidayEdgeFx) {
        holidayEdgeFx.innerHTML =
          '<div class="summer-waves-wrap"><svg class="summer-wave w1" viewBox="0 0 1200 44" preserveAspectRatio="none"><path d="M0 22 Q75 4 150 22 T300 22 T450 22 T600 22 T750 22 T900 22 T1050 22 T1200 22 L1200 44 L0 44 Z" fill="#14b8a6"/></svg></div>';
      }
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🏴‍☠️ PIRATE NAVAL BATTLE!"; }
      setShowButton("🏴‍☠️ FIRE BROADSIDE CANNONS!", function (force) { firePirateBroadside(force); });
      pushActor({ type: "galleon", x: -40, y: fxH - 42, vx: 2.6, dir: 1, life: 99999 });
      pushActor({ type: "galleon", x: fxW + 40, y: fxH - 42, vx: -2.4, dir: -1, life: 99999 });
      firePirateBroadside(false);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) firePirateBroadside(false); }, 5500));
    } else if (resolved === "summer") {
      if (holidayHeroBackdrop) {
        holidayHeroBackdrop.innerHTML =
          '<svg class="summer-sun-svg" viewBox="0 0 220 140" fill="none"><defs><linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd166"/><stop offset="55%" stop-color="#ff7b54"/><stop offset="100%" stop-color="#ff3e7f"/></linearGradient></defs><circle cx="110" cy="96" r="74" fill="url(#sunG)"/><rect x="20" y="92" width="180" height="5" fill="#120b15"/><rect x="20" y="106" width="180" height="7" fill="#120b15"/></svg>' +
          '<svg class="summer-palm left" viewBox="0 0 90 100" fill="none"><path d="M36 100 Q44 65 48 36" stroke="#ff3e7f" stroke-width="5" stroke-linecap="round"/><path d="M48 36 Q20 20 8 36 M48 36 Q66 12 82 24" stroke="#00e5ff" stroke-width="3.5" stroke-linecap="round"/></svg>' +
          '<svg class="summer-palm right" viewBox="0 0 90 100" fill="none"><path d="M36 100 Q44 65 48 36" stroke="#ff3e7f" stroke-width="5" stroke-linecap="round"/><path d="M48 36 Q20 20 8 36 M48 36 Q66 12 82 24" stroke="#00e5ff" stroke-width="3.5" stroke-linecap="round"/></svg>';
      }
      if (holidayEdgeFx) {
        holidayEdgeFx.innerHTML =
          '<div class="summer-waves-wrap">' +
          '<svg class="summer-wave w1" viewBox="0 0 1200 44" preserveAspectRatio="none"><path d="M0 22 Q75 4 150 22 T300 22 T450 22 T600 22 T750 22 T900 22 T1050 22 T1200 22 L1200 44 L0 44 Z" fill="#00e5ff"/></svg>' +
          '<svg class="summer-wave w2" viewBox="0 0 1200 44" preserveAspectRatio="none"><path d="M0 26 Q75 8 150 26 T300 26 T450 26 T600 26 T750 26 T900 26 T1050 26 T1200 26 L1200 44 L0 44 Z" fill="#ff7b54"/></svg></div>';
      }
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "☀️ SUMMER BEACH PARTY"; }
      setShowButton("☀️ BEACH WAVE SPLASH!", function (force) { dropSummerBeachBalls(force); });
      dropSummerBeachBalls(false);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) dropSummerBeachBalls(false); }, 6500));
    } else if (resolved === "back_to_school") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "✈️ PAPER AIRPLANE INVASION"; }
      setShowButton("✈️ LAUNCH PAPER FLEET!", function (force) { launchPaperFleet(force); });
      launchPaperFleet(false);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchPaperFleet(false); }, 5200));
    } else if (resolved === "cosmic_space") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🚀 HYPERSPACE & UFO PATROL"; }
      setShowButton("🚀 ORBITAL ROCKET LAUNCH!", function (force) { launchOrbitalRocket(force); });
      pushActor({ type: "ufo", x: -40, y: fxH * 0.16, vx: 2.8, color: "#22d3ee", life: 99999 });
      pushActor({ type: "ufo", x: fxW + 40, y: fxH * 0.28, vx: -2.4, color: "#39ff14", life: 99999 });
      launchOrbitalRocket(false);
      // 180+ Hyperspace warp starfield + drifting ringed planets + frequent meteors!
      holidayIntervals.push(setInterval(function () {
        if (prefersReducedMotion || document.hidden) return;
        for (var s = 0; s < 8; s++) {
          var ang = Math.random() * Math.PI * 2;
          pushFx({ kind: "streak", color: s % 3 === 0 ? "#8b5cf6" : (s % 2 === 0 ? "#22d3ee" : "#ffffff"), x: fxW * 0.5 + Math.cos(ang) * 18, y: fxH * 0.42 + Math.sin(ang) * 18, vx: Math.cos(ang) * (2.2 + Math.random() * 2.5), vy: Math.sin(ang) * (2.2 + Math.random() * 2.5), warp: true, life: 90, holidayTag: true });
        }
        startFxLoop();
      }, 110));
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["🪐"], false, { size: 44, vx: 1.4, vy: 0.9 }); }, 2400));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchOrbitalRocket(false); }, 5800));
    } else if (resolved === "halloween") {
      if (holidayLightsBar) {
        holidayLightsBar.classList.add("is-halloween");
        holidayLightsBar.innerHTML =
          '<div class="haunted-eyes pair-left"><span class="haunted-eye"><span class="haunted-pupil"></span></span><span class="haunted-eye"><span class="haunted-pupil"></span></span></div>' +
          '<div class="haunted-eyes pair-right"><span class="haunted-eye"><span class="haunted-pupil"></span></span><span class="haunted-eye"><span class="haunted-pupil"></span></span></div>';
      }
      if (holidayEdgeFx) {
        holidayEdgeFx.innerHTML =
          '<div class="lightning-flash"></div><div class="halloween-mist-strip"></div>' +
          '<div class="corner-web tl">' + COBWEB_SVG + '</div><div class="corner-web tr">' + COBWEB_SVG + "</div>" +
          '<div class="corner-web bl">' + COBWEB_SVG + '</div><div class="corner-web br">' + COBWEB_SVG + "</div>" +
          '<div class="hanging-spider s1"><span class="spider-thread"></span><span class="spider-body">🕷️</span></div>' +
          '<div class="hanging-spider s2"><span class="spider-thread"></span><span class="spider-body">🕷️</span></div>';
      }
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🎃 HAUNTED INFESTATION!"; }
      setShowButton("🎃 SPOOKY THUNDER!", function (force) { triggerHalloweenStorm(force); });
      holidayMoveHandler = function (e) {
        if (!holidayLightsBar) return;
        var pupils = holidayLightsBar.querySelectorAll(".haunted-pupil");
        var nx = Math.max(-1, Math.min(1, (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2));
        var ny = Math.max(-1, Math.min(1, (e.clientY / Math.max(1, window.innerHeight) - 0.25) * 2));
        pupils.forEach(function (pup) { pup.style.transform = "translate3d(" + (nx * 5).toFixed(1) + "px, " + (ny * 3).toFixed(1) + "px, 0px)"; });
      };
      document.addEventListener("pointermove", holidayMoveHandler, { passive: true });
      triggerHalloweenStorm(false);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) triggerHalloweenStorm(false); }, 5500));
    } else if (resolved === "black_friday") {
      if (holidayBannerPill) { holidayBannerPill.classList.add("active"); holidayBannerPill.textContent = "🖤 BLACK FRIDAY OVERCLOCK"; }
      setShowButton("🖤 CYBER OVERCLOCK!", function (force) { triggerCyberOverclock(force); });
      // 35 high-density Gold & Crimson Matrix rain columns via ACTOR_POOL!
      for (var mc = 0; mc < 35; mc++) {
        pushActor({
          type: "matrix_col",
          x: (fxW / 35) * mc + Math.random() * 14,
          y: Math.random() * fxH,
          vy: 7 + Math.random() * 8,
          size: 36 + Math.random() * 54,
          color: mc % 4 === 0 ? "#ff0055" : (mc % 5 === 0 ? "#00f0ff" : "#ffd60a"),
          life: 99999,
        });
      }
      triggerCyberOverclock(false);
      holidayIntervals.push(setInterval(function () { if (!document.hidden) triggerCyberOverclock(false); }, 5200));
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
      setShowButton("🎄 CALL SANTA'S SLEIGH!", function (force) { launchSantaConvoy(force); });
      // Instant 200+ snowflake blizzard + immediate Santa sleigh convoy + continuous falling gifts & candy!
      spawnSnowflake(85);
      launchSantaConvoy(false);
      holidayIntervals.push(setInterval(function () { spawnSnowflake(4); }, 85));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchSantaConvoy(false); }, 8000));
      holidayIntervals.push(setInterval(function () {
        if (document.hidden) return;
        if (Math.random() > 0.5) dropChristmasParachuteGift(50 + Math.random() * Math.max(100, window.innerWidth - 110), -30);
        spawnAmbientSprite(["🍬", "⭐", "🎁"], false, { size: 30 });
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
  applyHolidayTheme("auto");
})();
