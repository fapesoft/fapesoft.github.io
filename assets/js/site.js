/* ==========================================================================
   Fapesoft — Neo-Arcade / Cyber-Pop Chaos Engine (Phase 6 Ultra-Smooth)
   - Offscreen 48x48 Emoji Sprite Cache (ZERO fillText in 60fps loop!)
   - Strict 55-particle cap (FIFO recycle), DPR <= 1.25, on-demand RAF
   - IntersectionObserver auto-pause on off-screen animated strips
   - 12-App Multi-Mascot Talking Toast (36 quips, anti-repeat last 3, typewriter)
   - Live Chaos Lab (4 playable widgets) + Combo Meter + 8 Chaos/Boss Gags
   - Slot Machine, Banana Overlord Easter Egg, i18n, HD Lightbox, Netlify Forms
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
  // 2. Web Audio Procedural Synth (Zero MP3s + Dedicated DJ Pad Sounds)
  // =========================================================================
  var audioCtx = null;
  var sfxEnabled = true;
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
      g.gain.setValueAtTime(0.08, t);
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
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.04);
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
      g.gain.setValueAtTime(0.07, t);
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
      g.gain.setValueAtTime(0.12, t);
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
      var o = ctx.createOscillator();
      var lfo = ctx.createOscillator();
      var lfoGain = ctx.createGain();
      var g = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(155, t);
      o.frequency.exponentialRampToValueAtTime(48, t + 0.44);
      lfo.type = "square";
      lfo.frequency.setValueAtTime(28, t);
      lfoGain.gain.setValueAtTime(38, t);
      lfo.connect(lfoGain);
      lfoGain.connect(o.frequency);
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      o.connect(g);
      g.connect(ctx.destination);
      lfo.start(t);
      o.start(t);
      lfo.stop(t + 0.49);
      o.stop(t + 0.49);
    },
    airhorn: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      // Classic MLG triple-pulse detuned sawtooth airhorn!
      [0, 0.14, 0.28].forEach(function (offset, idx) {
        var dur = idx === 2 ? 0.45 : 0.1;
        [440, 554.37, 659.25].forEach(function (freq) {
          var o = ctx.createOscillator();
          var g = ctx.createGain();
          o.type = "sawtooth";
          o.frequency.setValueAtTime(freq * (1 + (Math.random() - 0.5) * 0.015), t + offset);
          g.gain.setValueAtTime(0.055, t + offset);
          g.gain.exponentialRampToValueAtTime(0.001, t + offset + dur);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(t + offset);
          o.stop(t + offset + dur + 0.02);
        });
      });
    },
    gasp: function (force) {
      var ctx = ensureAudio(force);
      if (!ctx) return;
      var t = ctx.currentTime;
      // Filtered noise intake + dramatic descending chord
      var bufSize = Math.floor(ctx.sampleRate * 0.35);
      var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      var ch = buf.getChannelData(0);
      for (var i = 0; i < bufSize; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var flt = ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.setValueAtTime(900, t);
      flt.frequency.exponentialRampToValueAtTime(2400, t + 0.25);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      src.connect(flt);
      flt.connect(g);
      g.connect(ctx.destination);
      src.start(t);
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
      g.gain.setValueAtTime(0.12, t);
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
        gb.gain.setValueAtTime(0.06, st);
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
          gl.gain.setValueAtTime(0.07, st);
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
        g.gain.setValueAtTime(0.06, t + i * 0.045);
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
        g.gain.setValueAtTime(0.08, t + i * 0.075);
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

  // Pre-warm common emoji sprites once at init
  ["🍌", "💨", "👑", "💀", "⚡", "🔥", "🎮", "🏆", "🪙", "✨"].forEach(getEmojiSprite);

  function pushFx(item) {
    if (fxItems.length >= MAX_FX_PARTICLES) {
      fxItems.shift();
    }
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

  function spawnShockwave(x, y, color) {
    if (prefersReducedMotion) return;
    [0, 1].forEach(function (k) {
      pushFx({
        kind: "ring",
        x: x,
        y: y,
        r: 12 + k * 14,
        vr: 9 + k * 3,
        color: color || "#c8ff00",
        life: 24,
        maxLife: 24,
      });
    });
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
  // 4. Multi-App Talking Mascot System (12 Real Apps, 36 Quips, Anti-Repeat 3)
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
  // 5. LIVE CHAOS LAB — 4 Playable Interactive Mini-Widgets
  // =========================================================================
  // Widget 1: YES OR NO Instant Dilemma Machine
  var DILEMMAS = [
    { q: "Would you give up music forever in exchange for $5,000,000?", yes: 27, yesTag: "Ice cold pragmatist.", noTag: "Certified vibe defender!" },
    { q: "Every time you sneeze, a loud air horn blasts — would you take $1,000,000?", yes: 74, yesTag: "Rich & permanently banned from libraries.", noTag: "Peaceful sinuses win." },
    { q: "Would you eat ONLY pizza for an entire year for free flights for life?", yes: 81, yesTag: "Carbs + passport stamps = elite combo.", noTag: "Your doctor applauds you." },
    { q: "Would you let an AI roast you live in front of 10,000 people for $50,000?", yes: 68, yesTag: "Emotional damage is temporary, $50K is forever.", noTag: "Protecting your Aura at all costs." },
    { q: "Would you speak only in movie quotes for 30 days for a brand-new supercar?", yes: 86, yesTag: "I'll be back... in a Lambo.", noTag: "Too much drama for you." },
    { q: "Would you give up your smartphone for 6 months to double your IQ?", yes: 44, yesTag: "Galaxy-brain monk mode!", noTag: "Scrolling addiction remains undefeated." },
    { q: "Would you live in a house made of glass for $2,000,000?", yes: 39, yesTag: "Hope you love cleaning windows.", noTag: "Privacy gang rises." },
    { q: "Would you teleport anywhere instantly, but always arrive with a random hat?", yes: 93, yesTag: "Free travel AND free drip!", noTag: "Seriously? Hats are awesome." },
    { q: "Would you read everyone's mind if you could never turn it off?", yes: 31, yesTag: "Ultimate Drama Dose unlocked.", noTag: "Smart move. Ignorance is bliss." },
    { q: "Would you fight 100 duck-sized horses instead of 1 horse-sized duck?", yes: 63, yesTag: "Tactical ankle-level combatant.", noTag: "Going straight for the boss fight!" },
    { q: "Would you delete all your social media forever for $250,000?", yes: 79, yesTag: "Inner peace + fat bank account.", noTag: "Doomscrolling is priceless." },
    { q: "Would you press a mystery button with a 90% chance of $1M and 10% chance of turning into a banana?", yes: 71, yesTag: "High-potassium gambler!", noTag: "Playing it safe today." },
    { q: "Would you have unlimited battery on your phone forever, or never hit a red traffic light again?", yes: 58, yesTag: "Green-wave speedrunner!", noTag: "Always 100% charged energy." },
    { q: "Would you trade 10 years of sleep to never need sleep again?", yes: 66, yesTag: "24/7 productivity goblin!", noTag: "Naps are sacred." },
    { q: "Would you only be able to whisper OR only be able to shout for a week for $20,000?", yes: 84, yesTag: "ASMR chaos champion.", noTag: "Normal indoor voice fan." },
    { q: "Would you time-travel 500 years into the future with no return ticket?", yes: 52, yesTag: "Sci-fi pioneer energy!", noTag: "2026 still has good memes." },
  ];

  var dilemmaIdx = Math.floor(Math.random() * DILEMMAS.length);
  var dilemmaQ = document.getElementById("dilemmaQuestion");
  var dilemmaWrap = document.getElementById("dilemmaResultWrap");
  var dilemmaBar = document.getElementById("dilemmaBar");
  var dilemmaText = document.getElementById("dilemmaResultText");
  var dilemmaYes = document.getElementById("dilemmaYes");
  var dilemmaNo = document.getElementById("dilemmaNo");
  var dilemmaNext = document.getElementById("dilemmaNext");

  function loadDilemma() {
    if (!dilemmaQ) return;
    dilemmaQ.textContent = DILEMMAS[dilemmaIdx].q;
    if (dilemmaWrap) dilemmaWrap.classList.remove("visible");
    if (dilemmaBar) dilemmaBar.style.width = "0%";
  }

  function voteDilemma(choice) {
    var d = DILEMMAS[dilemmaIdx];
    var pct = choice === "YES" ? d.yes : 100 - d.yes;
    var tag = choice === "YES" ? d.yesTag : d.noTag;
    if (dilemmaWrap) dilemmaWrap.classList.add("visible");
    if (dilemmaBar) {
      dilemmaBar.style.width = "0%";
      requestAnimationFrame(function () {
        dilemmaBar.style.width = pct + "%";
      });
    }
    if (dilemmaText) dilemmaText.textContent = pct + "% picked " + choice + " — " + tag;
    SFX.coin();
  }

  if (dilemmaQ) {
    loadDilemma();
    if (dilemmaYes) dilemmaYes.addEventListener("click", function () { voteDilemma("YES"); });
    if (dilemmaNo) dilemmaNo.addEventListener("click", function () { voteDilemma("NO"); });
    if (dilemmaNext) {
      dilemmaNext.addEventListener("click", function () {
        dilemmaIdx = (dilemmaIdx + 1) % DILEMMAS.length;
        SFX.tick();
        loadDilemma();
      });
    }
  }

  // Widget 2: BANANA DNA BIOMETRIC SCANNER
  var BANANA_VERDICTS = [
    { pct: 97.4, text: "97.4% Cavendish Banana — Stay away from smoothies." },
    { pct: 12.1, text: "12.1% Banana, 87.9% Pure Chaos Goblin." },
    { pct: 84.6, text: "84.6% Perfectly Ripe — Ideal for banana bread, terrible for stealth." },
    { pct: 63.8, text: "63.8% Radioactive Plantain — Handle with potassium-proof tongs." },
    { pct: 99.9, text: "99.9% SUPREME GOLDEN BANANA — Bow before your fruity majesty!" },
    { pct: 41.2, text: "41.2% Slightly Bruised Banana — Still funny at parties." },
    { pct: 77.7, text: "77.7% Lucky Tropical Fruit — Certified slippery personality." },
  ];
  var bananaScanBtn = document.getElementById("bananaScanBtn");
  var bananaPadText = document.getElementById("bananaPadText");
  var bananaWrap = document.getElementById("bananaResultWrap");
  var bananaBar = document.getElementById("bananaBar");
  var bananaText = document.getElementById("bananaResultText");
  var bananaScanning = false;

  if (bananaScanBtn) {
    bananaScanBtn.addEventListener("click", function () {
      if (bananaScanning) return;
      bananaScanning = true;
      bananaScanBtn.classList.add("scanning");
      if (bananaPadText) bananaPadText.textContent = "SCANNING POTASSIUM LEVELS...";
      if (bananaWrap) bananaWrap.classList.add("visible");
      if (bananaBar) bananaBar.style.width = "18%";
      if (bananaText) bananaText.textContent = "Analyzing tropical DNA markers...";
      SFX.glitch();
      setTimeout(function () {
        var v = BANANA_VERDICTS[Math.floor(Math.random() * BANANA_VERDICTS.length)];
        if (bananaBar) bananaBar.style.width = v.pct + "%";
        if (bananaText) bananaText.textContent = v.text;
        if (bananaPadText) bananaPadText.textContent = "SCAN AGAIN — TEST YOUR DNA";
        bananaScanBtn.classList.remove("scanning");
        bananaScanning = false;
        SFX.win();
      }, 780);
    });
  }

  // Widget 3: DRAMA & AURA ROAST DISPENSER
  var TRUTH_BOMBS = [
    { type: "aura", badge: "-50,000 AURA", pos: false, text: "You refreshed a website hoping your life decisions would auto-fix themselves.", url: "/app/aura_scan/", link: "Open Aura Scan →", src: "Aura Scan AI Verdict" },
    { type: "drama", badge: "DRAMA DOSE", pos: false, text: "People who say 'I hate drama' are always the executive producers of Season 4.", url: "/app/drama_dose/", link: "Open Drama Dose →", src: "Drama Dose Daily Quote" },
    { type: "aura", badge: "+99,999 AURA", pos: true, text: "Legendary Aura detected: You support indie game studios and have immaculate taste.", url: "/app/aura_scan/", link: "Open Aura Scan →", src: "Aura Scan AI Verdict" },
    { type: "drama", badge: "DRAMA DOSE", pos: false, text: "Stop giving Wi-Fi password energy to people who treat you like airplane mode.", url: "/app/drama_dose/", link: "Open Drama Dose →", src: "Drama Dose Daily Quote" },
    { type: "aura", badge: "-12,400 AURA", pos: false, text: "Your phone has 47 open tabs and zero plans to ever read any of them.", url: "/app/aura_scan/", link: "Open Aura Scan →", src: "Aura Scan AI Verdict" },
    { type: "drama", badge: "DRAMA DOSE", pos: true, text: "Be the plot twist they never saw coming — and bring popcorn.", url: "/app/drama_dose/", link: "Open Drama Dose →", src: "Drama Dose Daily Quote" },
  ];
  var truthIdx = 0;
  var truthBombBtn = document.getElementById("truthBombBtn");
  var truthScreen = document.getElementById("truthScreen");
  var truthBadge = document.getElementById("truthBadge");
  var truthQuote = document.getElementById("truthQuote");
  var truthAppLink = document.getElementById("truthAppLink");
  var truthSourceLabel = document.getElementById("truthSourceLabel");

  if (truthBombBtn) {
    truthBombBtn.addEventListener("click", function () {
      var item = TRUTH_BOMBS[truthIdx % TRUTH_BOMBS.length];
      truthIdx += 1;
      if (truthBadge) {
        truthBadge.textContent = item.badge;
        truthBadge.classList.toggle("positive", item.pos);
      }
      if (truthQuote) truthQuote.textContent = item.text;
      if (truthAppLink) {
        truthAppLink.href = item.url;
        truthAppLink.textContent = item.link;
      }
      if (truthSourceLabel) truthSourceLabel.textContent = item.src;
      if (truthScreen) {
        truthScreen.classList.add("flash-hit");
        setTimeout(function () { truthScreen.classList.remove("flash-hit"); }, 260);
      }
      SFX.laser();
    });
  }

  // Widget 4: PRANK DJ SOUNDBOARD MINI-PAD (forces audio unlock on explicit click!)
  document.querySelectorAll(".dj-pad").forEach(function (pad) {
    pad.addEventListener("click", function () {
      var kind = pad.getAttribute("data-sfx");
      pad.classList.add("lit");
      setTimeout(function () { pad.classList.remove("lit"); }, 240);

      var rect = pad.getBoundingClientRect();
      var cx = rect.left + rect.width * 0.5;
      var cy = rect.top + rect.height * 0.5;

      if (kind === "fart") {
        SFX.prankBass(true);
        spawnShockwave(cx, cy, "#c8ff00");
      } else if (kind === "airhorn") {
        SFX.airhorn(true);
        spawnShockwave(cx, cy, "#ff2a85");
      } else if (kind === "gasp") {
        SFX.gasp(true);
        spawnShockwave(cx, cy, "#00f0ff");
      } else {
        SFX.boing(true);
        spawnShockwave(cx, cy, "#ffb800");
      }
    });
  });

  // =========================================================================
  // 6. Chaos Button (⚠️ DO NOT PRESS) + Combo Meter + 8 Rotating/Boss Gags!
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
      if (comboMeter) {
        comboMeter.className = "combo-meter notranslate";
      }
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

      // Cycle all 8 gags cleanly on the first 8 clicks, then randomize!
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
        if (heroGlitch) heroGlitch.classList.add("glitch-active");
        showTalkingMascot();
        setTimeout(function () {
          document.body.classList.remove("seismic-shake");
          if (heroGlitch) heroGlitch.classList.remove("glitch-active");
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
  // 7. Arcade Slot Machine (🎰 FEELING LUCKY? SPIN AN APP)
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
  // 8. Secret Easter Egg (5 rapid logo clicks OR typing "banana")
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
  // 9. Dual-Level Multilingual Engine (Instant UI Dict + Headless Google Translate)
  // =========================================================================
  var UI_DICT = {
    en: {
      nav_home: "Home", nav_apps: "Apps", nav_contact: "Contact", nav_privacy: "Privacy",
      hero_badge: "Indie Arcade & Chaos Studio", hero_title_pre: "Playful Games & Chaotic Apps Crafted by",
      hero_lead: "Founded by Francesco Pelanda in Italy — crafting viral party games, mind-bending puzzles, savage AI roasts, hilarious soundboards, and zero-boring utilities for Android & iOS.",
      hero_explore: "Explore Live Apps", stat_apps: "Live Apps & Games", stat_eco: "Major Ecosystems (Android & iOS)",
      stat_free_val: "Free", stat_free: "Instant Play Experiences", spot_badge: "Featured Spotlight",
      spot_title: "Flagship Picks from the Studio", spot_sub: "Four standout hits across Android & iOS — Drama Dose, Yes or No, Are you a banana?, and Fart Sounds.",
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
      hero_explore: "Esplora le App Live", stat_apps: "App e Giochi Attivi", stat_eco: "Ecosistemi Principali (Android e iOS)",
      stat_free_val: "Gratis", stat_free: "Esperienze Immediate da Giocare", spot_badge: "In Evidenza",
      spot_title: "Le App di Punta dello Studio", spot_sub: "Quattro successi su Android e iOS — Drama Dose, Yes or No, Are you a banana? e Fart Sounds.",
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
      hero_explore: "Explorar Apps", stat_apps: "Apps y Juegos Activos", stat_eco: "Ecosistemas Principales (Android e iOS)",
      stat_free_val: "Gratis", stat_free: "Experiencias Listas para Jugar", spot_badge: "Destacados",
      spot_title: "Apps Estrella del Estudio", spot_sub: "Cuatro éxitos en Android e iOS — Drama Dose, Yes or No, Are you a banana? y Fart Sounds.",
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
      hero_explore: "Explorer les Apps", stat_apps: "Apps & Jeux Actifs", stat_eco: "Écosystèmes Majeurs (Android & iOS)",
      stat_free_val: "Gratuit", stat_free: "Expériences Instantanées", spot_badge: "À la Une",
      spot_title: "Sélection Phare du Studio", spot_sub: "Quatre succès phares sur Android et iOS — Drama Dose, Yes or No, Are you a banana? et Fart Sounds.",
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
      hero_explore: "Apps Entdecken", stat_apps: "Aktive Apps & Spiele", stat_eco: "Große Plattformen (Android & iOS)",
      stat_free_val: "Gratis", stat_free: "Sofort Spielbare Erlebnisse", spot_badge: "Highlights",
      spot_title: "Top-Empfehlungen aus dem Studio", spot_sub: "Vier Highlights auf Android & iOS — Drama Dose, Yes or No, Are you a banana? und Fart Sounds.",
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
      hero_explore: "Explorar Apps", stat_apps: "Apps e Jogos Ativos", stat_eco: "Ecossistemas Principais (Android e iOS)",
      stat_free_val: "Grátis", stat_free: "Experiências Prontas para Jogar", spot_badge: "Em Destaque",
      spot_title: "Destaques do Estúdio", spot_sub: "Quatro sucessos no Android e iOS — Drama Dose, Yes or No, Are you a banana? e Fart Sounds.",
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
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) el.setAttribute("placeholder", dict[key]);
    });
    document.querySelectorAll("[data-shots-count]").forEach(function (el) {
      el.textContent = el.getAttribute("data-shots-count") + " " + (dict.shots_unit || "shots");
    });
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
  }

  // =========================================================================
  // 10. Mobile Nav, GPU Scroll Progress Bar, Back-to-Top & Hero Counters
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
  // 11. Zero-Lag Holographic Foil 3D Tilt (Cached rect on pointerenter ONLY!)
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
              card.style.setProperty("--rx", (ny * -8).toFixed(2) + "deg");
              card.style.setProperty("--ry", (nx * 8).toFixed(2) + "deg");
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
  // 12. Filters, Search, Drag-to-Scroll Carousels, HD Lightbox & Netlify Forms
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
