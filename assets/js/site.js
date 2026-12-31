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

  // =========================================================================
  // 3. Offscreen Emoji Sprite Cache + On-Demand 60fps Canvas (Max 55 Particles)
  // =========================================================================
  var fxCanvas = document.getElementById("fxCanvas");
  var fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
  var fxItems = [];
  var MAX_FX_PARTICLES = 85;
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

      if (p.kind === "rocket") {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        fxCtx.save();
        fxCtx.strokeStyle = p.color || "#ffd700";
        fxCtx.lineWidth = 2.6;
        fxCtx.beginPath();
        fxCtx.moveTo(p.x, p.y);
        fxCtx.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2);
        fxCtx.stroke();
        fxCtx.restore();
        if (p.y <= p.targetY || p.vy >= -0.8) {
          fxItems.splice(i, 1);
          spawnFireworkBurst(p.x, p.y, p.palette);
        }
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
      } else if (p.kind === "dot") {
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size, 0, Math.PI * 2);
        fxCtx.fill();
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

  function spawnLaserSparks(x, y, count) {
    if (prefersReducedMotion) return;
    var colors = ["#c8ff00", "#ff2a85", "#00f0ff", "#ffb800"];
    var n = count || 14;
    for (var i = 0; i < n; i++) {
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
        size: 4 + Math.random() * 3.5,
        life: 26 + Math.floor(Math.random() * 14),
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
        r: 10 + k * 12,
        vr: 8 + k * 3,
        color: color || "#c8ff00",
        life: 22 + k * 4,
        maxLife: 22 + k * 4,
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

  function spawnFireworkBurst(cx, cy, customPalette) {
    if (prefersReducedMotion) return;
    var palettes = [
      ["#ffd700", "#fff5b8", "#ff2a85", "#00f0ff"],
      ["#00f0ff", "#c8ff00", "#ffffff", "#7c3aed"],
      ["#ff2a85", "#ffd700", "#ff7b54", "#ffffff"],
    ];
    var colors = customPalette || palettes[Math.floor(Math.random() * palettes.length)];
    var count = 26;
    for (var i = 0; i < count; i++) {
      var ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      var spd = 2.6 + Math.random() * 5.2;
      pushFx({
        kind: "dot",
        color: colors[i % colors.length],
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        g: 0.085,
        drag: 0.965,
        rot: 0,
        vrot: 0,
        size: 2.2 + Math.random() * 2.1,
        life: 44 + Math.floor(Math.random() * 22),
        bounce: false,
      });
    }
    spawnShockwave(cx, cy, colors[0], 1);
    startFxLoop();
  }

  function launchFireworkRocket(targetX, targetY) {
    if (prefersReducedMotion) return;
    var x = typeof targetX === "number" ? targetX : fxW * (0.14 + Math.random() * 0.72);
    var ty = typeof targetY === "number" ? targetY : fxH * (0.14 + Math.random() * 0.36);
    pushFx({
      kind: "rocket",
      x: x + (Math.random() - 0.5) * 50,
      y: fxH + 10,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(9.5 + Math.random() * 3.5),
      targetY: ty,
      color: "#ffd700",
      life: 90,
    });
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
  var holidayLightsBar = document.getElementById("holidayLightsBar");
  var holidayStage = document.getElementById("holidayStage");
  var holidayThemeSelect = document.getElementById("holidayThemeSelect");

  var activeHoliday = "default";
  var holidayIntervals = [];
  var holidayTimeouts = [];
  var holidayClickHandler = null;
  var santaFlyRaf = null;
  var easterFoundCount = 0;

  function clearHolidayEngine() {
    holidayIntervals.forEach(function (id) { clearInterval(id); });
    holidayIntervals = [];
    holidayTimeouts.forEach(function (id) { clearTimeout(id); });
    holidayTimeouts = [];
    if (santaFlyRaf) {
      window.cancelAnimationFrame(santaFlyRaf);
      santaFlyRaf = null;
    }
    if (holidayClickHandler) {
      document.removeEventListener("click", holidayClickHandler);
      holidayClickHandler = null;
    }
    if (holidayStage) holidayStage.innerHTML = "";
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
      holidayBannerPill.onclick = null;
    }
    document.body.removeAttribute("data-holiday");
  }

  function spawnAmbientSprite(glyphs, fromBottom) {
    if (prefersReducedMotion || document.hidden) return;
    var g = glyphs[Math.floor(Math.random() * glyphs.length)];
    pushFx({
      kind: "sprite",
      sprite: getEmojiSprite(g),
      x: Math.random() * fxW,
      y: fromBottom ? fxH + 24 : -24,
      vx: (Math.random() - 0.5) * 1.4,
      vy: fromBottom ? -(1.4 + Math.random() * 1.8) : 1.3 + Math.random() * 1.8,
      g: 0,
      drag: 0.998,
      rot: (Math.random() - 0.5) * 0.6,
      vrot: (Math.random() - 0.5) * 0.04,
      size: 24 + Math.floor(Math.random() * 12),
      life: 240,
      bounce: false,
    });
    startFxLoop();
  }

  function spawnSnowflake() {
    if (prefersReducedMotion || document.hidden) return;
    var near = Math.random() > 0.45;
    pushFx({
      kind: "dot",
      color: near ? "rgba(255,255,255,0.88)" : "rgba(186,230,253,0.55)",
      x: Math.random() * fxW,
      y: -8,
      vx: (Math.random() - 0.5) * 0.7,
      vy: near ? 1.5 + Math.random() * 1.1 : 0.8 + Math.random() * 0.6,
      g: 0,
      drag: 1,
      rot: 0,
      vrot: 0,
      size: near ? 2.6 + Math.random() * 1.6 : 1.5 + Math.random() * 1.0,
      life: 360,
      bounce: false,
    });
    startFxLoop();
  }

  function launchSantaSleigh() {
    if (!holidayStage || prefersReducedMotion || document.hidden || activeHoliday !== "christmas") return;
    var existing = holidayStage.querySelector(".santa-sleigh-actor");
    if (existing) existing.remove();

    var sleigh = document.createElement("div");
    sleigh.className = "santa-sleigh-actor";
    sleigh.textContent = "🎅🛷🦌🦌";
    holidayStage.appendChild(sleigh);

    var startX = -260;
    var endX = fxW + 260;
    var startTs = performance.now();
    var duration = 6400;
    var droppedCount = 0;

    function dropGiftAt(gx, gy) {
      if (!holidayStage || activeHoliday !== "christmas") return;
      var gift = document.createElement("button");
      gift.type = "button";
      gift.className = "santa-gift-drop";
      gift.textContent = "🎁";
      gift.title = "Click to open Santa's gift!";
      gift.style.left = Math.round(gx) + "px";
      gift.style.top = Math.round(gy) + "px";
      holidayStage.appendChild(gift);

      var y = gy;
      var fallRaf = null;
      var caught = false;

      gift.addEventListener("click", function (e) {
        e.stopPropagation();
        caught = true;
        if (fallRaf) window.cancelAnimationFrame(fallRaf);
        var r = gift.getBoundingClientRect();
        gift.remove();
        SFX.coin(true);
        spawnConfettiBurst(r.left + r.width * 0.5, r.top + r.height * 0.5, 22);
        var treats = ["🍬", "🪙", "✨", "🍪"];
        for (var k = 0; k < 6; k++) {
          pushFx({
            kind: "sprite",
            sprite: getEmojiSprite(treats[k % treats.length]),
            x: r.left + r.width * 0.5,
            y: r.top + r.height * 0.5,
            vx: (Math.random() - 0.5) * 9,
            vy: -4 - Math.random() * 5,
            g: 0.34,
            drag: 0.98,
            rot: 0,
            vrot: (Math.random() - 0.5) * 0.2,
            size: 26,
            life: 80,
            bounce: false,
          });
        }
        startFxLoop();
      });

      function stepGift() {
        if (caught || activeHoliday !== "christmas") return;
        y += 2.3;
        gift.style.transform = "translate3d(0px, " + (y - gy).toFixed(1) + "px, 0px)";
        if (y < fxH + 40) {
          fallRaf = window.requestAnimationFrame(stepGift);
        } else {
          gift.remove();
        }
      }
      fallRaf = window.requestAnimationFrame(stepGift);
    }

    function stepSleigh(now) {
      if (activeHoliday !== "christmas") {
        sleigh.remove();
        return;
      }
      var p = (now - startTs) / duration;
      if (p >= 1) {
        sleigh.remove();
        santaFlyRaf = null;
        return;
      }
      var x = startX + (endX - startX) * p;
      var bob = Math.sin(p * Math.PI * 6) * 14;
      sleigh.style.transform = "translate3d(" + x.toFixed(1) + "px, " + bob.toFixed(1) + "px, 0px)";

      if (Math.random() < 0.38) {
        pushFx({
          kind: "dot",
          color: Math.random() > 0.5 ? "#ffd700" : "#ffffff",
          x: x + 18,
          y: 94 + bob,
          vx: -1.5,
          vy: 0.6 + Math.random(),
          g: 0.03,
          drag: 0.98,
          rot: 0,
          vrot: 0,
          size: 2.3,
          life: 32,
          bounce: false,
        });
        startFxLoop();
      }
      if ((droppedCount === 0 && p > 0.34) || (droppedCount === 1 && p > 0.66)) {
        droppedCount += 1;
        dropGiftAt(Math.max(40, Math.min(fxW - 60, x + 36)), 98 + bob);
      }
      santaFlyRaf = window.requestAnimationFrame(stepSleigh);
    }
    santaFlyRaf = window.requestAnimationFrame(stepSleigh);
  }

  function spawnEasterEggs() {
    if (!holidayStage) return;
    easterFoundCount = 0;
    var spots = [
      { left: "18px", top: "24%" },
      { right: "18px", top: "54%" },
      { left: "22px", bottom: "94px" },
    ];
    spots.forEach(function (pos, idx) {
      var egg = document.createElement("button");
      egg.type = "button";
      egg.className = "easter-hidden-egg";
      egg.textContent = "🥚";
      egg.title = "Hidden Golden Easter Egg #" + (idx + 1);
      Object.keys(pos).forEach(function (k) { egg.style[k] = pos[k]; });
      egg.addEventListener("click", function () {
        if (egg.classList.contains("found")) return;
        egg.classList.add("found");
        easterFoundCount += 1;
        var r = egg.getBoundingClientRect();
        SFX.coin(true);
        spawnConfettiBurst(r.left + 18, r.top + 18, 24);
        if (holidayBannerPill) {
          holidayBannerPill.textContent =
            easterFoundCount >= 3
              ? "🏆 EASTER HUNT COMPLETE (3 / 3)!"
              : "🐣 EASTER EGG HUNT: " + easterFoundCount + " / 3 FOUND";
        }
        if (easterFoundCount >= 3) {
          showAchievement("GOLDEN EGG HUNTER (3/3)");
        }
      });
      holidayStage.appendChild(egg);
    });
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

    // 2. Holiday-Specific Effects, Banner Pill & Interactions
    if (resolved === "newyear") {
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
          holidayBannerPill.textContent = "🥂 HAPPY NEW YEAR " + now.getFullYear() + "! · TAP FOR FIREWORKS";
        } else {
          var yr = m === 12 ? now.getFullYear() + 1 : now.getFullYear();
          holidayBannerPill.textContent = "🎆 HAPPY NEW YEAR " + yr + "! · TAP FOR FIREWORKS";
        }
      };
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        updateNewYearPill();
        holidayIntervals.push(setInterval(updateNewYearPill, 1000));
        holidayBannerPill.onclick = function () {
          SFX.win();
          launchFireworkRocket(fxW * 0.28, fxH * 0.22);
          holidayTimeouts.push(setTimeout(function () { launchFireworkRocket(fxW * 0.52, fxH * 0.18); }, 240));
          holidayTimeouts.push(setTimeout(function () { launchFireworkRocket(fxW * 0.76, fxH * 0.24); }, 480));
        };
      }
      // Initial welcome firework + calibrated ambient launches
      holidayTimeouts.push(setTimeout(function () { launchFireworkRocket(); }, 700));
      holidayIntervals.push(
        setInterval(function () {
          if (!document.hidden) launchFireworkRocket();
        }, 2600)
      );
      // Extra instant firework burst wherever you click on non-interactive background!
      holidayClickHandler = function (e) {
        if (e.target && e.target.closest && e.target.closest("a, button, input, select, textarea, .lightbox, .slot-modal")) return;
        spawnFireworkBurst(e.clientX, e.clientY);
        SFX.tick();
      };
      document.addEventListener("click", holidayClickHandler);
    } else if (resolved === "christmas") {
      if (holidayLightsBar) {
        holidayLightsBar.classList.add("is-christmas");
        var bulbs = "";
        for (var b = 0; b < 24; b++) bulbs += '<span class="xmas-bulb"></span>';
        holidayLightsBar.innerHTML = bulbs;
      }
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "🎅 MERRY CHRISTMAS · CALL SANTA'S SLEIGH";
        holidayBannerPill.onclick = function () {
          SFX.coin();
          launchSantaSleigh();
        };
      }
      holidayIntervals.push(setInterval(spawnSnowflake, 190));
      holidayTimeouts.push(setTimeout(launchSantaSleigh, 2200));
      holidayIntervals.push(setInterval(launchSantaSleigh, 22000));
    } else if (resolved === "halloween") {
      if (holidayLightsBar) {
        holidayLightsBar.classList.add("is-halloween");
        holidayLightsBar.innerHTML =
          '<svg class="halloween-web" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M80 0L0 0M80 0L12 36M80 0L38 64M80 0L80 80" stroke="#a855f7" stroke-width="1.4"/>' +
          '<path d="M62 0Q64 16 80 18M42 0Q46 32 80 38M22 0Q30 48 80 58" stroke="#ff6b00" stroke-width="1.2"/></svg>';
      }
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "🎃 SPOOKY ARCADE WEEK · CLICK FOR PUMPKINS";
        holidayBannerPill.onclick = function () {
          SFX.boing();
          spawnAmbientSprite(["🎃", "👻", "🦇"], false);
        };
      }
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["🦇", "👻", "🎃"], false); }, 1100));
      holidayClickHandler = function (e) {
        if (e.target && e.target.closest && e.target.closest("a, button, input, select, textarea")) return;
        pushFx({
          kind: "sprite",
          sprite: getEmojiSprite("🎃"),
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 10,
          vy: -8 - Math.random() * 4,
          g: 0.42,
          drag: 0.99,
          rot: 0,
          vrot: (Math.random() - 0.5) * 0.2,
          size: 36,
          life: 140,
          bounce: true,
        });
        startFxLoop();
        SFX.boing();
      };
      document.addEventListener("click", holidayClickHandler);
    } else if (resolved === "carnival") {
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "🎭 CARNIVAL ARCADE · POP CONFETTI";
        holidayBannerPill.onclick = function () {
          SFX.win();
          spawnConfettiBurst(fxW * 0.5, fxH * 0.3, 44);
        };
      }
      holidayIntervals.push(
        setInterval(function () {
          if (prefersReducedMotion || document.hidden) return;
          var cols = ["#ffe600", "#ff1e90", "#00f0ff", "#9d4edd", "#c8ff00"];
          pushFx({
            kind: "rect",
            color: cols[Math.floor(Math.random() * cols.length)],
            x: Math.random() * fxW,
            y: -12,
            vx: (Math.random() - 0.5) * 1.8,
            vy: 1.8 + Math.random() * 1.6,
            g: 0.01,
            drag: 0.995,
            rot: Math.random() * 6,
            vrot: (Math.random() - 0.5) * 0.14,
            w: 9,
            h: 5,
            size: 10,
            life: 240,
            bounce: false,
          });
          startFxLoop();
        }, 240)
      );
    } else if (resolved === "valentine") {
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "💘 SARKY VALENTINE · TAP FOR REALITY CHECK";
        var vIdx = 0;
        holidayBannerPill.onclick = function () {
          var line = SARKY_VALENTINE_QUIPS[vIdx % SARKY_VALENTINE_QUIPS.length];
          vIdx += 1;
          SFX.laser();
          showSpecificMascot("sarky", line, "💘 SARKY VALENTINE");
        };
      }
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["💘", "💖", "💔"], true); }, 950));
    } else if (resolved === "stpatrick") {
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "🍀 LUCKY ARCADE WEEK · TAP FOR GOLD";
        holidayBannerPill.onclick = function () {
          SFX.coin();
          spawnConfettiBurst(fxW * 0.5, fxH * 0.3, 32);
        };
      }
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["🍀", "🪙", "✨"], false); }, 900));
    } else if (resolved === "aprilfools") {
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "🤡 APRIL FOOLS CHAOS · DO NOT TRUST US";
        holidayBannerPill.onclick = function () {
          SFX.boing();
          spawnPhysicsFountain(fxW * 0.5, fxH * 0.4);
        };
      }
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["🍌", "🤡", "🐟"], false); }, 950));
    } else if (resolved === "easter") {
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "🐣 EASTER EGG HUNT: 0 / 3 FOUND";
        holidayBannerPill.onclick = function () { SFX.tick(); };
      }
      spawnEasterEggs();
    } else if (resolved === "summer") {
      if (holidayBannerPill) {
        holidayBannerPill.classList.add("active");
        holidayBannerPill.textContent = "☀️ SUMMER SYNTHWAVE VIBES · COOL OFF";
        holidayBannerPill.onclick = function () {
          SFX.coin();
          spawnShockwave(fxW * 0.5, fxH * 0.3, "#00e5ff", 3);
        };
      }
      holidayIntervals.push(setInterval(function () { spawnAmbientSprite(["☀️", "🫧", "🌴", "✨"], true); }, 980));
    }
  }

  // Always start in Auto (Live Calendar) on every page load
  if (holidayThemeSelect) {
    holidayThemeSelect.value = "auto";
    holidayThemeSelect.addEventListener("change", function () {
      var val = holidayThemeSelect.value || "auto";
      SFX.coin();
      applyHolidayTheme(val);
    });
  }
  applyHolidayTheme("auto");
})();
