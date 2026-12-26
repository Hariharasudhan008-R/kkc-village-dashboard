/* =========================================================
   🎬 VIDEO STYLE & LIVE ANIME CHARACTER PLAYER ENGINE
   Runs live, looping, video-style animated backgrounds behind
   the dashboard and inside the interactive Web-Player modal.
   Includes:
   - 5 Jujutsu Kaisen (Gojo, Fushiguro, Sukuna, Geto, Itadori)
   - 5 Naruto (Naruto, Kakashi, Itachi, Madara, Obito)
   - 2 Death Note (Light Yagami, Kira & Ryuk)
   - 1 Solo Leveling (Sung Jin-Woo — ARISE)
   - 5 Top Anime Characters (Levi, Tanjiro, Goku UI, Luffy G5, Ichigo)
   - 5 Original Cinematic Video Loop Styles
   ========================================================= */
(function () {
  const VIDEO_PRESETS = [
    {
      id: "none",
      cat: "off",
      series: "Default",
      name: "Off (Normal Background)",
      power: "Disable live video-style background animation",
      accent: "#64748b",
      bg: ["#050914", "#091326"]
    },
    // --- JUJUTSU KAISEN (5) ---
    {
      id: "jjk-gojo",
      cat: "jjk",
      series: "Jujutsu Kaisen",
      name: "Gojo Satoru",
      power: "Unlimited Void • Hollow Purple & Limitless Orbs",
      accent: "#38bdf8",
      bg: ["#04061a", "#120a33"]
    },
    {
      id: "jjk-fushiguro",
      cat: "jjk",
      series: "Jujutsu Kaisen",
      name: "Fushiguro (Ten Shadows)",
      power: "Chimera Shadow Garden • Liquid Ink & Emerald Slashes",
      accent: "#10b981",
      bg: ["#020a0d", "#071f1c"]
    },
    {
      id: "jjk-sukuna",
      cat: "jjk",
      series: "Jujutsu Kaisen",
      name: "Ryomen Sukuna",
      power: "Malevolent Shrine • Dismantle & Cleave Arcs",
      accent: "#ef4444",
      bg: ["#160205", "#2b050b"]
    },
    {
      id: "jjk-geto",
      cat: "jjk",
      series: "Jujutsu Kaisen",
      name: "Suguru Geto",
      power: "Cursed Spirit Manipulation • Swirling Dark Orbs",
      accent: "#a855f7",
      bg: ["#0b0416", "#1d092f"]
    },
    {
      id: "jjk-itadori",
      cat: "jjk",
      series: "Jujutsu Kaisen",
      name: "Yuji Itadori (Black Flash)",
      power: "Black Flash • Crimson-Black Lightning Shockwaves",
      accent: "#f43f5e",
      bg: ["#090205", "#1c070c"]
    },
    // --- NARUTO (5) ---
    {
      id: "naruto-uzumaki",
      cat: "naruto",
      series: "Naruto",
      name: "Naruto Uzumaki",
      power: "Kurama Chakra Mode • Rasengan Vortex & Embers",
      accent: "#fb923c",
      bg: ["#180902", "#2b1204"]
    },
    {
      id: "naruto-kakashi",
      cat: "naruto",
      series: "Naruto",
      name: "Kakashi Hatake",
      power: "Chidori • Electric Lightning Bolts & Spiral Eye",
      accent: "#60a5fa",
      bg: ["#030917", "#0b1e3d"]
    },
    {
      id: "naruto-itachi",
      cat: "naruto",
      series: "Naruto",
      name: "Itachi Uchiha",
      power: "Mangekyo Sharingan • Blood Moon Crows & Amaterasu",
      accent: "#dc2626",
      bg: ["#120204", "#24040a"]
    },
    {
      id: "naruto-madara",
      cat: "naruto",
      series: "Naruto",
      name: "Madara Uchiha",
      power: "Perfect Susanoo • Violet Waves & Falling Meteors",
      accent: "#8b5cf6",
      bg: ["#0b051a", "#1e0c36"]
    },
    {
      id: "naruto-obito",
      cat: "naruto",
      series: "Naruto",
      name: "Obito Uchiha",
      power: "Kamui Vortex • Swirling Dimensional Rift",
      accent: "#f97316",
      bg: ["#0d0407", "#1e0a12"]
    },
    // --- DEATH NOTE (2) ---
    {
      id: "dn-light",
      cat: "deathnote",
      series: "Death Note",
      name: "Light Yagami",
      power: "Death Note Pages • Golden Ink & Ticking Clock",
      accent: "#eab308",
      bg: ["#090807", "#19150e"]
    },
    {
      id: "dn-kira-ryuk",
      cat: "deathnote",
      series: "Death Note",
      name: "Kira & Ryuk (Shinigami)",
      power: "Shinigami Eyes • Crimson Mist & Falling Feathers",
      accent: "#dc2626",
      bg: ["#080203", "#1d0609"]
    },
    // --- SOLO LEVELING (1) ---
    {
      id: "sl-sungjinwoo",
      cat: "solo",
      series: "Solo Leveling",
      name: "Sung Jin-Woo",
      power: "Shadow Monarch • ARISE Mist & System Blue Rings",
      accent: "#7c3aed",
      bg: ["#040312", "#14092e"]
    },
    // --- TOP 5 BONUS ANIME CHARACTERS (5) ---
    {
      id: "top-levi",
      cat: "top5",
      series: "Attack on Titan",
      name: "Levi Ackerman",
      power: "ODM Gear • Emerald Flare & Steel Blade Streaks",
      accent: "#22c55e",
      bg: ["#040f0b", "#0d241c"]
    },
    {
      id: "top-tanjiro",
      cat: "top5",
      series: "Demon Slayer",
      name: "Tanjiro Kamado",
      power: "Hinokami Kagura • Fire & Water Breathing Ribbons",
      accent: "#f97316",
      bg: ["#070b18", "#240b05"]
    },
    {
      id: "top-goku",
      cat: "top5",
      series: "Dragon Ball",
      name: "Goku (Ultra Instinct)",
      power: "Mastered UI • Silver-Cyan God Aura Surge",
      accent: "#e0f2fe",
      bg: ["#050a18", "#10213d"]
    },
    {
      id: "top-luffy",
      cat: "top5",
      series: "One Piece",
      name: "Luffy (Gear 5)",
      power: "Sun God Nika • White Clouds & Golden Lightning",
      accent: "#fde047",
      bg: ["#0c1326", "#23193b"]
    },
    {
      id: "top-ichigo",
      cat: "top5",
      series: "Bleach",
      name: "Ichigo Kurosaki (Bankai)",
      power: "Getsuga Tensho • Crimson-Black Crescent Waves",
      accent: "#f43f5e",
      bg: ["#050206", "#1d060e"]
    },
    // --- 5 ORIGINAL CINEMATIC VIDEO LOOPS ---
    {
      id: "vid-aurora",
      cat: "video",
      series: "Cinematic Video",
      name: "Aurora Borealis Wave",
      power: "Flowing northern lights silk curtains & starlight",
      accent: "#2dd4bf",
      bg: ["#020b14", "#061d2e"]
    },
    {
      id: "vid-cyber-rain",
      cat: "video",
      series: "Cinematic Video",
      name: "Cyberpunk Neon Rain",
      power: "Glowing perspective grid & angled neon downpour",
      accent: "#ec4899",
      bg: ["#070416", "#1b082b"]
    },
    {
      id: "vid-nebula-warp",
      cat: "video",
      series: "Cinematic Video",
      name: "Cosmic Nebula Warp",
      power: "3D hyperspace starfield & glowing nebula clouds",
      accent: "#818cf8",
      bg: ["#030414", "#120a2c"]
    },
    {
      id: "vid-sakura",
      cat: "video",
      series: "Cinematic Video",
      name: "Sakura Moonlight Breeze",
      power: "Soft full-moon halo & drifting cherry blossoms",
      accent: "#f9a8d4",
      bg: ["#0c081a", "#21122e"]
    },
    {
      id: "vid-phoenix-fire",
      cat: "video",
      series: "Cinematic Video",
      name: "Golden Ember Phoenix",
      power: "Warm golden silk flames & floating cinema bokeh",
      accent: "#f59e0b",
      bg: ["#130602", "#2e1204"]
    }
  ];

  const CATEGORIES = [
    ["all", "All"],
    ["custom", "Uploaded Videos"],
    ["jjk", "Jujutsu Kaisen"],
    ["naruto", "Naruto"],
    ["deathnote", "Death Note"],
    ["solo", "Solo Leveling"],
    ["top5", "Top 5 Anime"],
    ["video", "Cinematic Video"]
  ];

  let runtimeDataOverride = null;

  function getMergedPresets() {
    const src = runtimeDataOverride || window.VILLAGE_DATA || {};
    const overrides = src.videoStyleOverrides && typeof src.videoStyleOverrides === "object" ? src.videoStyleOverrides : {};
    const customs = Array.isArray(src.customVideoStyles) ? src.customVideoStyles : [];

    const mergedBuiltins = VIDEO_PRESETS.map((p) => {
      const ov = overrides[p.id];
      if (!ov || typeof ov !== "object" || p.id === "none") return p;
      return {
        ...p,
        name: ov.name || p.name,
        series: ov.series || p.series,
        power: ov.power || p.power,
        accent: ov.accent || p.accent,
        cat: ov.cat || p.cat,
        videoUrl: ov.videoUrl || ""
      };
    });

    const normalizedCustoms = customs
      .filter((c) => c && c.id && c.name)
      .map((c) => ({
        id: String(c.id),
        cat: c.cat || "custom",
        series: c.series || "Custom Video",
        name: c.name,
        power: c.power || "Uploaded looping background video",
        accent: c.accent || "#22f3e8",
        bg: ["#050914", "#091326"],
        videoUrl: c.videoUrl || ""
      }));

    return [...mergedBuiltins, ...normalizedCustoms];
  }

  function getPreset(id) {
    return getMergedPresets().find((p) => p.id === id) || null;
  }

  const isAdminPage = document.body.classList.contains("admin-panel-body");
  const STORAGE_KEY = isAdminPage ? "kk_admin_video_style_prefs" : "kk_user_video_style_prefs";
  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function readSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }

  function writeSaved(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
  }

  function getPrefs() {
    const src = runtimeDataOverride || window.VILLAGE_DATA || {};
    const adminDef = src.controls || {};
    const saved = readSaved() || {};
    const styleId = getPreset(saved.videoStyle)
      ? saved.videoStyle
      : getPreset(adminDef.videoStyle)
        ? adminDef.videoStyle
        : "none";
    const opacity = Number.isFinite(Number(saved.opacity)) ? Math.max(0.2, Math.min(1, Number(saved.opacity))) : 0.88;
    const speed = Number.isFinite(Number(saved.speed)) ? Math.max(0.25, Math.min(2.5, Number(saved.speed))) : 1;
    return { videoStyle: styleId, opacity, speed };
  }

  function rand(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function drawBackdrop(ctx, w, h, colors, alpha) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(1, colors[1]);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  function drawOrb(ctx, x, y, r, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBolt(ctx, x1, y1, x2, y2, segs, jitter, color, width, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      const bx = x1 + (x2 - x1) * f + (Math.sin(i * 19.3 + performance.now() * 0.025) * jitter);
      const by = y1 + (y2 - y1) * f + (Math.cos(i * 23.7 + performance.now() * 0.028) * jitter);
      ctx.lineTo(bx, by);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCrow(ctx, x, y, size, flap, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#090206";
    ctx.fillStyle = "#180408";
    ctx.lineWidth = Math.max(1.5, size * 0.16);
    const wing = Math.sin(flap) * size * 0.55;
    ctx.beginPath();
    ctx.moveTo(-size, wing);
    ctx.quadraticCurveTo(-size * 0.35, -size * 0.45, 0, 0);
    ctx.quadraticCurveTo(size * 0.35, -size * 0.45, size, wing);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.28, size * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderFrame(ctx, w, h, presetId, t) {
    const preset = getPreset(presetId);
    if (!preset || presetId === "none") {
      ctx.clearRect(0, 0, w, h);
      return;
    }

    drawBackdrop(ctx, w, h, preset.bg, 1);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const minDim = Math.min(w, h);

    switch (presetId) {
      case "jjk-gojo": {
        // Unlimited Void starfield + orbiting Blue & Red merging into Hollow Purple
        drawOrb(ctx, cx, cy, minDim * 0.62, "rgba(139,92,246,0.28)", 0.9);
        const angle = t * 0.85;
        const dist = minDim * (0.22 + Math.sin(t * 0.6) * 0.08);
        const bx = cx + Math.cos(angle) * dist;
        const by = cy + Math.sin(angle) * dist * 0.52;
        const rx = cx - Math.cos(angle) * dist;
        const ry = cy - Math.sin(angle) * dist * 0.52;
        drawOrb(ctx, bx, by, minDim * 0.24, "rgba(56,189,248,0.68)", 0.95);
        drawOrb(ctx, rx, ry, minDim * 0.24, "rgba(244,63,94,0.62)", 0.92);
        const pulse = (Math.sin(t * 1.4) + 1) * 0.5;
        drawOrb(ctx, cx, cy, minDim * (0.14 + pulse * 0.12), "rgba(192,132,252,0.58)", 0.85);
        ctx.save();
        ctx.strokeStyle = "rgba(125,211,252,0.28)";
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 4; i++) {
          const r = ((t * 48 + i * (minDim * 0.2)) % (minDim * 0.85));
          ctx.globalAlpha = Math.max(0, 1 - r / (minDim * 0.85)) * 0.55;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        for (let i = 0; i < 55; i++) {
          const a = rand(i) * Math.PI * 2 + t * 0.12;
          const d = ((rand(i + 9) * minDim * 0.7 + t * (28 + rand(i + 3) * 40)) % (Math.max(w, h) * 0.75));
          ctx.fillStyle = i % 3 === 0 ? "#a5f3fc" : "#e9d5ff";
          ctx.globalAlpha = 0.25 + rand(i + 5) * 0.65;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.72, 1 + rand(i + 7) * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        break;
      }

      case "jjk-fushiguro": {
        // Ten Shadows liquid ink waves + emerald-silver streaks
        drawOrb(ctx, cx, h * 0.9, minDim * 0.7, "rgba(16,185,129,0.26)", 0.9);
        for (let layer = 0; layer < 4; layer++) {
          ctx.beginPath();
          ctx.moveTo(0, h);
          const baseH = h * (0.62 + layer * 0.08);
          for (let x = 0; x <= w; x += 28) {
            const y = baseH + Math.sin(x * 0.011 + t * (1.2 + layer * 0.35) + layer) * (20 + layer * 6);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fillStyle = layer % 2 === 0 ? "rgba(2,6,14,0.72)" : "rgba(6,78,59,0.34)";
          ctx.fill();
        }
        for (let i = 0; i < 24; i++) {
          const sx = ((rand(i) * w + t * (40 + rand(i + 2) * 45)) % (w + 160)) - 80;
          const sy = rand(i + 4) * h;
          ctx.strokeStyle = i % 3 === 0 ? "rgba(167,243,208,0.65)" : "rgba(16,185,129,0.5)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sx - 45, sy + 20);
          ctx.lineTo(sx + 45, sy - 20);
          ctx.stroke();
        }
        for (let i = 0; i < 32; i++) {
          const px = rand(i + 30) * w;
          const py = h - ((t * (38 + rand(i + 31) * 48) + rand(i + 32) * h) % h);
          ctx.fillStyle = i % 2 === 0 ? "rgba(52,211,153,0.7)" : "rgba(226,232,240,0.45)";
          ctx.beginPath();
          ctx.arc(px, py, 2 + rand(i + 33) * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case "jjk-sukuna": {
        // Malevolent Shrine crimson mist + diagonal Dismantle & Cleave slashes
        drawOrb(ctx, cx, cy, minDim * 0.65, "rgba(220,38,38,0.32)", 0.9);
        drawOrb(ctx, cx, h * 0.9, minDim * 0.55, "rgba(127,29,29,0.45)", 0.9);
        for (let i = 0; i < 11; i++) {
          const phase = (t * (1.6 + rand(i) * 0.9) + i * 0.43) % 2.4;
          if (phase > 1.0) continue;
          const alpha = Math.sin(phase * Math.PI);
          const x0 = rand(i + 10) * w;
          const y0 = rand(i + 20) * h;
          const ang = (i % 2 === 0 ? -0.58 : 0.62) + (rand(i + 3) - 0.5) * 0.35;
          const len = minDim * (0.38 + rand(i + 4) * 0.45);
          ctx.save();
          ctx.globalAlpha = alpha * 0.92;
          ctx.strokeStyle = i % 3 === 0 ? "#fecaca" : "#ef4444";
          ctx.shadowColor = "#dc2626";
          ctx.shadowBlur = 16;
          ctx.lineWidth = (1 - phase) * 4.5 + 1;
          ctx.beginPath();
          ctx.moveTo(x0 - Math.cos(ang) * len * 0.5, y0 - Math.sin(ang) * len * 0.5);
          ctx.lineTo(x0 + Math.cos(ang) * len * 0.5, y0 + Math.sin(ang) * len * 0.5);
          ctx.stroke();
          ctx.restore();
        }
        for (let i = 0; i < 36; i++) {
          const x = rand(i + 50) * w;
          const y = h - ((t * (55 + rand(i + 51) * 65) + rand(i + 52) * h) % h);
          ctx.fillStyle = "rgba(252,165,165,0.68)";
          ctx.beginPath();
          ctx.arc(x, y, 1.5 + rand(i + 53) * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case "jjk-geto": {
        // Swirling dark cursed spirit orbs + violet mist
        drawOrb(ctx, cx, cy, minDim * 0.65, "rgba(126,34,206,0.3)", 0.9);
        for (let i = 0; i < 28; i++) {
          const prog = t * (0.45 + rand(i) * 0.35) + i * 0.4;
          const ox = cx + Math.sin(prog) * (w * 0.42 * (0.4 + rand(i + 2) * 0.6));
          const oy = cy + Math.sin(prog * 2) * (h * 0.32 * (0.4 + rand(i + 5) * 0.6));
          const r = 10 + rand(i + 8) * 22;
          drawOrb(ctx, ox, oy, r * 2.1, "rgba(168,85,247,0.42)", 0.72);
          ctx.fillStyle = "rgba(9,4,18,0.86)";
          ctx.beginPath();
          ctx.arc(ox, oy, r * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(216,180,254,0.45)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        break;
      }

      case "jjk-itadori": {
        // Black Flash crimson-black jagged lightning + impact rings
        const flash = Math.pow((Math.sin(t * 2.8) + 1) * 0.5, 3);
        drawOrb(ctx, cx, cy, minDim * (0.3 + flash * 0.35), "rgba(244,63,94,0.48)", 0.9);
        if (flash > 0.25) {
          ctx.save();
          ctx.strokeStyle = "#fda4af";
          ctx.lineWidth = 2.5;
          ctx.globalAlpha = flash * 0.75;
          ctx.beginPath();
          ctx.arc(cx, cy, minDim * (0.1 + (1 - flash) * 0.55), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + t * 0.7;
          drawBolt(ctx, cx, cy, cx + Math.cos(ang) * minDim * 0.7, cy + Math.sin(ang) * minDim * 0.55, 9, 26, i % 2 === 0 ? "#ef4444" : "#090205", i % 2 === 0 ? 2.4 : 4.2, 0.82);
        }
        break;
      }

      case "naruto-uzumaki": {
        // Kurama golden-orange chakra aura + spinning Rasengan vortex
        drawOrb(ctx, cx, h * 0.85, minDim * 0.72, "rgba(251,146,60,0.4)", 0.9);
        drawOrb(ctx, cx, cy, minDim * 0.32, "rgba(56,189,248,0.42)", 0.9);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 2.6);
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.strokeStyle = i % 2 === 0 ? "rgba(125,211,252,0.58)" : "rgba(253,186,116,0.5)";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, minDim * 0.19, 0, Math.PI * 1.15);
          ctx.stroke();
        }
        ctx.restore();
        for (let i = 0; i < 42; i++) {
          const x = rand(i) * w + Math.sin(t * 2 + i) * 18;
          const y = h - ((t * (70 + rand(i + 4) * 65) + rand(i + 7) * h) % h);
          drawOrb(ctx, x, y, 8 + rand(i + 9) * 10, i % 3 === 0 ? "rgba(253,224,71,0.72)" : "rgba(249,115,22,0.7)", 0.85);
        }
        break;
      }

      case "naruto-kakashi": {
        // Chidori electric blue lightning arcs
        drawOrb(ctx, cx, cy, minDim * 0.56, "rgba(59,130,246,0.34)", 0.95);
        for (let i = 0; i < 7; i++) {
          const a = rand(i + Math.floor(t * 8)) * Math.PI * 2;
          const b = a + 0.8 + rand(i + 3) * 1.2;
          drawBolt(ctx, cx + Math.cos(a) * 35, cy + Math.sin(a) * 35, cx + Math.cos(b) * minDim * 0.72, cy + Math.sin(b) * minDim * 0.55, 8, 28, i % 2 === 0 ? "#93c5fd" : "#e0f2fe", 2.2, 0.88);
        }
        for (let i = 0; i < 30; i++) {
          ctx.fillStyle = "#bae6fd";
          ctx.globalAlpha = 0.3 + rand(i) * 0.6;
          ctx.beginPath();
          ctx.arc((rand(i + 1) * w + t * 90) % w, rand(i + 2) * h, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        break;
      }

      case "naruto-itachi": {
        // Blood moon + flying crimson crows + black Amaterasu flames
        drawOrb(ctx, w * 0.76, h * 0.28, minDim * 0.26, "rgba(220,38,38,0.68)", 0.95);
        ctx.save();
        ctx.fillStyle = "rgba(185,28,28,0.48)";
        ctx.beginPath();
        ctx.arc(w * 0.76, h * 0.28, minDim * 0.13, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        for (let i = 0; i < 12; i++) {
          const x = ((t * (75 + rand(i) * 55) + rand(i + 1) * w) % (w + 120)) - 60;
          const y = h * 0.15 + rand(i + 3) * h * 0.65 + Math.sin(t * 2 + i) * 24;
          drawCrow(ctx, x, y, 12 + rand(i + 5) * 14, t * 8 + i, 0.82);
        }
        for (let i = 0; i < 34; i++) {
          const x = rand(i + 20) * w;
          const y = h - ((t * (48 + rand(i + 21) * 45) + rand(i + 22) * h) % h);
          drawOrb(ctx, x, y, 10, "rgba(239,68,68,0.42)", 0.75);
          ctx.fillStyle = "#050102";
          ctx.beginPath();
          ctx.arc(x, y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case "naruto-madara": {
        // Susanoo violet armor waves + blazing meteor trails
        drawOrb(ctx, cx, cy, minDim * 0.7, "rgba(139,92,246,0.34)", 0.9);
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(167,139,250,${0.25 + i * 0.08})`;
          ctx.lineWidth = 3;
          for (let x = 0; x <= w; x += 24) {
            const y = h * (0.3 + i * 0.14) + Math.sin(x * 0.012 + t * 1.6 + i) * 28;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        for (let i = 0; i < 5; i++) {
          const p = (t * (0.45 + rand(i) * 0.35) + i * 0.25) % 1;
          const mx = w * (0.1 + rand(i + 9) * 0.9) - p * w * 0.45;
          const my = -40 + p * (h + 120);
          drawOrb(ctx, mx, my, 46, "rgba(249,115,22,0.7)", 0.85);
          ctx.strokeStyle = "rgba(254,215,170,0.65)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(mx + 68, my - 92);
          ctx.stroke();
        }
        break;
      }

      case "naruto-obito": {
        // Kamui concentric vortex distortion
        drawOrb(ctx, cx, cy, minDim * 0.62, "rgba(249,115,22,0.28)", 0.9);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.9);
        for (let i = 0; i < 10; i++) {
          ctx.rotate(Math.PI / 5);
          ctx.strokeStyle = i % 2 === 0 ? "rgba(239,68,68,0.52)" : "rgba(251,146,60,0.4)";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let s = 0; s < 32; s++) {
            const rad = s * minDim * 0.022;
            const ang = s * 0.22;
            const x = Math.cos(ang) * rad;
            const y = Math.sin(ang) * rad;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
        break;
      }

      case "dn-light": {
        // Drifting golden Death Note pages + subtle ticking clock rings
        drawOrb(ctx, cx, cy, minDim * 0.56, "rgba(234,179,8,0.18)", 0.9);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = "rgba(250,204,21,0.24)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, minDim * 0.34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(t * 0.35);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -minDim * 0.28);
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < 14; i++) {
          const px = ((rand(i) * w + t * 22) % (w + 60)) - 30;
          const py = ((t * (28 + rand(i + 2) * 26) + rand(i + 5) * h) % (h + 60)) - 30;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(t * 0.6 + i);
          ctx.fillStyle = "rgba(254,249,195,0.14)";
          ctx.strokeStyle = "rgba(234,179,8,0.4)";
          ctx.fillRect(-10, -14, 20, 28);
          ctx.strokeRect(-10, -14, 20, 28);
          ctx.restore();
        }
        break;
      }

      case "dn-kira-ryuk": {
        // Glowing Shinigami eyes + falling crimson & black feathers
        const eyeAlpha = 0.25 + (Math.sin(t * 1.1) + 1) * 0.32;
        drawOrb(ctx, cx - minDim * 0.14, h * 0.36, minDim * 0.08, "rgba(220,38,38,0.95)", eyeAlpha);
        drawOrb(ctx, cx + minDim * 0.14, h * 0.36, minDim * 0.08, "rgba(220,38,38,0.95)", eyeAlpha);
        for (let i = 0; i < 24; i++) {
          const fx = rand(i) * w + Math.sin(t * 1.1 + i) * 32;
          const fy = ((t * (32 + rand(i + 2) * 34) + rand(i + 4) * h) % (h + 60)) - 30;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(Math.sin(t + i) * 0.8 + 0.4);
          ctx.fillStyle = i % 3 === 0 ? "rgba(220,38,38,0.72)" : "rgba(15,15,20,0.86)";
          ctx.beginPath();
          ctx.ellipse(0, 0, 12, 3.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      }

      case "sl-sungjinwoo": {
        // Shadow Monarch ARISE rising violet wisps + System cyan HUD rings
        drawOrb(ctx, cx, h * 0.82, minDim * 0.72, "rgba(124,58,237,0.4)", 0.95);
        drawOrb(ctx, cx, cy, minDim * 0.38, "rgba(56,189,248,0.22)", 0.9);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = "rgba(56,189,248,0.34)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([12, 10]);
        ctx.rotate(t * 0.4);
        ctx.beginPath();
        ctx.arc(0, 0, minDim * 0.32, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(-t * 0.9);
        ctx.strokeStyle = "rgba(167,139,250,0.38)";
        ctx.beginPath();
        ctx.arc(0, 0, minDim * 0.22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < 42; i++) {
          const sx = rand(i) * w + Math.sin(t * 1.4 + i) * 14;
          const sy = h - ((t * (58 + rand(i + 1) * 58) + rand(i + 2) * h) % h);
          drawOrb(ctx, sx, sy, 14 + rand(i + 5) * 14, i % 3 === 0 ? "rgba(56,189,248,0.58)" : "rgba(139,92,246,0.62)", 0.85);
        }
        break;
      }

      case "top-levi": {
        // ODM Gear fast wire streaks + emerald flare smoke
        drawOrb(ctx, cx, h * 0.75, minDim * 0.65, "rgba(34,197,94,0.26)", 0.9);
        for (let i = 0; i < 16; i++) {
          const p = (t * (1.2 + rand(i) * 0.6) + i * 0.17) % 1;
          const x = -80 + p * (w + 220);
          const y = rand(i + 7) * h;
          ctx.strokeStyle = i % 3 === 0 ? "rgba(187,247,208,0.72)" : "rgba(148,163,184,0.45)";
          ctx.lineWidth = i % 3 === 0 ? 2 : 1.2;
          ctx.beginPath();
          ctx.moveTo(x - 130, y + 36);
          ctx.lineTo(x + 90, y - 24);
          ctx.stroke();
        }
        break;
      }

      case "top-tanjiro": {
        // Hinokami Kagura fire ribbon + Water Breathing azure wave
        for (let layer = 0; layer < 2; layer++) {
          ctx.beginPath();
          const col = layer === 0 ? "rgba(56,189,248,0.56)" : "rgba(249,115,22,0.58)";
          ctx.strokeStyle = col;
          ctx.lineWidth = 10;
          ctx.shadowColor = col;
          ctx.shadowBlur = 18;
          for (let x = 0; x <= w; x += 22) {
            const y = cy + Math.sin(x * 0.011 + t * (2.2 + layer * 0.6) + layer * Math.PI) * (minDim * 0.22);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
        for (let i = 0; i < 32; i++) {
          const x = rand(i) * w;
          const y = h - ((t * 62 + rand(i + 2) * h) % h);
          ctx.fillStyle = i % 2 === 0 ? "rgba(253,186,116,0.75)" : "rgba(125,211,252,0.72)";
          ctx.beginPath();
          ctx.arc(x, y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case "top-goku": {
        // Ultra Instinct silver-cyan rising god ki aura
        drawOrb(ctx, cx, h * 0.72, minDim * 0.72, "rgba(186,230,253,0.38)", 0.9);
        drawOrb(ctx, cx, cy, minDim * 0.36, "rgba(224,242,254,0.36)", 0.9);
        for (let i = 0; i < 48; i++) {
          const x = rand(i) * w + Math.sin(t * 2.4 + i) * 16;
          const y = h - ((t * (110 + rand(i + 2) * 100) + rand(i + 3) * h) % h);
          ctx.strokeStyle = i % 2 === 0 ? "rgba(224,242,254,0.68)" : "rgba(56,189,248,0.52)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 36);
          ctx.stroke();
        }
        break;
      }

      case "top-luffy": {
        // Gear 5 white freedom clouds + golden lightning
        for (let i = 0; i < 14; i++) {
          const cxCloud = ((rand(i) * w + t * 24) % (w + 180)) - 90;
          const cyCloud = h * (0.14 + rand(i + 5) * 0.72);
          drawOrb(ctx, cxCloud, cyCloud, 56 + rand(i + 9) * 40, "rgba(255,255,255,0.22)", 0.9);
        }
        if (Math.sin(t * 3.1) > 0.2) {
          drawBolt(ctx, w * 0.2, 0, w * 0.55, h * 0.85, 8, 32, "#fde047", 3, 0.82);
        }
        break;
      }

      case "top-ichigo": {
        // Getsuga Tensho crimson-black crescent waves
        drawOrb(ctx, cx, cy, minDim * 0.58, "rgba(244,63,94,0.28)", 0.9);
        for (let i = 0; i < 4; i++) {
          const p = (t * 0.65 + i * 0.25) % 1;
          const gx = -120 + p * (w + 260);
          ctx.save();
          ctx.translate(gx, cy + Math.sin(i * 2) * 35);
          ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9;
          ctx.strokeStyle = "#f43f5e";
          ctx.lineWidth = 10;
          ctx.shadowColor = "#e11d48";
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.arc(-40, 0, minDim * 0.34, -0.7, 0.7);
          ctx.stroke();
          ctx.strokeStyle = "#090205";
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case "vid-aurora": {
        // Smooth Aurora Borealis curtains
        const hues = ["rgba(45,212,191,0.38)", "rgba(56,189,248,0.32)", "rgba(167,139,250,0.32)"];
        hues.forEach((col, idx) => {
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 28) {
            const y = h * (0.28 + idx * 0.12) + Math.sin(x * 0.006 + t * (0.65 + idx * 0.2) + idx) * (minDim * 0.16);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          const g = ctx.createLinearGradient(0, h * 0.15, 0, h);
          g.addColorStop(0, col);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fill();
        });
        break;
      }

      case "vid-cyber-rain": {
        // Perspective neon horizon grid + rain streaks
        ctx.save();
        ctx.strokeStyle = "rgba(236,72,153,0.3)";
        ctx.lineWidth = 1.2;
        const horizon = h * 0.54;
        for (let i = -8; i <= 8; i++) {
          ctx.beginPath();
          ctx.moveTo(cx + i * 24, horizon);
          ctx.lineTo(cx + i * 165, h);
          ctx.stroke();
        }
        for (let i = 0; i < 8; i++) {
          const p = ((t * 0.55 + i / 8) % 1);
          const gy = horizon + p * p * (h - horizon);
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }
        ctx.restore();
        for (let i = 0; i < 55; i++) {
          const rx = rand(i) * w;
          const ry = ((t * (260 + rand(i + 1) * 180) + rand(i + 2) * h) % h);
          ctx.strokeStyle = i % 2 === 0 ? "rgba(34,243,232,0.58)" : "rgba(236,72,153,0.5)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 4, ry + 24);
          ctx.stroke();
        }
        break;
      }

      case "vid-nebula-warp": {
        // 3D hyperspace starfield + nebula clouds
        drawOrb(ctx, w * 0.3, h * 0.35, minDim * 0.52, "rgba(99,102,241,0.3)", 0.9);
        drawOrb(ctx, w * 0.72, h * 0.65, minDim * 0.48, "rgba(236,72,153,0.24)", 0.9);
        for (let i = 0; i < 72; i++) {
          const z = ((1 - ((t * (0.28 + rand(i) * 0.35) + rand(i + 3)) % 1)) * 0.96) + 0.04;
          const px = (rand(i + 1) - 0.5) * w / z + cx;
          const py = (rand(i + 2) - 0.5) * h / z + cy;
          const len = (1 - z) * 26 + 2;
          const ang = Math.atan2(py - cy, px - cx);
          ctx.strokeStyle = i % 3 === 0 ? "#a5f3fc" : "#e0e7ff";
          ctx.globalAlpha = Math.min(1, (1 - z) * 1.15);
          ctx.lineWidth = 1 + (1 - z) * 1.8;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - Math.cos(ang) * len, py - Math.sin(ang) * len);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        break;
      }

      case "vid-sakura": {
        // Full moon halo + tumbling sakura petals
        drawOrb(ctx, w * 0.78, h * 0.25, minDim * 0.28, "rgba(249,168,212,0.45)", 0.95);
        for (let i = 0; i < 38; i++) {
          const px = ((rand(i) * w + t * (28 + rand(i + 2) * 20) + Math.sin(t + i) * 24) % (w + 60)) - 30;
          const py = ((t * (30 + rand(i + 3) * 26) + rand(i + 4) * h) % (h + 60)) - 30;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(t * 1.2 + i);
          ctx.fillStyle = i % 2 === 0 ? "rgba(251,207,232,0.82)" : "rgba(244,114,182,0.68)";
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      }

      case "vid-phoenix-fire": {
        // Warm golden silk flames & floating cinema bokeh embers
        drawOrb(ctx, cx, h * 0.9, minDim * 0.75, "rgba(245,158,11,0.42)", 0.95);
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.strokeStyle = i === 0 ? "rgba(253,224,71,0.42)" : "rgba(249,115,22,0.38)";
          ctx.lineWidth = 8;
          for (let x = 0; x <= w; x += 26) {
            const y = h * (0.68 - i * 0.14) + Math.sin(x * 0.008 + t * (1.5 + i * 0.3) + i) * 32;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        for (let i = 0; i < 36; i++) {
          const bx = rand(i) * w + Math.sin(t * 0.9 + i) * 22;
          const by = h - ((t * (42 + rand(i + 1) * 50) + rand(i + 2) * h) % h);
          drawOrb(ctx, bx, by, 10 + rand(i + 3) * 18, "rgba(251,191,36,0.55)", 0.75);
        }
        break;
      }
    }
  }

  // --- Full-Screen Background Canvas & <video> Controller ---
  let bgCanvas = null;
  let bgCtx = null;
  let bgVideoEl = null;
  let bgRaf = null;
  let bgActiveId = "none";
  let bgSpeed = 1;
  let bgOpacity = 0.88;
  let bgPaused = false;
  let tAccum = 0;
  let lastTs = 0;
  let refreshModalUIFn = null;

  function ensureBgCanvas() {
    if (bgCanvas) return bgCanvas;
    bgCanvas = document.createElement("canvas");
    bgCanvas.id = "videoStyleCanvas";
    bgCanvas.setAttribute("aria-hidden", "true");
    document.body.prepend(bgCanvas);
    bgCtx = bgCanvas.getContext("2d");
    const isMobilePerf = () =>
      Boolean(window.KK_IS_MOBILE) ||
      window.innerWidth <= 900 ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
    const resize = () => {
      if (!bgCanvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobilePerf() ? 1 : 1.5);
      bgCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      bgCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (bgCtx) bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    return bgCanvas;
  }

  function ensureBgVideo() {
    if (bgVideoEl) return bgVideoEl;
    bgVideoEl = document.createElement("video");
    bgVideoEl.id = "videoStyleBgVideo";
    bgVideoEl.className = "video-style-bg-video";
    bgVideoEl.autoplay = true;
    bgVideoEl.loop = true;
    bgVideoEl.muted = true;
    bgVideoEl.playsInline = true;
    bgVideoEl.setAttribute("data-no-lightbox", "true");
    bgVideoEl.setAttribute("aria-hidden", "true");
    document.body.prepend(bgVideoEl);
    return bgVideoEl;
  }

  // Pause background loops cleanly when the tab is hidden to save battery/CPU
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (bgRaf) { cancelAnimationFrame(bgRaf); bgRaf = null; }
      if (bgVideoEl && !bgVideoEl.hidden) bgVideoEl.pause();
    } else if (bgActiveId !== "none" && !bgPaused) {
      const preset = getPreset(bgActiveId);
      if (preset?.videoUrl && bgVideoEl && !bgVideoEl.hidden) {
        bgVideoEl.play().catch(() => {});
      } else if (!bgRaf && !REDUCED_MOTION) {
        lastTs = 0;
        bgRaf = requestAnimationFrame(loopBg);
      }
    }
  });

  function loopBg(ts) {
    if (!lastTs) lastTs = ts;
    const isMob =
      Boolean(window.KK_IS_MOBILE) ||
      window.innerWidth <= 900 ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
    const elapsed = ts - lastTs;
    const preset = getPreset(bgActiveId);
    if (isMob && elapsed < 50 && bgActiveId !== "none" && !preset?.videoUrl && !REDUCED_MOTION) {
      bgRaf = requestAnimationFrame(loopBg);
      return;
    }
    const dt = Math.min(0.05, elapsed / 1000);
    lastTs = ts;
    if (!bgPaused && !document.hidden && bgActiveId !== "none" && !preset?.videoUrl && bgCtx) {
      tAccum += dt * bgSpeed;
      renderFrame(bgCtx, window.innerWidth, window.innerHeight, bgActiveId, tAccum);
    }
    if (bgActiveId !== "none" && !preset?.videoUrl && !REDUCED_MOTION) {
      bgRaf = requestAnimationFrame(loopBg);
    } else {
      bgRaf = null;
    }
  }

  function applyVideoStyle(prefs) {
    const preset = getPreset(prefs?.videoStyle);
    const styleId = preset ? preset.id : "none";
    bgActiveId = styleId;
    bgOpacity = Number.isFinite(Number(prefs?.opacity)) ? Math.max(0.2, Math.min(1, Number(prefs.opacity))) : 0.88;
    bgSpeed = Number.isFinite(Number(prefs?.speed)) ? Math.max(0.25, Math.min(2.5, Number(prefs.speed))) : 1;

    if (styleId === "none") {
      document.body.classList.remove("video-style-active");
      if (bgRaf) { cancelAnimationFrame(bgRaf); bgRaf = null; }
      if (bgCanvas && bgCtx) {
        bgCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        bgCanvas.style.opacity = "0";
      }
      if (bgVideoEl) {
        bgVideoEl.pause();
        bgVideoEl.hidden = true;
        bgVideoEl.removeAttribute("src");
        bgVideoEl.load();
      }
      return;
    }

    document.body.classList.add("video-style-active");
    if (preset.videoUrl) {
      if (bgRaf) { cancelAnimationFrame(bgRaf); bgRaf = null; }
      if (bgCanvas && bgCtx) {
        bgCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        bgCanvas.style.opacity = "0";
      }
      const vid = ensureBgVideo();
      vid.hidden = false;
      vid.style.opacity = String(bgOpacity);
      if (vid.getAttribute("data-src") !== preset.videoUrl) {
        vid.setAttribute("data-src", preset.videoUrl);
        vid.src = preset.videoUrl;
      }
      vid.playbackRate = bgSpeed;
      if (bgPaused) vid.pause();
      else vid.play().catch(() => {});
      return;
    }

    if (bgVideoEl) {
      bgVideoEl.pause();
      bgVideoEl.hidden = true;
    }
    const canvas = ensureBgCanvas();
    canvas.style.opacity = String(bgOpacity);
    if (bgCtx) renderFrame(bgCtx, window.innerWidth, window.innerHeight, bgActiveId, tAccum);
    if (!bgRaf && !REDUCED_MOTION) {
      lastTs = 0;
      bgRaf = requestAnimationFrame(loopBg);
    }
  }

  // --- Interactive Web-Player Modal (`🎬 Video Style`) ---
  function initVideoStudioModal() {
    const triggerBtn = document.getElementById(isAdminPage ? "adminOpenVideoStudioBtn" : "openVideoStudioBtn");
    if (!triggerBtn) return;

    const modal = document.createElement("div");
    modal.id = "videoStudioModal";
    modal.className = "style-studio-modal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Anime Video Style Studio");

    const backdrop = document.createElement("div");
    backdrop.className = "style-studio-backdrop";

    const card = document.createElement("div");
    card.className = "glass-5 style-studio-card liquid-studio-surface video-studio-card";

    const header = document.createElement("div");
    header.className = "style-studio-header";
    const title = document.createElement("h3");
    title.textContent = "🎬 Video Style — Live Anime Player";
    const headerActions = document.createElement("div");
    headerActions.style.display = "flex";
    headerActions.style.alignItems = "center";
    headerActions.style.gap = "8px";
    const headerToggleBtn = document.createElement("button");
    headerToggleBtn.type = "button";
    headerToggleBtn.className = "video-toggle-pill is-off";
    headerToggleBtn.textContent = "○ OFF";
    headerToggleBtn.title = "Toggle Video Style Background On / Off";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "delete-btn";
    closeBtn.textContent = "✕ Close";
    headerActions.append(headerToggleBtn, closeBtn);
    header.append(title, headerActions);

    // Web-Player Preview Shell
    const playerShell = document.createElement("div");
    playerShell.className = "video-player-shell";
    const playerCanvas = document.createElement("canvas");
    playerCanvas.className = "video-player-canvas";
    const playerCtx = playerCanvas.getContext("2d");
    const playerVideo = document.createElement("video");
    playerVideo.className = "video-player-video";
    playerVideo.autoplay = true;
    playerVideo.loop = true;
    playerVideo.muted = true;
    playerVideo.playsInline = true;
    playerVideo.setAttribute("data-no-lightbox", "true");
    playerVideo.hidden = true;

    const overlay = document.createElement("div");
    overlay.className = "video-player-overlay";
    const meta = document.createElement("div");
    meta.className = "video-player-meta";
    const badge = document.createElement("span");
    badge.className = "video-player-badge";
    const pName = document.createElement("strong");
    const pPower = document.createElement("span");
    meta.append(badge, pName, pPower);

    const controls = document.createElement("div");
    controls.className = "video-player-controls";
    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "glass-btn";
    prevBtn.textContent = "◀";
    prevBtn.title = "Previous";

    const playPauseBtn = document.createElement("button");
    playPauseBtn.type = "button";
    playPauseBtn.className = "glass-btn";
    playPauseBtn.textContent = "⏸ Pause";

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "glass-btn";
    nextBtn.textContent = "▶";
    nextBtn.title = "Next";

    const speedSel = document.createElement("select");
    speedSel.className = "glass-select";
    speedSel.setAttribute("aria-label", "Playback Speed");
    [["0.5", "0.5×"], ["1", "1×"], ["1.5", "1.5×"], ["2", "2×"]].forEach(([val, label]) => {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = label;
      speedSel.appendChild(opt);
    });

    const opWrap = document.createElement("label");
    opWrap.className = "video-player-opacity";
    opWrap.textContent = "BG";
    const opRange = document.createElement("input");
    opRange.type = "range";
    opRange.min = "0.2";
    opRange.max = "1";
    opRange.step = "0.05";
    opWrap.appendChild(opRange);

    const topHud = document.createElement("div");
    topHud.className = "video-player-top-hud";
    const liveChip = document.createElement("span");
    liveChip.className = "video-hud-chip";
    const liveDot = document.createElement("span");
    liveDot.className = "video-hud-dot";
    const liveText = document.createElement("span");
    liveText.textContent = "Live Preview";
    liveChip.append(liveDot, liveText);
    const indexChip = document.createElement("span");
    indexChip.className = "video-hud-chip";
    indexChip.textContent = "01 / 23";
    topHud.append(liveChip, indexChip);

    controls.append(prevBtn, playPauseBtn, nextBtn, speedSel, opWrap);
    overlay.append(meta, controls);
    playerShell.append(playerCanvas, playerVideo, topHud, overlay);

    // Filter Pills
    const filterRow = document.createElement("div");
    filterRow.className = "video-filter-row";
    let activeCat = "all";
    const filterButtons = CATEGORIES.map(([catId, label]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `video-filter-pill${catId === "all" ? " is-active" : ""}`;
      b.textContent = label;
      b.addEventListener("click", () => {
        activeCat = catId;
        filterButtons.forEach((btn, idx) => btn.classList.toggle("is-active", CATEGORIES[idx][0] === catId));
        renderGrid();
      });
      filterRow.appendChild(b);
      return b;
    });

    // Character / Video Grid
    const presetGrid = document.createElement("div");
    presetGrid.className = "video-preset-grid";

    // Footer
    const footer = document.createElement("div");
    footer.className = "video-studio-footer";
    const offBtn = document.createElement("button");
    offBtn.type = "button";
    offBtn.className = "glass-btn";
    offBtn.textContent = "⏹ Turn Off Video Background";
    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "neon-btn";
    doneBtn.textContent = "Done";
    footer.append(offBtn, doneBtn);

    card.append(header, playerShell, filterRow, presetGrid, footer);
    modal.append(backdrop, card);
    document.body.appendChild(modal);

    // Preview loop state
    let previewId = "jjk-gojo";
    let previewRaf = null;
    let previewLastTs = 0;
    let previewT = 0;

    function updateMeta(id) {
      const allPlayable = getMergedPresets().filter((p) => p.id !== "none");
      const preset = getPreset(id) || getPreset("jjk-gojo");
      const idx = Math.max(0, allPlayable.findIndex((p) => p.id === preset.id));
      badge.textContent = preset.series + (preset.videoUrl ? " • Uploaded Video" : "");
      pName.textContent = preset.name;
      pPower.textContent = preset.power;
      indexChip.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(allPlayable.length).padStart(2, "0")}`;
      playerShell.style.setProperty("--vp-current-accent", preset.accent || "#22f3e8");
      if (preset.videoUrl) {
        playerCanvas.hidden = true;
        playerVideo.hidden = false;
        if (playerVideo.getAttribute("data-src") !== preset.videoUrl) {
          playerVideo.setAttribute("data-src", preset.videoUrl);
          playerVideo.src = preset.videoUrl;
        }
        playerVideo.playbackRate = bgSpeed;
        if (bgPaused) playerVideo.pause();
        else playerVideo.play().catch(() => {});
      } else {
        playerVideo.pause();
        playerVideo.hidden = true;
        playerCanvas.hidden = false;
      }
    }

    function sizePreviewCanvas() {
      const rect = playerShell.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const pw = Math.max(240, Math.floor(rect.width));
      const ph = Math.max(150, Math.floor(rect.height));
      playerCanvas.width = Math.floor(pw * dpr);
      playerCanvas.height = Math.floor(ph * dpr);
      playerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { pw, ph };
    }

    function loopPreview(ts) {
      if (modal.hidden) { previewRaf = null; return; }
      if (!previewLastTs) previewLastTs = ts;
      const dt = Math.min(0.05, (ts - previewLastTs) / 1000);
      previewLastTs = ts;
      const preset = getPreset(previewId);
      if (!bgPaused && !document.hidden && !preset?.videoUrl) previewT += dt * bgSpeed;
      const rect = playerShell.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && !preset?.videoUrl) {
        renderFrame(playerCtx, rect.width, rect.height, previewId === "none" ? "jjk-gojo" : previewId, previewT);
      }
      previewRaf = requestAnimationFrame(loopPreview);
    }

    function selectPreset(id) {
      const cur = getPrefs();
      const next = { videoStyle: id, opacity: cur.opacity, speed: cur.speed };
      writeSaved(next);
      previewId = id === "none" ? "jjk-gojo" : id;
      updateMeta(previewId);
      applyVideoStyle(next);
      if (typeof syncToggleUI === "function") syncToggleUI();
      renderGrid();
    }

    function stepPreset(delta) {
      const playable = getMergedPresets().filter((p) => p.id !== "none");
      const idx = playable.findIndex((p) => p.id === previewId);
      const nextIdx = (idx + delta + playable.length) % playable.length;
      selectPreset(playable[nextIdx].id);
    }

    function renderGrid() {
      const curId = getPrefs().videoStyle;
      presetGrid.innerHTML = "";
      getMergedPresets().filter((p) => p.id !== "none" && (activeCat === "all" || p.cat === activeCat)).forEach((preset) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `video-preset-card${curId === preset.id ? " is-active" : ""}`;
        btn.style.setProperty("--vp-accent", preset.accent);

        const top = document.createElement("div");
        top.className = "video-preset-top";
        const series = document.createElement("span");
        series.className = "video-preset-series";
        series.textContent = preset.series;
        top.appendChild(series);

        if (curId === preset.id) {
          const live = document.createElement("span");
          live.className = "video-preset-live-dot";
          live.textContent = "● LIVE";
          top.appendChild(live);
        }

        const nameEl = document.createElement("strong");
        nameEl.textContent = preset.name;
        const powerEl = document.createElement("span");
        powerEl.className = "video-preset-power";
        powerEl.textContent = preset.power;

        btn.append(top, nameEl, powerEl);
        btn.addEventListener("click", () => selectPreset(preset.id));
        presetGrid.appendChild(btn);
      });
    }

    prevBtn.addEventListener("click", () => stepPreset(-1));
    nextBtn.addEventListener("click", () => stepPreset(1));
    playPauseBtn.addEventListener("click", () => {
      bgPaused = !bgPaused;
      playPauseBtn.textContent = bgPaused ? "▶ Play" : "⏸ Pause";
      if (!playerVideo.hidden) {
        if (bgPaused) playerVideo.pause();
        else playerVideo.play().catch(() => {});
      }
      if (bgVideoEl && !bgVideoEl.hidden) {
        if (bgPaused) bgVideoEl.pause();
        else bgVideoEl.play().catch(() => {});
      }
    });
    speedSel.addEventListener("change", () => {
      const cur = getPrefs();
      const next = { ...cur, speed: Number(speedSel.value) || 1 };
      writeSaved(next);
      applyVideoStyle(next);
      if (!playerVideo.hidden) playerVideo.playbackRate = next.speed;
    });
    opRange.addEventListener("input", () => {
      const cur = getPrefs();
      const next = { ...cur, opacity: Number(opRange.value) || 0.88 };
      writeSaved(next);
      applyVideoStyle(next);
    });
    function syncToggleUI() {
      const active = getPrefs().videoStyle !== "none";
      headerToggleBtn.textContent = active ? "● ON" : "○ OFF";
      headerToggleBtn.classList.toggle("is-on", active);
      headerToggleBtn.classList.toggle("is-off", !active);
      offBtn.textContent = active ? "⏹ Turn Off Video Background" : "▶ Turn On Video Background";
    }

    function toggleOnOff() {
      const active = getPrefs().videoStyle !== "none";
      if (active) {
        selectPreset("none");
      } else {
        selectPreset(previewId && previewId !== "none" ? previewId : "jjk-gojo");
      }
    }

    headerToggleBtn.addEventListener("click", toggleOnOff);
    offBtn.addEventListener("click", toggleOnOff);

    refreshModalUIFn = () => {
      syncToggleUI();
      if (!modal.hidden) {
        updateMeta(previewId);
        renderGrid();
      }
    };

    const close = () => {
      modal.hidden = true;
      playerVideo.pause();
      if (previewRaf) { cancelAnimationFrame(previewRaf); previewRaf = null; }
    };
    closeBtn.addEventListener("click", close);
    doneBtn.addEventListener("click", close);
    backdrop.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (modal.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") stepPreset(1);
      else if (e.key === "ArrowLeft") stepPreset(-1);
    });

    triggerBtn.addEventListener("click", () => {
      const cur = getPrefs();
      previewId = cur.videoStyle !== "none" ? cur.videoStyle : "jjk-gojo";
      speedSel.value = String(cur.speed);
      opRange.value = String(cur.opacity);
      syncToggleUI();
      updateMeta(previewId);
      renderGrid();
      modal.hidden = false;
      requestAnimationFrame(() => {
        sizePreviewCanvas();
        previewLastTs = 0;
        if (!previewRaf) previewRaf = requestAnimationFrame(loopPreview);
      });
    });

    window.addEventListener("resize", () => {
      if (!modal.hidden) sizePreviewCanvas();
    });
  }

  window.VideoStyleStudio = {
    VIDEO_PRESETS,
    CATEGORIES,
    getAllPresets: getMergedPresets,
    apply: applyVideoStyle,
    getPrefs,
    refresh(dataObj) {
      if (dataObj) runtimeDataOverride = dataObj;
      window.VideoStyleStudio.applyWithDefaults((runtimeDataOverride || window.VILLAGE_DATA)?.controls || {});
      if (refreshModalUIFn) refreshModalUIFn();
    },
    applyWithDefaults(adminControls) {
      if (adminControls?.enableVideoStyle === false) {
        applyVideoStyle({ videoStyle: "none", opacity: 0.88, speed: 1 });
        return;
      }
      const saved = readSaved();
      if (saved) {
        applyVideoStyle(getPrefs());
      } else {
        applyVideoStyle({
          videoStyle: adminControls?.videoStyle || "none",
          opacity: 0.88,
          speed: 1
        });
      }
    }
  };

  initVideoStudioModal();
  window.VideoStyleStudio.applyWithDefaults(window.VILLAGE_DATA?.controls || {});
})();
