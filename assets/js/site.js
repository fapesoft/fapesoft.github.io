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
  };

  // =========================================================================
  // 3. Pre-Allocated 200-Particle Pool + 96x96 Additive Glow Sprites (Zero Blur!)
  // =========================================================================
  var fxCanvas = document.getElementById("fxCanvas");
  var fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
  var POOL_SIZE = 200;
  var fxPool = [];
  for (var pi = 0; pi < POOL_SIZE; pi++) {
    fxPool.push({ active: false });
  }
  var poolCursor = 0;
  var activeParticleCount = 0;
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
  var GLOW_SPRITES = {};

  function buildGlowSprite(hexColor) {
    var off = document.createElement("canvas");
    off.width = 96;
    off.height = 96;
    var gctx = off.getContext("2d");
    if (gctx) {
      var grad = gctx.createRadialGradient(48, 48, 2, 48, 48, 46);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.22, hexColor);
      grad.addColorStop(0.55, hexColor + "66");
      grad.addColorStop(1, hexColor + "00");
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 96, 96);
    }
    return off;
  }

  var GLOW_HEX = {
    gold: "#ffd700",
    cyan: "#00f0ff",
    magenta: "#ff2a85",
    lime: "#c8ff00",
    orange: "#ff6b00",
    white: "#ffffff",
    emerald: "#00ff88",
    pink: "#ff4d8d",
    violet: "#a855f7",
  };
  Object.keys(GLOW_HEX).forEach(function (k) {
    GLOW_SPRITES[k] = buildGlowSprite(GLOW_HEX[k]);
  });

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

  ["🍌", "💨", "👑", "💀", "⚡", "🔥", "🎮", "🏆", "🪙", "✨", "❄️", "🦇", "👻", "🎃", "🎈", "💘", "🍀", "🥚", "🏐"].forEach(getEmojiSprite);

  function pushFx(cfg) {
    var slot = null;
    for (var tries = 0; tries < POOL_SIZE; tries++) {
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
    slot.glowKey = cfg.glowKey || "gold";
    slot.sprite = cfg.sprite || null;
    slot.img = cfg.img || null;
    slot.life = cfg.life || 60;
    slot.maxLife = cfg.maxLife || cfg.life || 60;
    slot.bounce = Boolean(cfg.bounce);
    slot.slapCd = 0;
    slot.additive = Boolean(cfg.additive);
    slot.strobe = Boolean(cfg.strobe);
    slot.splitAt = cfg.splitAt || 0;
    slot.variant = cfg.variant || "willow";
    slot.phase = cfg.phase || Math.random() * 6.28;
    slot.trail = Boolean(cfg.trail);
    slot.fleeCursor = Boolean(cfg.fleeCursor);
    slot.popOnHover = Boolean(cfg.popOnHover);
    slot.holidayTag = Boolean(cfg.holidayTag);
    return slot;
  }

  function clearHolidayParticles() {
    for (var i = 0; i < POOL_SIZE; i++) {
      if (fxPool[i].active && fxPool[i].holidayTag) {
        fxPool[i].active = false;
        activeParticleCount = Math.max(0, activeParticleCount - 1);
      }
    }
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
      if (activeParticleCount > 0) fxRafId = window.requestAnimationFrame(tickFx);
      return;
    }

    fxCtx.clearRect(0, 0, fxW, fxH);
    var alive = 0;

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
        fxCtx.save();
        fxCtx.globalCompositeOperation = "lighter";
        fxCtx.globalAlpha = ra * 0.85;
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 4.2;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.restore();
        continue;
      }

      if (p.kind === "flash") {
        var fa = p.life / p.maxLife;
        var gs = GLOW_SPRITES[p.glowKey] || GLOW_SPRITES.gold;
        var rad = p.size * (1.2 + (1 - fa) * 1.4);
        fxCtx.save();
        fxCtx.globalCompositeOperation = "lighter";
        fxCtx.globalAlpha = fa * 0.9;
        fxCtx.drawImage(gs, p.x - rad, p.y - rad, rad * 2, rad * 2);
        fxCtx.restore();
        continue;
      }

      if (p.kind === "rocket") {
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        var rg = GLOW_SPRITES[p.glowKey] || GLOW_SPRITES.gold;
        fxCtx.save();
        fxCtx.globalCompositeOperation = "lighter";
        fxCtx.strokeStyle = p.color || "#ffd700";
        fxCtx.lineWidth = 3.6;
        fxCtx.beginPath();
        fxCtx.moveTo(p.x, p.y);
        fxCtx.lineTo(p.x - p.vx * 3.4, p.y - p.vy * 3.4);
        fxCtx.stroke();
        fxCtx.drawImage(rg, p.x - 24, p.y - 24, 48, 48);
        fxCtx.restore();

        if (Math.random() < 0.65) {
          pushFx({
            kind: "glow",
            glowKey: "gold",
            x: p.x + (Math.random() - 0.5) * 4,
            y: p.y + 4,
            vx: (Math.random() - 0.5) * 1.2,
            vy: 0.8 + Math.random() * 1.2,
            g: 0.05,
            drag: 0.95,
            size: 14,
            life: 16,
            additive: true,
            holidayTag: true,
          });
        }

        if (p.y <= p.targetY || p.vy >= -0.6) {
          p.active = false;
          alive -= 1;
          spawnChoreographedFirework(p.x, p.y, p.variant);
        }
        continue;
      }

      if (p.kind === "beam") {
        var ba = p.life / p.maxLife;
        fxCtx.save();
        fxCtx.globalCompositeOperation = "lighter";
        fxCtx.globalAlpha = ba * 0.7;
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 4.5;
        fxCtx.beginPath();
        fxCtx.moveTo(p.x, p.y);
        fxCtx.lineTo(p.tx, p.ty);
        fxCtx.stroke();
        fxCtx.restore();
        continue;
      }

      p.px = p.x;
      p.py = p.y;
      p.vy += p.g;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;

      // Crossette mid-air crackling split!
      if (p.splitAt > 0 && p.life === p.splitAt) {
        p.splitAt = 0;
        var subKeys = ["gold", "cyan", "magenta", "white"];
        var sk = subKeys[Math.floor(Math.random() * subKeys.length)];
        for (var c = 0; c < 5; c++) {
          var ca = (Math.PI * 2 * c) / 5 + Math.random() * 0.4;
          pushFx({
            kind: "glow",
            glowKey: sk,
            color: GLOW_HEX[sk],
            x: p.x,
            y: p.y,
            vx: Math.cos(ca) * (3.2 + Math.random() * 2.2),
            vy: Math.sin(ca) * (3.2 + Math.random() * 2.2),
            g: 0.11,
            drag: 0.94,
            size: 20,
            life: 24 + Math.floor(Math.random() * 10),
            additive: true,
            trail: true,
            strobe: true,
            holidayTag: true,
          });
        }
      }

      // Halloween bats flee cursor!
      if (p.fleeCursor) {
        var bdx = p.x - mouseX;
        var bdy = p.y - mouseY;
        var bd2 = bdx * bdx + bdy * bdy;
        if (bd2 < 14400 && bd2 > 1) {
          var bd = Math.sqrt(bd2);
          p.vx += (bdx / bd) * 2.2;
          p.vy += (bdy / bd) * 2.2;
        }
      }

      // Carnival balloons pop on cursor touch!
      if (p.popOnHover) {
        var hdx = p.x - mouseX;
        var hdy = p.y - mouseY;
        if (hdx * hdx + hdy * hdy < 1156) {
          p.active = false;
          alive -= 1;
          SFX.boing();
          spawnLaserSparks(p.x, p.y, 14);
          spawnShockwave(p.x, p.y, p.color || "#ff1e90", 1);
          continue;
        }
      }

      if (p.bounce) {
        if (p.x < p.size * 0.5) {
          p.x = p.size * 0.5;
          p.vx = Math.abs(p.vx) * 0.8;
        } else if (p.x > fxW - p.size * 0.5) {
          p.x = fxW - p.size * 0.5;
          p.vx = -Math.abs(p.vx) * 0.8;
        }
        if (p.y > fxH - p.size * 0.5) {
          p.y = fxH - p.size * 0.5;
          p.vy = -Math.abs(p.vy) * 0.74;
          p.vx *= 0.92;
        }
        var dx = p.x - mouseX;
        var dy = p.y - mouseY;
        var distSq = dx * dx + dy * dy;
        var hitR = p.size * 0.9 + 24;
        if (distSq < hitR * hitR && distSq > 1) {
          var dist = Math.sqrt(distSq);
          var push = 11 + Math.min(14, Math.abs(mouseVX) + Math.abs(mouseVY));
          p.vx += (dx / dist) * push + mouseVX * 0.4;
          p.vy += (dy / dist) * push - 4.5 + mouseVY * 0.4;
          p.vrot += (Math.random() - 0.5) * 0.35;
          if (!p.slapCd || p.life < p.slapCd) {
            if (activeHoliday === "summer") HOLIDAY_SFX.beachBounce();
            else SFX.boing();
            p.slapCd = p.life - 18;
          }
        }
      }

      var alpha = p.life < 26 ? p.life / 26 : 1;
      if (p.strobe && p.life % 4 < 2) alpha *= 0.35;

      fxCtx.save();
      if (p.additive) fxCtx.globalCompositeOperation = "lighter";
      fxCtx.globalAlpha = alpha;

      if (p.kind === "glow") {
        if (p.trail) {
          fxCtx.strokeStyle = p.color;
          fxCtx.lineWidth = Math.max(1.8, p.size * 0.11);
          fxCtx.beginPath();
          fxCtx.moveTo(p.x, p.y);
          fxCtx.lineTo(p.px - p.vx * 2.1, p.py - p.vy * 2.1);
          fxCtx.stroke();
        }
        var glowImg = GLOW_SPRITES[p.glowKey] || GLOW_SPRITES.gold;
        var half = p.size * 0.5;
        fxCtx.drawImage(glowImg, p.x - half, p.y - half, p.size, p.size);
      } else if (p.kind === "streamer") {
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 3.2;
        fxCtx.beginPath();
        for (var s = 0; s < 5; s++) {
          var sx = p.x + Math.sin(p.phase + s * 0.9 + p.life * 0.18) * 10;
          var sy = p.y - s * 8;
          if (s === 0) fxCtx.moveTo(sx, sy);
          else fxCtx.lineTo(sx, sy);
        }
        fxCtx.stroke();
      } else {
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
        } else if (p.kind === "dot") {
          fxCtx.fillStyle = p.color;
          fxCtx.beginPath();
          fxCtx.arc(0, 0, p.size, 0, Math.PI * 2);
          fxCtx.fill();
        }
      }
      fxCtx.restore();
    }

    activeParticleCount = alive;
    if (alive > 0) {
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

  function spawnConfettiBurst(cx, cy, count, customColors) {
    if (prefersReducedMotion) return;
    var colors = customColors || ["#c8ff00", "#ff2a85", "#00f0ff", "#7c3aed", "#ffb800", "#ffffff"];
    var n = Math.min(count || 42, 60);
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
        g: 0.3,
        drag: 0.985,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 0.34,
        w: 8 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        size: 11,
        life: 105 + Math.floor(Math.random() * 45),
        bounce: false,
      });
    }
    startFxLoop();
  }

  function spawnLaserSparks(x, y, count) {
    if (prefersReducedMotion) return;
    var keys = ["lime", "magenta", "cyan", "gold"];
    var n = count || 14;
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 3.5 + Math.random() * 8.5;
      var k = keys[i % keys.length];
      pushFx({
        kind: "glow",
        glowKey: k,
        color: GLOW_HEX[k],
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        g: 0.12,
        drag: 0.94,
        size: 18 + Math.random() * 10,
        life: 26 + Math.floor(Math.random() * 14),
        additive: true,
        trail: true,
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
        r: 14 + k * 18,
        vr: 11 + k * 4.5,
        color: color || "#ffd700",
        life: 24 + k * 5,
        maxLife: 24 + k * 5,
        holidayTag: true,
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

  // Choreographed Multi-Stage Maxi Fireworks (150-260px radius, 4 variants + additive flash!)
  function spawnChoreographedFirework(cx, cy, forcedVariant, forceAudio) {
    if (prefersReducedMotion) return;
    var variants = ["willow", "chrysanthemum", "crossette", "star"];
    var v = forcedVariant || variants[Math.floor(Math.random() * variants.length)];
    var primaryKey = v === "willow" ? "gold" : v === "chrysanthemum" ? "cyan" : v === "crossette" ? "magenta" : "gold";
    var secondaryKey = v === "chrysanthemum" ? "magenta" : v === "star" ? "cyan" : "white";

    // Big bright additive burst flash + expanding shockwave
    pushFx({ kind: "flash", glowKey: primaryKey, x: cx, y: cy, size: 95, life: 16, maxLife: 16, holidayTag: true });
    spawnShockwave(cx, cy, GLOW_HEX[primaryKey], 2);
    HOLIDAY_SFX.fireworkBoom(Boolean(forceAudio));

    if (v === "willow") {
      // Golden Willow: sweeping drooping golden cascades with strobe tips
      for (var i = 0; i < 34; i++) {
        var ang = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.12;
        var spd = 4.8 + Math.random() * 5.2;
        pushFx({
          kind: "glow",
          glowKey: i % 5 === 0 ? "white" : "gold",
          color: i % 5 === 0 ? "#ffffff" : "#ffd700",
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          g: 0.145,
          drag: 0.962,
          size: 26 + Math.random() * 14,
          life: 62 + Math.floor(Math.random() * 24),
          additive: true,
          trail: true,
          strobe: i % 3 === 0,
          holidayTag: true,
        });
      }
    } else if (v === "chrysanthemum") {
      // Double Neon Chrysanthemum: high-density dual concentric rings
      var outerKey = Math.random() > 0.5 ? "magenta" : "lime";
      var innerKey = outerKey === "magenta" ? "cyan" : "gold";
      for (var j = 0; j < 28; j++) {
        var oa = (Math.PI * 2 * j) / 28;
        var ospd = 7.4 + Math.random() * 2.2;
        pushFx({
          kind: "glow",
          glowKey: outerKey,
          color: GLOW_HEX[outerKey],
          x: cx,
          y: cy,
          vx: Math.cos(oa) * ospd,
          vy: Math.sin(oa) * ospd,
          g: 0.09,
          drag: 0.955,
          size: 30,
          life: 52 + Math.floor(Math.random() * 14),
          additive: true,
          trail: true,
          holidayTag: true,
        });
      }
      for (var k = 0; k < 18; k++) {
        var ia = (Math.PI * 2 * k) / 18;
        var ispd = 4.2 + Math.random() * 1.1;
        pushFx({
          kind: "glow",
          glowKey: innerKey,
          color: GLOW_HEX[innerKey],
          x: cx,
          y: cy,
          vx: Math.cos(ia) * ispd,
          vy: Math.sin(ia) * ispd,
          g: 0.08,
          drag: 0.95,
          size: 26,
          life: 44 + Math.floor(Math.random() * 10),
          additive: true,
          trail: true,
          holidayTag: true,
        });
      }
    } else if (v === "crossette") {
      // Crackling Crossette: bold bolts that split mid-air into 5 crackling sub-bursts!
      var cKeys = ["gold", "cyan", "magenta", "lime"];
      for (var m = 0; m < 10; m++) {
        var ma = (Math.PI * 2 * m) / 10 + (Math.random() - 0.5) * 0.14;
        var mspd = 7.2 + Math.random() * 2.4;
        var mk = cKeys[m % cKeys.length];
        pushFx({
          kind: "glow",
          glowKey: mk,
          color: GLOW_HEX[mk],
          x: cx,
          y: cy,
          vx: Math.cos(ma) * mspd,
          vy: Math.sin(ma) * mspd,
          g: 0.09,
          drag: 0.96,
          size: 34,
          life: 46,
          splitAt: 22,
          additive: true,
          trail: true,
          holidayTag: true,
        });
      }
    } else {
      // Giant 5-Point Star / Heart Parametric Burst
      var isHeart = Math.random() > 0.5;
      var pts = 32;
      for (var s = 0; s < pts; s++) {
        var t = (Math.PI * 2 * s) / pts;
        var vx = 0;
        var vy = 0;
        if (isHeart) {
          vx = (16 * Math.pow(Math.sin(t), 3)) * 0.45;
          vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.45;
        } else {
          var starR = s % 2 === 0 ? 8.6 : 4.2;
          vx = Math.cos(t - Math.PI * 0.5) * starR;
          vy = Math.sin(t - Math.PI * 0.5) * starR;
        }
        var sk = isHeart ? "magenta" : (s % 2 === 0 ? "gold" : secondaryKey);
        pushFx({
          kind: "glow",
          glowKey: sk,
          color: GLOW_HEX[sk],
          x: cx,
          y: cy,
          vx: vx,
          vy: vy,
          g: 0.065,
          drag: 0.958,
          size: 28,
          life: 56 + Math.floor(Math.random() * 14),
          additive: true,
          trail: true,
          strobe: s % 4 === 0,
          holidayTag: true,
        });
      }
    }
    startFxLoop();
  }

  function launchFireworkRocket(targetX, targetY, variant, forceAudio) {
    if (prefersReducedMotion) return;
    var x = typeof targetX === "number" ? targetX : fxW * (0.12 + Math.random() * 0.76);
    var ty = typeof targetY === "number" ? targetY : fxH * (0.12 + Math.random() * 0.34);
    var keys = ["gold", "cyan", "magenta", "lime"];
    var gk = keys[Math.floor(Math.random() * keys.length)];
    HOLIDAY_SFX.fireworkWhistle(Boolean(forceAudio));
    pushFx({
      kind: "rocket",
      x: x + (Math.random() - 0.5) * 40,
      y: fxH + 14,
      vx: (Math.random() - 0.5) * 1.6,
      vy: -(11.5 + Math.random() * 3.8),
      targetY: ty,
      glowKey: gk,
      color: GLOW_HEX[gk],
      variant: variant || "",
      life: 95,
      holidayTag: true,
    });
    startFxLoop();
  }

  function launchGrandFinaleVolley(forceAudio) {
    if (prefersReducedMotion) return;
    var variants = ["willow", "chrysanthemum", "crossette", "star", "chrysanthemum", "willow"];
    for (var i = 0; i < 6; i++) {
      (function (idx) {
        var tid = setTimeout(function () {
          if (activeHoliday !== "newyear") return;
          var rx = fxW * (0.12 + idx * 0.152);
          var ry = fxH * (0.14 + (idx % 3) * 0.08);
          launchFireworkRocket(rx, ry, variants[idx], forceAudio && idx < 2);
        }, idx * 170);
        holidayTimeouts.push(tid);
      })(i);
    }
    // Metallic gold & silver confetti shower from top
    for (var c = 0; c < 30; c++) {
      pushFx({
        kind: "rect",
        color: c % 2 === 0 ? "#ffd700" : "#e2e8f0",
        x: Math.random() * fxW,
        y: -15 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 2.4,
        vy: 2.2 + Math.random() * 2.8,
        g: 0.03,
        drag: 0.992,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 0.22,
        w: 9,
        h: 5,
        life: 170,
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
  // 12. Dynamic Holiday & Seasonal Takeover Engine (Live Calendar + Time Machine)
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
    var month = Math.floor((h + l - 7 * m + 114) / 31); // 3=March, 4=April
    var day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  function detectHolidayForDate(now) {
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    var d = now.getDate();

    // 1. New Year's Eve & New Year Week (Dec 28 - Jan 6)
    if ((m === 12 && d >= 28) || (m === 1 && d <= 6)) return "newyear";
    // 2. Christmas Season (Dec 8 - Dec 27)
    if (m === 12 && d >= 8 && d <= 27) return "christmas";
    // 3. Halloween Spooky Takeover (Oct 24 - Nov 2)
    if ((m === 10 && d >= 24) || (m === 11 && d <= 2)) return "halloween";
    // 4. Valentine's Day — Sarky Edition (Feb 13 - Feb 15)
    if (m === 2 && d >= 13 && d <= 15) return "valentine";
    // 5. Carnival Arcade Party (Feb 10 - Feb 25, excluding Feb 13-15)
    if (m === 2 && d >= 10 && d <= 25) return "carnival";
    // 6. St. Patrick's Lucky Arcade (Mar 15 - Mar 19)
    if (m === 3 && d >= 15 && d <= 19) return "stpatrick";
    // 7. April Fools' Chaos Day (Apr 1)
    if (m === 4 && d === 1) return "aprilfools";
    // 8. Easter Egg Hunt Week (Easter - 4 days through Easter Monday + 1)
    var easter = computeGregorianEaster(y);
    var todayMid = new Date(y, now.getMonth(), d).getTime();
    var diffDays = Math.round((todayMid - easter.getTime()) / 86400000);
    if (diffDays >= -4 && diffDays <= 2) return "easter";
    // 9. Mid-Summer & Ferragosto Vibes (Aug 1 - Aug 20)
    if (m === 8 && d >= 1 && d <= 20) return "summer";

    return "default";
  }

  var HOLIDAY_HATS = {
    newyear:
      '<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M4 22L8 7L15 15L18 4L21 15L28 7L32 22H4Z" fill="#ffd700" stroke="#ff2a85" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<rect x="6" y="21" width="24" height="5" rx="2.5" fill="#00f0ff"/>' +
      '<circle cx="18" cy="4" r="2.2" fill="#ffffff"/></svg>',
    christmas:
      '<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M5 23C8 9 19 3 30 10C25 11 24 16 25 23H5Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/>' +
      '<rect x="3" y="21" width="25" height="5.5" rx="2.75" fill="#ffffff"/>' +
      '<circle cx="31" cy="11" r="3.4" fill="#ffffff"/></svg>',
    halloween:
      '<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="16.5" y="2" width="3" height="6" rx="1.2" fill="#22c55e"/>' +
      '<ellipse cx="18" cy="17" rx="13" ry="9.5" fill="#ff6b00" stroke="#a855f7" stroke-width="1.6"/>' +
      '<polygon points="12,15 15,12 16,16" fill="#05060b"/>' +
      '<polygon points="24,15 21,12 20,16" fill="#05060b"/>' +
      '<path d="M11 20L14 22L18 19.5L22 22L25 20" stroke="#05060b" stroke-width="2" stroke-linecap="round"/></svg>',
    carnival:
      '<svg viewBox="0 0 36 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M2 11C5 4 13 4 18 9C23 4 31 4 34 11C33 19 25 22 18 17C11 22 3 19 2 11Z" fill="#ff1e90" stroke="#ffe600" stroke-width="1.8"/>' +
      '<ellipse cx="11.5" cy="12" rx="3.8" ry="2.6" fill="#05060b"/>' +
      '<ellipse cx="24.5" cy="12" rx="3.8" ry="2.6" fill="#05060b"/></svg>',
    valentine:
      '<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M18 25L6 14.5C3 11.5 3.5 6.5 7.5 5C11 3.8 14.5 5.5 18 9.2C21.5 5.5 25 3.8 28.5 5C32.5 6.5 33 11.5 30 14.5L18 25Z" fill="#ff1744" stroke="#ff85b3" stroke-width="1.6"/>' +
      '<line x1="3" y1="22" x2="33" y2="5" stroke="#ffd700" stroke-width="2" stroke-linecap="round"/></svg>',
    stpatrick:
      '<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="9" y="4" width="18" height="17" rx="2" fill="#00c864" stroke="#00ff88" stroke-width="1.5"/>' +
      '<rect x="9" y="16" width="18" height="4" fill="#05060b"/>' +
      '<rect x="15.5" y="16" width="5" height="4" fill="#ffd700"/>' +
      '<rect x="3" y="20" width="30" height="4.5" rx="2.2" fill="#00c864" stroke="#ffd700" stroke-width="1.3"/></svg>',
    aprilfools:
      '<svg viewBox="0 0 36 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M4 12C9 4 20 4 26 12C20 20 9 20 4 12Z" fill="#00ffea" stroke="#ff00cc" stroke-width="1.8"/>' +
      '<polygon points="25,12 34,5 32,12 34,19" fill="#ffea00"/>' +
      '<circle cx="11" cy="10.5" r="2" fill="#05060b"/></svg>',
    easter:
      '<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<ellipse cx="12" cy="12" rx="4.2" ry="10.5" transform="rotate(-12 12 12)" fill="#ffffff" stroke="#ff7ac6" stroke-width="1.6"/>' +
      '<ellipse cx="12" cy="13" rx="1.8" ry="6" transform="rotate(-12 12 13)" fill="#ff7ac6"/>' +
      '<ellipse cx="24" cy="12" rx="4.2" ry="10.5" transform="rotate(12 24 12)" fill="#ffffff" stroke="#72efdd" stroke-width="1.6"/>' +
      '<ellipse cx="24" cy="13" rx="1.8" ry="6" transform="rotate(12 24 13)" fill="#72efdd"/></svg>',
    summer:
      '<svg viewBox="0 0 36 20" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="2" y="4" width="14" height="10" rx="2" fill="#05060b" stroke="#00e5ff" stroke-width="2"/>' +
      '<rect x="20" y="4" width="14" height="10" rx="2" fill="#05060b" stroke="#ff7b54" stroke-width="2"/>' +
      '<line x1="16" y1="8" x2="20" y2="8" stroke="#ffd166" stroke-width="2.5"/>' +
      '<line x1="5" y1="7" x2="9" y2="7" stroke="#ffffff" stroke-width="1.6"/>' +
      '<line x1="23" y1="7" x2="27" y2="7" stroke="#ffffff" stroke-width="1.6"/></svg>',
  };

  var SARKY_VALENTINE_QUIPS = [
    "Sarky Valentine Check: Roses are red, violets are blue, they saw your text 4 hours ago and chose peace.",
    "Happy Valentine's Day! Remember: downloading Fapesoft apps is cheaper than couples therapy.",
    "Love is in the air — mostly because nobody wants to admit they still haven't booked a restaurant.",
    "Your soulmate is probably doomscrolling right now too. At least Sarky keeps it honest.",
  ];

  var navHolidayHat = document.getElementById("navHolidayHat");
  var heroHolidayHat = document.getElementById("heroHolidayHat");
  var holidayBannerPill = document.getElementById("holidayBannerPill");
  var holidayShowBtn = document.getElementById("holidayShowBtn");
  var holidayHeroBackdrop = document.getElementById("holidayHeroBackdrop");
  var holidayLightsBar = document.getElementById("holidayLightsBar");
  var holidayEdgeFx = document.getElementById("holidayEdgeFx");
  var holidayStage = document.getElementById("holidayStage");
  var holidayThemeSelect = document.getElementById("holidayThemeSelect");

  var activeHoliday = "default";
  var holidayIntervals = [];
  var holidayTimeouts = [];
  var holidayRafs = [];
  var holidayClickHandler = null;
  var holidayMoveHandler = null;
  var easterFoundCount = 0;

  var SANTA_CONVOY_SVG =
    '<svg viewBox="0 0 380 96" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    // Rudolph glowing headlight cone
    '<polygon points="354,32 380,10 380,58" fill="rgba(255,215,0,0.28)"/>' +
    // Golden Reins
    '<path d="M126 52 Q210 62 340 34" stroke="#ffd700" stroke-width="2" fill="none"/>' +
    '<path d="M126 56 Q210 42 292 38" stroke="#ffd700" stroke-width="1.5" fill="none" opacity="0.8"/>' +
    // Sleigh Runners & Body
    '<path d="M12 82 Q70 86 126 78 Q138 74 142 62" stroke="#ffd700" stroke-width="4.5" stroke-linecap="round" fill="none"/>' +
    '<path d="M22 44 L126 44 L118 74 L28 74 Z" fill="#dc2626" stroke="#ffd700" stroke-width="2.4"/>' +
    // Gift Pile inside Sleigh
    '<rect x="30" y="28" width="18" height="16" rx="2" fill="#22c55e" stroke="#ffd700" stroke-width="1.5"/>' +
    '<rect x="50" y="24" width="20" height="20" rx="2" fill="#00f0ff" stroke="#ff2a85" stroke-width="1.5"/>' +
    '<rect x="42" y="16" width="14" height="12" rx="2" fill="#ffd700" stroke="#ef4444" stroke-width="1.3"/>' +
    // Santa Claus Waving
    '<circle cx="94" cy="30" r="11" fill="#fde68a"/>' +
    '<path d="M84 32 Q94 45 104 32 Z" fill="#ffffff"/>' +
    '<path d="M82 24 C86 10 104 10 112 20 L84 24 Z" fill="#ef4444"/>' +
    '<circle cx="113" cy="20" r="3.5" fill="#ffffff"/>' +
    '<rect x="82" y="40" width="26" height="18" rx="6" fill="#ef4444"/>' +
    '<path d="M106 44 L120 30" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/>' +
    '<circle cx="122" cy="28" r="4" fill="#ffffff"/>' +
    // 4 Galloping Reindeer (back to front, Rudolph at front!)
    '<g transform="translate(166,24)"><ellipse cx="18" cy="22" rx="15" ry="8" fill="#92400e"/><circle cx="32" cy="14" r="6" fill="#92400e"/><path d="M32 8 L36 1 M32 8 L28 2" stroke="#d97706" stroke-width="2"/><path d="M8 28 L3 42 M26 28 L33 42" stroke="#78350f" stroke-width="3" stroke-linecap="round"/></g>' +
    '<g transform="translate(216,18)"><ellipse cx="18" cy="22" rx="15" ry="8" fill="#b45309"/><circle cx="32" cy="14" r="6" fill="#b45309"/><path d="M32 8 L36 1 M32 8 L28 2" stroke="#fbbf24" stroke-width="2"/><path d="M8 28 L2 40 M26 28 L34 40" stroke="#78350f" stroke-width="3" stroke-linecap="round"/></g>' +
    '<g transform="translate(266,24)"><ellipse cx="18" cy="22" rx="15" ry="8" fill="#92400e"/><circle cx="32" cy="14" r="6" fill="#92400e"/><path d="M32 8 L36 1 M32 8 L28 2" stroke="#d97706" stroke-width="2"/><path d="M8 28 L3 42 M26 28 L33 42" stroke="#78350f" stroke-width="3" stroke-linecap="round"/></g>' +
    '<g transform="translate(316,18)"><ellipse cx="18" cy="22" rx="16" ry="8.5" fill="#b45309"/><circle cx="33" cy="14" r="6.5" fill="#b45309"/><path d="M33 8 L38 0 M33 8 L28 1" stroke="#ffd700" stroke-width="2.2"/><path d="M8 28 L2 41 M27 28 L35 41" stroke="#78350f" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="14" r="4.5" fill="#ff1e56"/><circle cx="40" cy="14" r="2" fill="#ffffff"/></g>' +
    '</svg>';

  var COBWEB_SVG =
    '<svg viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M110 0L0 0M110 0L10 38M110 0L34 74M110 0L72 100M110 0L110 110" stroke="#a855f7" stroke-width="1.6"/>' +
    '<path d="M86 0Q88 22 110 24M62 0Q68 42 110 48M36 0Q46 64 110 74M12 0Q28 84 110 98" stroke="#ff6b00" stroke-width="1.3"/></svg>';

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
    if (holidayStage) holidayStage.innerHTML = "";
    if (holidayEdgeFx) holidayEdgeFx.innerHTML = "";
    if (holidayHeroBackdrop) holidayHeroBackdrop.innerHTML = "";
    if (holidayLightsBar) {
      holidayLightsBar.className = "holiday-lights-bar";
      holidayLightsBar.innerHTML = "";
    }
    if (navHolidayHat) {
      navHolidayHat.className = "holiday-logo-hat";
      navHolidayHat.innerHTML = "";
    }
    if (heroHolidayHat) {
      heroHolidayHat.className = "holiday-logo-hat hero-hat";
      heroHolidayHat.innerHTML = "";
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
      y: fromBottom ? fxH + 28 : -28,
      vx: (Math.random() - 0.5) * 2.2,
      vy: fromBottom ? -(1.6 + Math.random() * 2.2) : 1.5 + Math.random() * 2.2,
      g: 0,
      drag: 0.996,
      rot: (Math.random() - 0.5) * 0.6,
      vrot: (Math.random() - 0.5) * 0.05,
      size: 32 + Math.floor(Math.random() * 18),
      life: 240,
      holidayTag: true,
    };
    if (extraCfg) {
      Object.keys(extraCfg).forEach(function (k) { cfg[k] = extraCfg[k]; });
    }
    pushFx(cfg);
    startFxLoop();
  }

  // 3-Depth Christmas Blizzard (far dots, mid flakes, large crystal foreground sprites)
  function spawnBlizzardFlake() {
    if (prefersReducedMotion || document.hidden) return;
    var r = Math.random();
    if (r > 0.84) {
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite("❄️"),
        x: Math.random() * fxW,
        y: -26,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 2.2 + Math.random() * 1.6,
        g: 0,
        drag: 1,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 0.04,
        size: 26 + Math.floor(Math.random() * 12),
        life: 320,
        holidayTag: true,
      });
    } else {
      var mid = r > 0.42;
      pushFx({
        kind: "dot",
        color: mid ? "rgba(255,255,255,0.92)" : "rgba(186,230,253,0.55)",
        x: Math.random() * fxW,
        y: -10,
        vx: (Math.random() - 0.5) * 1.1,
        vy: mid ? 1.8 + Math.random() * 1.4 : 0.9 + Math.random() * 0.7,
        g: 0,
        drag: 1,
        size: mid ? 3.4 + Math.random() * 2.0 : 1.8 + Math.random() * 1.2,
        life: 360,
        holidayTag: true,
      });
    }
    startFxLoop();
  }

  // Maxi 380px Santa Sleigh Convoy with 4 Galloping Reindeer + Parachuting Gifts
  function launchSantaConvoy(forceAudio) {
    if (!holidayStage || prefersReducedMotion || document.hidden || activeHoliday !== "christmas") return;
    var old = holidayStage.querySelector(".santa-convoy");
    if (old) old.remove();

    HOLIDAY_SFX.jingleBells(Boolean(forceAudio));

    var convoy = document.createElement("div");
    convoy.className = "santa-convoy";
    convoy.innerHTML = '<div class="santa-bubble">HO HO HO! 🎁</div>' + SANTA_CONVOY_SVG;
    holidayStage.appendChild(convoy);

    var startX = -440;
    var endX = fxW + 440;
    var startTs = performance.now();
    var duration = 7400;
    var dropPoints = [0.22, 0.38, 0.54, 0.7, 0.84];
    var droppedIdx = 0;

    function dropParachuteGift(gx, gy) {
      if (!holidayStage || activeHoliday !== "christmas") return;
      var gift = document.createElement("button");
      gift.type = "button";
      gift.className = "santa-parachute-gift";
      gift.title = "Hover or click to pop Santa's gift!";
      gift.innerHTML =
        '<span class="chute-sway-inner">' +
        '<span class="chute-canopy"></span>' +
        '<span class="chute-strings"></span>' +
        '<span class="chute-box">🎁</span></span>';
      gift.style.left = Math.round(gx) + "px";
      gift.style.top = Math.round(gy) + "px";
      holidayStage.appendChild(gift);

      var y = gy;
      var caught = false;
      var fallRaf = null;

      function explodeGift(e) {
        if (caught) return;
        if (e) e.stopPropagation();
        caught = true;
        if (fallRaf) window.cancelAnimationFrame(fallRaf);
        var r = gift.getBoundingClientRect();
        gift.remove();
        var cx = r.left + r.width * 0.5;
        var cy = r.top + r.height * 0.5;
        SFX.coin(true);
        spawnShockwave(cx, cy, "#ffd700", 2);
        var treats = ["🍬", "🍪", "⭐", "🪙", "🎄"];
        for (var k = 0; k < 10; k++) {
          pushFx({
            kind: "sprite",
            sprite: getEmojiSprite(treats[k % treats.length]),
            x: cx,
            y: cy,
            vx: (Math.random() - 0.5) * 12,
            vy: -5 - Math.random() * 6,
            g: 0.34,
            drag: 0.98,
            vrot: (Math.random() - 0.5) * 0.25,
            size: 32,
            life: 95,
            holidayTag: true,
          });
        }
        startFxLoop();
      }
      gift.addEventListener("click", explodeGift);
      gift.addEventListener("pointerenter", explodeGift);

      function stepGift() {
        if (caught || activeHoliday !== "christmas") {
          gift.remove();
          return;
        }
        y += 2.1;
        gift.style.transform = "translate3d(0px, " + (y - gy).toFixed(1) + "px, 0px)";
        if (y < fxH + 60) {
          fallRaf = window.requestAnimationFrame(stepGift);
          holidayRafs.push(fallRaf);
        } else {
          gift.remove();
        }
      }
      fallRaf = window.requestAnimationFrame(stepGift);
      holidayRafs.push(fallRaf);
    }

    function stepConvoy(now) {
      if (activeHoliday !== "christmas") {
        convoy.remove();
        return;
      }
      var p = (now - startTs) / duration;
      if (p >= 1) {
        convoy.remove();
        return;
      }
      var x = startX + (endX - startX) * p;
      var waveY = Math.sin(p * Math.PI * 5) * 26;
      var tilt = Math.cos(p * Math.PI * 5) * 5;
      convoy.style.transform =
        "translate3d(" + x.toFixed(1) + "px, " + waveY.toFixed(1) + "px, 0px) rotate(" + tilt.toFixed(1) + "deg)";

      // Dense sparkling golden stardust trail
      if (Math.random() < 0.72) {
        pushFx({
          kind: "glow",
          glowKey: Math.random() > 0.35 ? "gold" : "white",
          color: "#ffd700",
          x: x + 28,
          y: 122 + waveY + (Math.random() - 0.5) * 18,
          vx: -2.2,
          vy: 0.5 + Math.random() * 1.4,
          g: 0.03,
          drag: 0.97,
          size: 24 + Math.random() * 14,
          life: 36,
          additive: true,
          holidayTag: true,
        });
        startFxLoop();
      }
      if (droppedIdx < dropPoints.length && p >= dropPoints[droppedIdx]) {
        droppedIdx += 1;
        dropParachuteGift(Math.max(40, Math.min(fxW - 70, x + 70)), 126 + waveY);
      }
      var rid = window.requestAnimationFrame(stepConvoy);
      holidayRafs.push(rid);
    }
    var firstRid = window.requestAnimationFrame(stepConvoy);
    holidayRafs.push(firstRid);
  }

  // Halloween Lightning Strike + Bats/Pumpkins Storm
  function triggerHalloweenStorm(forceAudio) {
    if (activeHoliday !== "halloween") return;
    HOLIDAY_SFX.spookyThunder(Boolean(forceAudio));
    var flashEl = holidayEdgeFx ? holidayEdgeFx.querySelector(".lightning-flash") : null;
    if (flashEl) {
      flashEl.classList.add("strike");
      holidayTimeouts.push(setTimeout(function () { flashEl.classList.remove("strike"); }, 95));
      holidayTimeouts.push(setTimeout(function () { flashEl.classList.add("strike"); }, 175));
      holidayTimeouts.push(setTimeout(function () { flashEl.classList.remove("strike"); }, 270));
    }
    // Flock of bats fleeing cursor + bouncing giant pumpkins/ghosts
    for (var i = 0; i < 14; i++) {
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite(i % 3 === 0 ? "👻" : "🦇"),
        x: Math.random() * fxW,
        y: 60 + Math.random() * (fxH * 0.45),
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 3,
        g: 0,
        drag: 0.992,
        size: 38 + Math.floor(Math.random() * 14),
        life: 190,
        fleeCursor: true,
        holidayTag: true,
      });
    }
    for (var j = 0; j < 5; j++) {
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite("🎃"),
        x: fxW * (0.15 + j * 0.17),
        y: 90,
        vx: (Math.random() - 0.5) * 8,
        vy: -4 - Math.random() * 5,
        g: 0.42,
        drag: 0.99,
        vrot: (Math.random() - 0.5) * 0.2,
        size: 46,
        life: 180,
        bounce: true,
        holidayTag: true,
      });
    }
    startFxLoop();
  }

  // Carnival Dual Corner Confetti + Curly Streamers + Poppable Balloons
  function fireCarnivalCannons(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "carnival") return;
    HOLIDAY_SFX.partyHorn(Boolean(forceAudio));
    var colors = ["#ffe600", "#ff1e90", "#00f0ff", "#9d4edd", "#c8ff00", "#ffffff"];
    [0, 1].forEach(function (side) {
      var ox = side === 0 ? 18 : fxW - 18;
      var oy = fxH - 20;
      for (var i = 0; i < 22; i++) {
        var ang = side === 0 ? -Math.PI * 0.36 + (Math.random() - 0.5) * 0.5 : -Math.PI * 0.64 + (Math.random() - 0.5) * 0.5;
        var spd = 12 + Math.random() * 11;
        pushFx({
          kind: i % 4 === 0 ? "streamer" : "rect",
          color: colors[i % colors.length],
          x: ox,
          y: oy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          g: 0.26,
          drag: 0.985,
          rot: Math.random() * 6,
          vrot: (Math.random() - 0.5) * 0.32,
          w: 11,
          h: 6,
          life: 140 + Math.floor(Math.random() * 40),
          holidayTag: true,
        });
      }
    });
    // Poppable floating balloons!
    for (var b = 0; b < 5; b++) {
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite("🎈"),
        x: fxW * (0.14 + Math.random() * 0.72),
        y: fxH + 30 + b * 24,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(2.1 + Math.random() * 1.5),
        g: 0,
        drag: 0.998,
        size: 46,
        color: colors[b % colors.length],
        life: 320,
        popOnHover: true,
        holidayTag: true,
      });
    }
    startFxLoop();
  }

  // Valentine Flying Pixel Cupid + Sarky Candy Hearts
  function launchSarkyCupid(forceAudio) {
    if (!holidayStage || prefersReducedMotion || activeHoliday !== "valentine") return;
    var old = holidayStage.querySelector(".cupid-actor");
    if (old) old.remove();
    HOLIDAY_SFX.cupidTwang(Boolean(forceAudio));

    var cupid = document.createElement("div");
    cupid.className = "cupid-actor";
    cupid.textContent = "👼🏹💘";
    holidayStage.appendChild(cupid);

    var labels = ["SEEN 3H AGO", "RED FLAG 🚩", "404 ROMANCE", "GHOSTED 👻", "TEXTED 'K.'"];
    var startTs = performance.now();
    var duration = 5600;
    var dropped = 0;

    function dropCandyHeart(hx, hy, text) {
      if (!holidayStage || activeHoliday !== "valentine") return;
      var heart = document.createElement("button");
      heart.type = "button";
      heart.className = "sarky-candy-heart";
      heart.textContent = "💘 " + text;
      heart.style.left = Math.round(hx) + "px";
      heart.style.top = Math.round(hy) + "px";
      holidayStage.appendChild(heart);

      var y = hy;
      var popped = false;
      heart.addEventListener("click", function (e) {
        e.stopPropagation();
        popped = true;
        var r = heart.getBoundingClientRect();
        heart.remove();
        spawnChoreographedFirework(r.left + r.width * 0.5, r.top + r.height * 0.5, "star", true);
        var q = SARKY_VALENTINE_QUIPS[Math.floor(Math.random() * SARKY_VALENTINE_QUIPS.length)];
        showSpecificMascot("sarky", q, "💘 SARKY VALENTINE");
      });

      function stepHeart() {
        if (popped || activeHoliday !== "valentine") { heart.remove(); return; }
        y += 1.65;
        heart.style.transform = "translate3d(" + (Math.sin(y * 0.04) * 18).toFixed(1) + "px, " + (y - hy).toFixed(1) + "px, 0px)";
        if (y < fxH + 50) {
          var rid = window.requestAnimationFrame(stepHeart);
          holidayRafs.push(rid);
        } else {
          heart.remove();
        }
      }
      holidayRafs.push(window.requestAnimationFrame(stepHeart));
    }

    function stepCupid(now) {
      if (activeHoliday !== "valentine") { cupid.remove(); return; }
      var p = (now - startTs) / duration;
      if (p >= 1) { cupid.remove(); return; }
      var x = -160 + (fxW + 320) * p;
      var y = Math.sin(p * Math.PI * 4) * 44;
      cupid.style.transform = "translate3d(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px, 0px)";
      if (Math.random() < 0.5) {
        pushFx({
          kind: "glow",
          glowKey: "pink",
          color: "#ff4d8d",
          x: x + 20,
          y: 132 + y,
          vx: -1.6,
          vy: (Math.random() - 0.5) * 1.5,
          size: 28,
          life: 32,
          additive: true,
          holidayTag: true,
        });
        startFxLoop();
      }
      if ((dropped === 0 && p > 0.25) || (dropped === 1 && p > 0.52) || (dropped === 2 && p > 0.78)) {
        dropCandyHeart(Math.max(40, Math.min(fxW - 150, x)), 135 + y, labels[(dropped + Math.floor(Math.random() * labels.length)) % labels.length]);
        dropped += 1;
      }
      holidayRafs.push(window.requestAnimationFrame(stepCupid));
    }
    holidayRafs.push(window.requestAnimationFrame(stepCupid));
  }

  // St. Patrick Erupting Gold Pots
  function eruptGoldPots(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "stpatrick") return;
    HOLIDAY_SFX.goldClink(Boolean(forceAudio));
    [36, fxW - 92].forEach(function (px, side) {
      for (var i = 0; i < 18; i++) {
        var ang = side === 0 ? -Math.PI * 0.38 + (Math.random() - 0.5) * 0.55 : -Math.PI * 0.62 + (Math.random() - 0.5) * 0.55;
        var spd = 11 + Math.random() * 10;
        pushFx({
          kind: "sprite",
          sprite: getEmojiSprite(i % 3 === 0 ? "🍀" : "🪙"),
          x: px,
          y: fxH - 42,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          g: 0.36,
          drag: 0.99,
          vrot: (Math.random() - 0.5) * 0.28,
          size: 36,
          life: 165,
          bounce: true,
          holidayTag: true,
        });
      }
    });
    startFxLoop();
  }

  // April Fools DVD-Logo Bouncer + Explodable Fake Arcade Popup
  function launchAprilChaos(forceAudio) {
    if (!holidayStage || activeHoliday !== "aprilfools") return;
    if (forceAudio) SFX.boing(true);
    spawnGoldenBananaRain();

    var oldPop = holidayStage.querySelector(".prank-popup");
    if (oldPop) oldPop.remove();
    var msgs = [
      "WARNING: 99.8% Cavendish Banana DNA detected on this monitor!",
      "SYSTEM NOTICE: Clicking 'DESTROY' will unleash maximum chaos.",
      "URGENT: Your cursor just failed the vibe check. Click to fix!",
    ];
    var pop = document.createElement("div");
    pop.className = "prank-popup";
    pop.innerHTML =
      '<div class="prank-popup-head"><span>⚠️ FAPESOFT PRANK ALERT</span><span>v4.01</span></div>' +
      "<p>" + msgs[Math.floor(Math.random() * msgs.length)] + "</p>" +
      '<button type="button" class="btn btn-primary btn-sm" style="width:100%;">💥 DESTROY POPUP</button>';
    pop.querySelector("button").addEventListener("click", function () {
      var r = pop.getBoundingClientRect();
      pop.remove();
      SFX.win(true);
      spawnChoreographedFirework(r.left + r.width * 0.5, r.top + r.height * 0.5, "crossette", true);
    });
    holidayStage.appendChild(pop);
  }

  function startDvdBouncer() {
    if (!holidayStage || prefersReducedMotion || activeHoliday !== "aprilfools") return;
    var el = document.createElement("div");
    el.className = "dvd-bouncer";
    var icons = ["🍌", "🦆", "🤡"];
    var iIdx = 0;
    el.textContent = icons[0];
    el.title = "DVD Bouncer! Wait for a corner hit or click!";
    holidayStage.appendChild(el);

    var bx = 80;
    var by = 120;
    var bvx = 3.2;
    var bvy = 2.6;

    el.addEventListener("click", function () {
      iIdx = (iIdx + 1) % icons.length;
      el.textContent = icons[iIdx];
      SFX.boing(true);
      spawnLaserSparks(bx + 26, by + 26, 18);
    });

    function stepDvd() {
      if (activeHoliday !== "aprilfools") { el.remove(); return; }
      bx += bvx;
      by += bvy;
      var hitX = false;
      var hitY = false;
      if (bx <= 8 || bx >= fxW - 58) { bvx = -bvx; hitX = true; }
      if (by <= 70 || by >= fxH - 58) { bvy = -bvy; hitY = true; }
      if (hitX && hitY) {
        // EPIC CORNER HIT!
        showAchievement("DVD CORNER HIT LEGEND!");
        spawnChoreographedFirework(bx + 24, by + 24, "chrysanthemum", true);
      } else if (hitX || hitY) {
        iIdx = (iIdx + 1) % icons.length;
        el.textContent = icons[iIdx];
      }
      el.style.transform = "translate3d(" + bx.toFixed(1) + "px, " + by.toFixed(1) + "px, 0px)";
      holidayRafs.push(window.requestAnimationFrame(stepDvd));
    }
    holidayRafs.push(window.requestAnimationFrame(stepDvd));
  }

  // Easter Cyber-Bunny Parade + 5 Maxi Golden Eggs Hunt
  function launchEasterBunnyParade(forceAudio) {
    if (!holidayStage || prefersReducedMotion || activeHoliday !== "easter") return;
    var old = holidayStage.querySelector(".easter-bunny-actor");
    if (old) old.remove();
    if (forceAudio) SFX.boing(true);

    var bunny = document.createElement("div");
    bunny.className = "easter-bunny-actor";
    bunny.textContent = "🐇✨";
    holidayStage.appendChild(bunny);

    var startTs = performance.now();
    var duration = 6800;
    var tossed = 0;

    function stepBunny(now) {
      if (activeHoliday !== "easter") { bunny.remove(); return; }
      var p = (now - startTs) / duration;
      if (p >= 1) { bunny.remove(); return; }
      var x = -90 + (fxW + 180) * p;
      var hop = -Math.abs(Math.sin(p * Math.PI * 12)) * 42;
      bunny.style.transform = "translate3d(" + x.toFixed(1) + "px, " + hop.toFixed(1) + "px, 0px)";
      if (p > 0.16 * (tossed + 1) && tossed < 5) {
        tossed += 1;
        pushFx({
          kind: "sprite",
          sprite: getEmojiSprite("🥚"),
          x: x + 22,
          y: fxH - 46 + hop,
          vx: (Math.random() - 0.5) * 6,
          vy: -11 - Math.random() * 4,
          g: 0.36,
          drag: 0.99,
          vrot: (Math.random() - 0.5) * 0.24,
          size: 38,
          life: 145,
          bounce: true,
          holidayTag: true,
        });
        startFxLoop();
      }
      holidayRafs.push(window.requestAnimationFrame(stepBunny));
    }
    holidayRafs.push(window.requestAnimationFrame(stepBunny));
  }

  function spawnFiveEasterEggs() {
    if (!holidayStage) return;
    easterFoundCount = 0;
    var spots = [
      { left: "18px", top: "20%" },
      { right: "18px", top: "36%" },
      { left: "22px", top: "58%" },
      { right: "24px", top: "70%" },
      { left: "50%", bottom: "84px" },
    ];
    spots.forEach(function (pos, idx) {
      var egg = document.createElement("button");
      egg.type = "button";
      egg.className = "easter-hidden-egg";
      egg.textContent = "🥚";
      egg.title = "Hidden Maxi Golden Egg #" + (idx + 1);
      Object.keys(pos).forEach(function (k) { egg.style[k] = pos[k]; });
      egg.addEventListener("click", function () {
        if (egg.classList.contains("found")) return;
        egg.classList.add("found");
        easterFoundCount += 1;
        var r = egg.getBoundingClientRect();
        SFX.coin(true);
        spawnLaserSparks(r.left + 23, r.top + 23, 20);
        if (holidayBannerPill) {
          holidayBannerPill.textContent =
            easterFoundCount >= 5
              ? "🏆 ALL 5 GOLDEN EGGS FOUND!"
              : "🥚 " + easterFoundCount + " / 5 EGGS FOUND";
        }
        if (easterFoundCount >= 5) {
          showAchievement("GOLDEN EGG MASTER (5/5)!");
          spawnChoreographedFirework(fxW * 0.35, fxH * 0.3, "chrysanthemum", true);
          spawnChoreographedFirework(fxW * 0.65, fxH * 0.3, "star", false);
        }
      });
      holidayStage.appendChild(egg);
    });
  }

  // Summer Giant Bouncing Beach Balls
  function dropSummerBeachBalls(forceAudio) {
    if (prefersReducedMotion || activeHoliday !== "summer") return;
    HOLIDAY_SFX.beachBounce(Boolean(forceAudio));
    for (var i = 0; i < 6; i++) {
      pushFx({
        kind: "sprite",
        sprite: getEmojiSprite(i % 2 === 0 ? "🏐" : "🏖️"),
        x: fxW * (0.12 + i * 0.15),
        y: 80 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 9,
        vy: -3 - Math.random() * 5,
        g: 0.32,
        drag: 0.994,
        vrot: (Math.random() - 0.5) * 0.18,
        size: 48,
        life: 320,
        bounce: true,
        holidayTag: true,
      });
    }
    startFxLoop();
  }

  function applyHolidayTheme(key) {
    clearHolidayEngine();
    var resolved = key === "auto" ? detectHolidayForDate(new Date()) : key;
    activeHoliday = resolved;
    if (resolved === "default") return;

    document.body.setAttribute("data-holiday", resolved);

    // 1. Dynamic Logo Hats (Navbar + Compact Studio Banner)
    if (HOLIDAY_HATS[resolved]) {
      if (navHolidayHat) {
        navHolidayHat.innerHTML = HOLIDAY_HATS[resolved];
        navHolidayHat.classList.add("active");
      }
      if (heroHolidayHat) {
        heroHolidayHat.innerHTML = HOLIDAY_HATS[resolved];
        heroHolidayHat.classList.add("active");
      }
    }

    // 2. Maximalist Scenography, Hero Backdrops, Edge FX, Show Button & Canvas VFX
    if (resolved === "newyear") {
      if (holidayHeroBackdrop) {
        holidayHeroBackdrop.innerHTML =
          '<div class="ny-searchlight left"></div><div class="ny-searchlight right"></div>';
      }
      var updateNewYearPill = function () {
        if (!holidayBannerPill) return;
        var now = new Date();
        var m = now.getMonth() + 1;
        var d = now.getDate();
        if (m === 12 && d === 31) {
          var nextYear = now.getFullYear() + 1;
          var target = new Date(nextYear, 0, 1, 0, 0, 0).getTime();
          var diff = Math.max(0, Math.floor((target - now.getTime()) / 1000));
          var hh = String(Math.floor(diff / 3600)).padStart(2, "0");
          var mm = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
          var ss = String(diff % 60).padStart(2, "0");
          holidayBannerPill.textContent = "🎆 " + nextYear + " COUNTDOWN · " + hh + ":" + mm + ":" + ss;
        } else if (m === 1 && d <= 6) {
          holidayBannerPill.textContent = "🥂 HAPPY NEW YEAR " + now.getFullYear() + "!";
        } else {
          var yr = m === 12 ? now.getFullYear() + 1 : now.getFullYear();
          holidayBannerPill.textContent = "🥂 HAPPY NEW YEAR " + yr + "!";
        }
      };
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        updateNewYearPill();
        holidayIntervals.push(setInterval(updateNewYearPill, 1000));
      }
      setShowButton("🎆 LAUNCH GRAND FINALE!", function (force) {
        launchGrandFinaleVolley(force);
      });
      // Immediate welcome volley + big firework every 1.8s + Grand Finale every 12s + rising champagne bubbles
      holidayTimeouts.push(setTimeout(function () { launchFireworkRocket(fxW * 0.32, fxH * 0.24, "willow"); }, 450));
      holidayTimeouts.push(setTimeout(function () { launchFireworkRocket(fxW * 0.68, fxH * 0.2, "chrysanthemum"); }, 950));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchFireworkRocket(); }, 1800));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchGrandFinaleVolley(false); }, 12000));
      holidayIntervals.push(setInterval(function () {
        if (prefersReducedMotion || document.hidden) return;
        pushFx({
          kind: "glow",
          glowKey: "gold",
          color: "#ffd700",
          x: Math.random() * fxW,
          y: fxH + 10,
          vx: (Math.random() - 0.5) * 0.8,
          vy: -(1.4 + Math.random() * 1.4),
          g: 0,
          drag: 1,
          size: 16 + Math.random() * 12,
          life: 160,
          additive: true,
          holidayTag: true,
        });
        startFxLoop();
      }, 420));
      holidayClickHandler = function (e) {
        if (e.target && e.target.closest && e.target.closest("a, button, input, select, textarea, .lightbox, .slot-modal")) return;
        spawnChoreographedFirework(e.clientX, e.clientY, "", true);
      };
      document.addEventListener("click", holidayClickHandler);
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
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "❄️ MERRY CHRISTMAS SEASON";
      }
      setShowButton("🎅 CALL SANTA'S SLEIGH!", function (force) { launchSantaConvoy(force); });
      holidayIntervals.push(setInterval(spawnBlizzardFlake, 120));
      holidayTimeouts.push(setTimeout(function () { launchSantaConvoy(false); }, 1400));
      holidayIntervals.push(setInterval(function () { launchSantaConvoy(false); }, 14000));
    } else if (resolved === "halloween") {
      if (holidayLightsBar) {
        holidayLightsBar.classList.add("is-halloween");
        holidayLightsBar.innerHTML =
          '<div class="haunted-eyes"><span class="haunted-eye"><span class="haunted-pupil"></span></span><span class="haunted-eye"><span class="haunted-pupil"></span></span></div>';
      }
      if (holidayEdgeFx) {
        holidayEdgeFx.innerHTML =
          '<div class="lightning-flash"></div>' +
          '<div class="halloween-mist"></div>' +
          '<div class="corner-web tl">' + COBWEB_SVG + "</div>" +
          '<div class="corner-web tr">' + COBWEB_SVG + "</div>" +
          '<div class="corner-web bl">' + COBWEB_SVG + "</div>" +
          '<div class="corner-web br">' + COBWEB_SVG + "</div>" +
          '<div class="hanging-spider"><span class="spider-thread"></span><span class="spider-body">🕷️</span></div>';
      }
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "🎃 HAUNTED ARCADE WEEK";
      }
      setShowButton("🎃 SUMMON SPOOKY STORM!", function (force) { triggerHalloweenStorm(force); });
      // Cursor-tracking glowing eyes in header!
      holidayMoveHandler = function (e) {
        if (!holidayLightsBar) return;
        var pupils = holidayLightsBar.querySelectorAll(".haunted-pupil");
        var nx = Math.max(-1, Math.min(1, (e.clientX / Math.max(1, fxW) - 0.5) * 2));
        var ny = Math.max(-1, Math.min(1, (e.clientY / Math.max(1, fxH) - 0.25) * 2));
        pupils.forEach(function (pup) {
          pup.style.transform = "translate3d(" + (nx * 5).toFixed(1) + "px, " + (ny * 3).toFixed(1) + "px, 0px)";
        });
      };
      document.addEventListener("pointermove", holidayMoveHandler, { passive: true });
      holidayTimeouts.push(setTimeout(function () { triggerHalloweenStorm(false); }, 900));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) triggerHalloweenStorm(false); }, 11000));
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["🦇", "👻", "🎃"], false, { fleeCursor: true }); }, 750));
    } else if (resolved === "carnival") {
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "🎭 CARNIVAL ARCADE · POP BALLOONS!";
      }
      setShowButton("🎉 FIRE CONFETTI CANNONS!", function (force) { fireCarnivalCannons(force); });
      holidayTimeouts.push(setTimeout(function () { fireCarnivalCannons(false); }, 650));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) fireCarnivalCannons(false); }, 7500));
    } else if (resolved === "valentine") {
      if (holidayEdgeFx) {
        holidayEdgeFx.innerHTML = '<div class="valentine-edge-glow"></div>';
      }
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "💘 SARKY VALENTINE EDITION";
      }
      setShowButton("💘 LAUNCH SARKY CUPID!", function (force) { launchSarkyCupid(force); });
      holidayMoveHandler = function (e) {
        if (Math.random() > 0.35 || prefersReducedMotion) return;
        pushFx({
          kind: "sprite",
          sprite: getEmojiSprite("💘"),
          x: e.clientX + (Math.random() - 0.5) * 16,
          y: e.clientY + (Math.random() - 0.5) * 16,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -1.6 - Math.random() * 1.4,
          g: 0,
          drag: 0.96,
          size: 24,
          life: 36,
          holidayTag: true,
        });
        startFxLoop();
      };
      document.addEventListener("pointermove", holidayMoveHandler, { passive: true });
      holidayTimeouts.push(setTimeout(function () { launchSarkyCupid(false); }, 800));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchSarkyCupid(false); }, 11000));
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["💘", "💖", "💔"], true); }, 700));
    } else if (resolved === "stpatrick") {
      if (holidayHeroBackdrop) {
        holidayHeroBackdrop.innerHTML =
          '<svg class="stpat-rainbow-svg" viewBox="0 0 600 180" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M20 180 A280 165 0 0 1 580 180" stroke="#ff2a85" stroke-width="10"/>' +
          '<path d="M34 180 A266 153 0 0 1 566 180" stroke="#ff6b00" stroke-width="10"/>' +
          '<path d="M48 180 A252 141 0 0 1 552 180" stroke="#ffd700" stroke-width="10"/>' +
          '<path d="M62 180 A238 129 0 0 1 538 180" stroke="#00ff88" stroke-width="10"/>' +
          '<path d="M76 180 A224 117 0 0 1 524 180" stroke="#00f0ff" stroke-width="10"/>' +
          '<path d="M90 180 A210 105 0 0 1 510 180" stroke="#a855f7" stroke-width="10"/></svg>';
      }
      if (holidayEdgeFx) {
        holidayEdgeFx.innerHTML =
          '<div class="gold-pot-corner left">🪙🏺</div><div class="gold-pot-corner right">🏺🪙</div>';
      }
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "🍀 ST. PATRICK'S LUCKY ARCADE";
      }
      setShowButton("🍀 ERUPT GOLD POTS!", function (force) { eruptGoldPots(force); });
      holidayMoveHandler = function (e) {
        if (Math.random() > 0.4 || prefersReducedMotion) return;
        var k = Math.random() > 0.5 ? "emerald" : "gold";
        pushFx({
          kind: "glow",
          glowKey: k,
          color: GLOW_HEX[k],
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 1.8,
          vy: -0.8 + Math.random() * 1.6,
          size: 24,
          life: 26,
          additive: true,
          holidayTag: true,
        });
        startFxLoop();
      };
      document.addEventListener("pointermove", holidayMoveHandler, { passive: true });
      holidayTimeouts.push(setTimeout(function () { eruptGoldPots(false); }, 700));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) eruptGoldPots(false); }, 9000));
    } else if (resolved === "aprilfools") {
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "🤡 APRIL FOOLS CHAOS DAY";
      }
      setShowButton("🤡 UNLEASH APRIL CHAOS!", function (force) { launchAprilChaos(force); });
      startDvdBouncer();
      holidayTimeouts.push(setTimeout(function () { launchAprilChaos(false); }, 1200));
    } else if (resolved === "easter") {
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "🥚 0 / 5 EGGS FOUND";
      }
      setShowButton("🐣 SUMMON BUNNY PARADE!", function (force) { launchEasterBunnyParade(force); });
      spawnFiveEasterEggs();
      holidayTimeouts.push(setTimeout(function () { launchEasterBunnyParade(false); }, 900));
      holidayIntervals.push(setInterval(function () { if (!document.hidden) launchEasterBunnyParade(false); }, 14000));
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["🌸", "🌼", "🌷", "✨"], false); }, 700));
    } else if (resolved === "summer") {
      if (holidayHeroBackdrop) {
        holidayHeroBackdrop.innerHTML =
          '<svg class="summer-sun-svg" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd166"/><stop offset="55%" stop-color="#ff7b54"/><stop offset="100%" stop-color="#ff3e7f"/></linearGradient></defs>' +
          '<circle cx="110" cy="96" r="76" fill="url(#sunG)"/>' +
          '<rect x="20" y="92" width="180" height="5" fill="#120b15"/><rect x="20" y="106" width="180" height="7" fill="#120b15"/><rect x="20" y="122" width="180" height="9" fill="#120b15"/></svg>' +
          '<svg class="summer-palm left" viewBox="0 0 90 100" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M36 100 Q44 65 48 36" stroke="#ff3e7f" stroke-width="6" stroke-linecap="round"/><path d="M48 36 Q20 20 8 36 M48 36 Q26 10 18 14 M48 36 Q66 12 82 24 M48 36 Q72 28 84 46" stroke="#00e5ff" stroke-width="4" stroke-linecap="round"/></svg>' +
          '<svg class="summer-palm right" viewBox="0 0 90 100" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M36 100 Q44 65 48 36" stroke="#ff3e7f" stroke-width="6" stroke-linecap="round"/><path d="M48 36 Q20 20 8 36 M48 36 Q26 10 18 14 M48 36 Q66 12 82 24 M48 36 Q72 28 84 46" stroke="#00e5ff" stroke-width="4" stroke-linecap="round"/></svg>';
      }
      if (holidayEdgeFx) {
        holidayEdgeFx.innerHTML =
          '<div class="summer-waves-wrap">' +
          '<svg class="summer-wave w1" viewBox="0 0 1200 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 30 Q75 5 150 30 T300 30 T450 30 T600 30 T750 30 T900 30 T1050 30 T1200 30 L1200 60 L0 60 Z" fill="#00e5ff"/></svg>' +
          '<svg class="summer-wave w2" viewBox="0 0 1200 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 34 Q75 10 150 34 T300 34 T450 34 T600 34 T750 34 T900 34 T1050 34 T1200 34 L1200 60 L0 60 Z" fill="#ff3e7f"/></svg></div>';
      }
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "☀️ SYNTHWAVE BEACH PARTY";
      }
      setShowButton("☀️ DROP BEACH BALLS!", function (force) { dropSummerBeachBalls(force); });
      holidayTimeouts.push(setTimeout(function () { dropSummerBeachBalls(false); }, 800));
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["☀️", "🌴", "🫧", "✨"], true); }, 750));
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
