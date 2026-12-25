/* =========================================================
   SHARED STYLE STUDIO, ANIMATION STUDIO & ANIME AURA ENGINE
   Works on BOTH Public Dashboard (index.html) & Admin Studio (admin.html).
   - 13 Card Visual Styles (incl. Lumina Glass, JJK, Naruto, Death Note, COTE)
   - 10 Animation Presets
   - 4 Signature Anime Aura Particle Engines (JJK, Naruto, Death Note, COTE)
   ========================================================= */
(function () {
  const CARD_STYLES = [
    ["glass", "💧 Liquid Glass (Default)"],
    ["classic", "🏛️ Classic (Normal Clean Card)"],
    ["lumina-glass", "✨ Lumina Glass (Custom Color)"],
    ["solid", "🧱 Elevated Solid"],
    ["outline", "⚡ Minimal Neon Outline"],
    ["soft", "☁️ Soft Pill Depth"],
    ["cyber-grid", "🔷 Cyber Hologram Grid"],
    ["frosted-aurora", "🌌 Frosted Aurora"],
    ["mirror-chrome", "🪩 Liquid Mirror Chrome"],
    ["brutalist", "⬛ Neo-Brutalist Bold"],
    ["jjk-cursed", "🔮 Jujutsu Kaisen (Cursed Energy)"],
    ["naruto-chakra", "🌀 Naruto (Chakra & Rasengan)"],
    ["deathnote-shinigami", "📓 Death Note (Shinigami Noir)"],
    ["cote-elite", "♟️ Classroom of the Elite (Cold Glass)"],
    ["solo-monarch", "🗡️ Solo Leveling (Shadow Monarch)"],
    ["sukuna-shrine", "🔥 Sukuna (Malevolent Shrine)"],
    ["gojo-void", "♾️ Gojo (Unlimited Void)"]
  ];

  const MOTION_MODES = [
    ["smooth", "Smooth 60fps (Default)", "Balanced fluid transitions"],
    ["classic", "🏛️ Classic (Normal Clean)", "Standard clean web transition"],
    ["snappy", "Snappy Fast", "Ultra-crisp instant switching"],
    ["elastic-bounce", "Elastic Bounce", "Playful spring pop-in"],
    ["glitch-cyber", "Cyber Pulse / Glitch", "Electric quick-shift reveal"],
    ["cinematic-fade", "Cinematic Slow Glide", "Dramatic slow rise fade"],
    ["jjk-domain", "🔮 JJK Domain Expansion", "Violet-cyan cursed aura pulse"],
    ["naruto-rasengan", "🌀 Naruto Chakra Surge", "Blazing orange & blue chakra pulse"],
    ["deathnote-ink", "📓 Death Note Ink Reveal", "Dark obsidian crimson ink fade"],
    ["cote-chess", "♟️ COTE Tactical Slide", "Cold razor-sharp elite slide"],
    ["solo-arise", "🗡️ Solo Leveling ARISE", "Shadow Monarch upward emerge"],
    ["sukuna-cleave", "🔥 Sukuna Dismantle & Cleave", "Sharp diagonal shrine slash"],
    ["gojo-infinity", "♾️ Gojo Unlimited Void", "Limitless cosmic spatial pulse"],
    ["off", "Minimal / No Motion", "Turn off movement effects"]
  ];

  const ANIME_EFFECTS = [
    ["none", "None (Off)", "No background aura particles"],
    ["jjk-cursed", "🔮 Jujutsu Kaisen", "Domain rings + rising purple/cyan sparks"],
    ["naruto-chakra", "🌀 Naruto", "Swirling Rasengan vortex + orange embers"],
    ["deathnote-feathers", "📓 Death Note", "Drifting dark & crimson feathers"],
    ["cote-ice", "♟️ Classroom of the Elite", "Cold silver dust & subtle tactical glint"],
    ["solo-shadows", "🗡️ Solo Leveling (ARISE)", "Shadow Monarch wisps & System blue aura"],
    ["sukuna-slashes", "🔥 Sukuna (Malevolent Shrine)", "Dismantle & Cleave crimson slash arcs"],
    ["gojo-limitless", "♾️ Gojo (Limitless Void)", "Blue + Red Hollow Purple orbiting energy"]
  ];

  const ANIME_COMBOS = [
    {
      label: "🏛️ Classic — Clean & Normal",
      desc: "Standard crisp cards + normal transitions + no particles",
      cardStyle: "classic",
      motionMode: "classic",
      animeEffect: "none",
      accentColor: "#2563eb"
    },
    {
      label: "🗡️ Solo Leveling — ARISE",
      desc: "Shadow Monarch obsidian + ARISE rise + shadow wisps",
      cardStyle: "solo-monarch",
      motionMode: "solo-arise",
      animeEffect: "solo-shadows",
      accentColor: "#7c3aed"
    },
    {
      label: "🔥 Sukuna — Malevolent Shrine",
      desc: "Crimson void + Cleave slash + Dismantle arcs",
      cardStyle: "sukuna-shrine",
      motionMode: "sukuna-cleave",
      animeEffect: "sukuna-slashes",
      accentColor: "#dc2626"
    },
    {
      label: "♾️ Gojo — Unlimited Void",
      desc: "Limitless prism + Void expansion + Hollow Purple",
      cardStyle: "gojo-void",
      motionMode: "gojo-infinity",
      animeEffect: "gojo-limitless",
      accentColor: "#38bdf8"
    },
    {
      label: "🔮 Jujutsu Kaisen",
      desc: "Cursed Energy cards + Domain pulse + violet sparks",
      cardStyle: "jjk-cursed",
      motionMode: "jjk-domain",
      animeEffect: "jjk-cursed",
      accentColor: "#a855f7"
    },
    {
      label: "🌀 Naruto",
      desc: "Chakra cards + Rasengan vortex + golden embers",
      cardStyle: "naruto-chakra",
      motionMode: "naruto-rasengan",
      animeEffect: "naruto-chakra",
      accentColor: "#fb923c"
    },
    {
      label: "📓 Death Note",
      desc: "Shinigami noir + Ink reveal + crimson feathers",
      cardStyle: "deathnote-shinigami",
      motionMode: "deathnote-ink",
      animeEffect: "deathnote-feathers",
      accentColor: "#dc2626"
    },
    {
      label: "♟️ Classroom of the Elite",
      desc: "Cold elite glass + Tactical slide + silver glint",
      cardStyle: "cote-elite",
      motionMode: "cote-chess",
      animeEffect: "cote-ice",
      accentColor: "#38bdf8"
    }
  ];

  const CORNER_STYLES = [
    ["rounded", "Rounded (Default)"],
    ["sharp", "Sharp Modern (8px)"],
    ["pill", "Extra Soft (32px)"]
  ];

  const DENSITY_MODES = [
    ["comfortable", "Comfortable"],
    ["compact", "Compact"],
    ["spacious", "Spacious"]
  ];

  const ALL_CARD_CLASSES = CARD_STYLES.map(([id]) => `card-${id}`).filter((c) => c !== "card-glass");
  const ALL_MOTION_CLASSES = MOTION_MODES.map(([id]) => `motion-${id}`).filter((c) => c !== "motion-smooth");
  const ALL_ANIME_CLASSES = ANIME_EFFECTS.map(([id]) => `anime-${id}`).filter((c) => c !== "anime-none");
  const ALL_CORNER_CLASSES = CORNER_STYLES.map(([id]) => `corner-${id}`).filter((c) => c !== "corner-rounded");
  const ALL_DENSITY_CLASSES = DENSITY_MODES.map(([id]) => `density-${id}`).filter((c) => c !== "density-comfortable");

  const isAdminPage = document.body.classList.contains("admin-panel-body");
  const STORAGE_KEY = isAdminPage ? "kk_admin_style_prefs" : "kk_user_style_prefs";

  let animeCleanup = null;
  let syncModalUIs = [];

  function readSavedPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }

  function writeSavedPrefs(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
  }

  function clearSavedPrefs() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  function getEffectivePrefs() {
    const adminDef = window.VILLAGE_DATA?.controls || {};
    const saved = readSavedPrefs() || {};
    return {
      cardStyle: saved.cardStyle || adminDef.cardStyle || "glass",
      motionMode: saved.motionMode || adminDef.motionMode || "smooth",
      animeEffect: saved.animeEffect || adminDef.animeEffect || "none",
      cornerStyle: saved.cornerStyle || adminDef.cornerStyle || "rounded",
      densityMode: saved.densityMode || adminDef.densityMode || "comfortable",
      accentColor: saved.accentColor || adminDef.accentColor || "#22f3e8"
    };
  }

  function updatePref(key, val) {
    const current = readSavedPrefs() || getEffectivePrefs();
    current[key] = val;
    writeSavedPrefs(current);
    applyStylePrefs(current);
    syncModalUIs.forEach((fn) => fn(current));
  }

  function applyCombo(combo) {
    const current = readSavedPrefs() || getEffectivePrefs();
    const next = {
      ...current,
      cardStyle: combo.cardStyle,
      motionMode: combo.motionMode,
      animeEffect: combo.animeEffect,
      accentColor: combo.accentColor
    };
    writeSavedPrefs(next);
    applyStylePrefs(next);
    syncModalUIs.forEach((fn) => fn(next));
  }

  function mountAnimeCanvas(effectId) {
    if (typeof animeCleanup === "function") {
      animeCleanup();
      animeCleanup = null;
    }
    document.body.classList.remove(...ALL_ANIME_CLASSES);
    if (!effectId || effectId === "none") return;

    document.body.classList.add(`anime-${effectId}`);
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const canvas = document.createElement("canvas");
    canvas.className = "anime-aura-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      canvas.remove();
      return;
    }

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTime = performance.now();
    let ringPhase = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const count = width < 640 ? 24 : 40;
    const particles = Array.from({ length: count }, () => spawnParticle(effectId, width, height, true));

    function spawnParticle(mode, w, h, randomY) {
      if (mode === "jjk-cursed") {
        const colors = ["#38bdf8", "#a855f7", "#22d3ee", "#7c3aed"];
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : h + 14,
          vx: (Math.random() - 0.5) * 0.55,
          vy: -(0.6 + Math.random() * 1.25),
          r: 2 + Math.random() * 4.2,
          alpha: 0.35 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
      }
      if (mode === "naruto-chakra") {
        const colors = ["#fb923c", "#facc15", "#f97316", "#38bdf8"];
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : h + 14,
          vx: (Math.random() - 0.5) * 0.95,
          vy: -(0.75 + Math.random() * 1.4),
          r: 1.8 + Math.random() * 3.6,
          alpha: 0.42 + Math.random() * 0.52,
          phase: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
      }
      if (mode === "cote-ice") {
        const colors = ["#e2e8f0", "#7dd3fc", "#94a3b8", "#f87171"];
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : -12,
          vx: (Math.random() - 0.5) * 0.3,
          vy: 0.25 + Math.random() * 0.5,
          r: 1.8 + Math.random() * 2.8,
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.025,
          alpha: 0.28 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
      }
      if (mode === "solo-shadows") {
        const colors = ["#7c3aed", "#a855f7", "#38bdf8", "#4c1d95"];
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : h + 16,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -(0.85 + Math.random() * 1.45),
          r: 2.5 + Math.random() * 4.8,
          alpha: 0.38 + Math.random() * 0.52,
          phase: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
      }
      if (mode === "sukuna-slashes") {
        const colors = ["#dc2626", "#ef4444", "#fb7185", "#991b1b"];
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : h + 14,
          vx: (Math.random() - 0.5) * 1.2,
          vy: -(0.7 + Math.random() * 1.3),
          r: 1.8 + Math.random() * 3.0,
          alpha: 0.4 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
      }
      if (mode === "gojo-limitless") {
        const colors = ["#38bdf8", "#a855f7", "#e0f2fe", "#c084fc"];
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : Math.random() * h,
          vx: (Math.random() - 0.5) * 0.32,
          vy: (Math.random() - 0.5) * 0.32,
          r: 1.5 + Math.random() * 2.8,
          alpha: 0.4 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
      }
      // deathnote-feathers
      const colors = ["#dc2626", "#1f2937", "#991b1b", "#4b5563"];
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -16,
        vx: (Math.random() - 0.35) * 0.6,
        vy: 0.45 + Math.random() * 0.85,
        r: 4 + Math.random() * 5.2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.04,
        alpha: 0.38 + Math.random() * 0.46,
        phase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    }

    function drawSignatureBackground(dt) {
      ringPhase += 0.015 * dt;
      if (effectId === "jjk-cursed") {
        // Subtle expanding Domain Expansion ring waves
        for (let k = 0; k < 2; k++) {
          const p = (ringPhase + k * 0.5) % 1;
          const rad = 60 + p * Math.min(width, height) * 0.52;
          ctx.save();
          ctx.globalAlpha = (1 - p) * 0.22;
          ctx.strokeStyle = k === 0 ? "#a855f7" : "#22d3ee";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(width * 0.5, height * 0.45, rad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (effectId === "naruto-chakra") {
        // Swirling Rasengan chakra rings in the corner aura
        const cx = width * 0.86;
        const cy = height * 0.2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ringPhase * 4.2);
        ctx.globalAlpha = 0.24;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.2;
        for (let arm = 0; arm < 3; arm++) {
          ctx.beginPath();
          ctx.arc(0, 0, 32 + arm * 14, arm * 1.1, arm * 1.1 + Math.PI * 1.25);
          ctx.stroke();
        }
        ctx.restore();
      } else if (effectId === "cote-ice") {
        // Calm horizontal tactical glint sweep
        const scanY = ((ringPhase * 0.35) % 1) * height;
        ctx.save();
        ctx.globalAlpha = 0.08;
        const grad = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 18);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(0.5, "#7dd3fc");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(0, scanY - 18, width, 36);
        ctx.restore();
      } else if (effectId === "solo-shadows") {
        // Shadow Monarch ground mist + System blue aura rings
        ctx.save();
        const mist = ctx.createLinearGradient(0, height * 0.72, 0, height);
        mist.addColorStop(0, "transparent");
        mist.addColorStop(1, "rgba(124, 58, 237, 0.22)");
        ctx.fillStyle = mist;
        ctx.fillRect(0, height * 0.72, width, height * 0.28);
        const pulse = (ringPhase * 0.65) % 1;
        ctx.globalAlpha = (1 - pulse) * 0.22;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.85, 50 + pulse * width * 0.45, Math.PI, 0);
        ctx.stroke();
        ctx.restore();
      } else if (effectId === "sukuna-slashes") {
        // Malevolent Shrine: periodic Dismantle/Cleave crimson slash arcs
        const slashBeat = (ringPhase * 1.4) % 1;
        if (slashBeat < 0.32) {
          const sx = ((Math.sin(Math.floor(ringPhase * 1.4) * 19.3) + 1) * 0.5) * width;
          const sy = ((Math.cos(Math.floor(ringPhase * 1.4) * 7.7) + 1) * 0.5) * height;
          const angle = Math.floor(ringPhase * 1.4) % 2 === 0 ? -0.52 : 0.48;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(angle);
          ctx.globalAlpha = (1 - slashBeat / 0.32) * 0.68;
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(-160, 0);
          ctx.lineTo(160, 0);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-110, 0);
          ctx.lineTo(110, 0);
          ctx.stroke();
          ctx.restore();
        }
      } else if (effectId === "gojo-limitless") {
        // Gojo: Blue + Red orbiting orbs merging into Hollow Purple aura
        const cx = width * 0.84;
        const cy = height * 0.22;
        const orbitR = 26;
        const bx = cx + Math.cos(ringPhase * 2.4) * orbitR;
        const by = cy + Math.sin(ringPhase * 2.4) * orbitR;
        const rx = cx - Math.cos(ringPhase * 2.4) * orbitR;
        const ry = cy - Math.sin(ringPhase * 2.4) * orbitR;
        ctx.save();
        ctx.globalAlpha = 0.28;
        const purple = ctx.createRadialGradient(cx, cy, 4, cx, cy, 62);
        purple.addColorStop(0, "#a855f7");
        purple.addColorStop(1, "transparent");
        ctx.fillStyle = purple;
        ctx.beginPath();
        ctx.arc(cx, cy, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.62;
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(rx, ry, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function tick(now) {
      rafId = 0;
      if (document.hidden) return;
      const dt = Math.min(34, Math.max(4, now - lastTime)) / 16.667;
      lastTime = now;
      ctx.clearRect(0, 0, width, height);

      drawSignatureBackground(dt);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += 0.04 * dt;
        p.x += (p.vx + Math.sin(p.phase) * 0.35) * dt;
        p.y += p.vy * dt;

        if (effectId === "deathnote-feathers") {
          p.rot += p.vRot * dt;
          if (p.y > height + 18 || p.x < -20 || p.x > width + 20) {
            particles[i] = spawnParticle(effectId, width, height, false);
            continue;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.45, p.r * 0.38, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (effectId === "cote-ice") {
          p.rot += p.vRot * dt;
          if (p.y > height + 14) {
            particles[i] = spawnParticle(effectId, width, height, false);
            continue;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
          ctx.restore();
        } else {
          if (p.y < -18 || p.x < -20 || p.x > width + 20) {
            particles[i] = spawnParticle(effectId, width, height, false);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 1.6));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    const onVis = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    if (!document.hidden) rafId = requestAnimationFrame(tick);

    animeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
      canvas.remove();
    };
  }

  function applyStylePrefs(prefs) {
    const p = prefs && typeof prefs === "object" ? prefs : {};
    const body = document.body;
    body.classList.remove(...ALL_CARD_CLASSES, ...ALL_MOTION_CLASSES, ...ALL_CORNER_CLASSES, ...ALL_DENSITY_CLASSES);

    if (p.cardStyle && p.cardStyle !== "glass") {
      body.classList.add(`card-${p.cardStyle}`);
    }
    if (p.motionMode && p.motionMode !== "smooth") {
      body.classList.add(`motion-${p.motionMode}`);
    }
    if (p.cornerStyle && p.cornerStyle !== "rounded") {
      body.classList.add(`corner-${p.cornerStyle}`);
    }
    if (p.densityMode && p.densityMode !== "comfortable") {
      body.classList.add(`density-${p.densityMode}`);
    }
    if (p.accentColor && /^#[0-9a-f]{6}$/i.test(p.accentColor)) {
      document.documentElement.style.setProperty("--neon-cyan", p.accentColor);
      document.documentElement.style.setProperty("--lumina-color", p.accentColor);
    } else {
      document.documentElement.style.removeProperty("--neon-cyan");
      document.documentElement.style.removeProperty("--lumina-color");
    }

    mountAnimeCanvas(p.animeEffect || "none");
  }

  function buildSelectGroup(labelText, options, value, onChange) {
    const wrap = document.createElement("div");
    wrap.className = "studio-field-card";
    const label = document.createElement("label");
    label.textContent = labelText;
    const sel = document.createElement("select");
    sel.className = "glass-select studio-select";
    options.forEach(([id, text]) => {
      const opt = document.createElement("option");
      opt.value = id;
      opt.textContent = text;
      sel.appendChild(opt);
    });
    sel.value = value || options[0][0];
    sel.addEventListener("change", () => onChange(sel.value));
    wrap.appendChild(label);
    wrap.appendChild(sel);
    return { wrap, select: sel };
  }

  function createModalShell(id, titleText) {
    const modal = document.createElement("div");
    modal.id = id;
    modal.className = "style-studio-modal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", titleText);

    const backdrop = document.createElement("div");
    backdrop.className = "style-studio-backdrop";

    const card = document.createElement("div");
    card.className = "glass-5 style-studio-card liquid-studio-surface";

    const header = document.createElement("div");
    header.className = "style-studio-header";
    const title = document.createElement("h3");
    title.textContent = titleText;
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "delete-btn";
    closeBtn.textContent = "✕ Close";
    header.append(title, closeBtn);

    modal.append(backdrop, card);
    card.appendChild(header);
    document.body.appendChild(modal);

    const close = () => { modal.hidden = true; };
    closeBtn.addEventListener("click", close);
    backdrop.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) close();
    });

    return { modal, card, close };
  }

  function initStyleStudioModal() {
    const triggerBtn = document.getElementById(isAdminPage ? "adminOpenStyleStudioBtn" : "openStyleStudioBtn");
    if (!triggerBtn) return;

    const { modal, card, close } = createModalShell("styleStudioModal", "🎨 Style Studio (Liquid Glass)");

    const grid = document.createElement("div");
    grid.className = "style-studio-rows";

    const cur = getEffectivePrefs();
    const cardCtrl = buildSelectGroup("Card Visual Style (13 Styles)", CARD_STYLES, cur.cardStyle, (v) => updatePref("cardStyle", v));
    const motionCtrl = buildSelectGroup("Animation Effect (10 Presets)", MOTION_MODES.map(([id, label]) => [id, label]), cur.motionMode, (v) => updatePref("motionMode", v));
    const animeCtrl = buildSelectGroup("Anime Aura Particles", ANIME_EFFECTS.map(([id, label]) => [id, label]), cur.animeEffect, (v) => updatePref("animeEffect", v));
    const cornerCtrl = buildSelectGroup("Corner Style", CORNER_STYLES, cur.cornerStyle, (v) => updatePref("cornerStyle", v));
    const densityCtrl = buildSelectGroup("Spacing Density", DENSITY_MODES, cur.densityMode, (v) => updatePref("densityMode", v));

    const colorWrap = document.createElement("div");
    colorWrap.className = "studio-field-card";
    const colorLabel = document.createElement("label");
    colorLabel.textContent = "Lumina / Custom Accent Color";
    const colorRow = document.createElement("div");
    colorRow.className = "accent-color-row";
    const colorInput = document.createElement("input");
    colorInput.type = "color";
    colorInput.value = /^#[0-9a-f]{6}$/i.test(cur.accentColor) ? cur.accentColor : "#22f3e8";
    colorInput.addEventListener("input", () => updatePref("accentColor", colorInput.value));
    const quickSwatches = document.createElement("div");
    quickSwatches.className = "style-swatches";
    ["#22f3e8", "#a855f7", "#fb923c", "#dc2626", "#38bdf8", "#22c55e", "#facc15", "#ec4899"].forEach((hex) => {
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = "style-swatch-btn";
      sw.style.background = hex;
      sw.title = hex;
      sw.addEventListener("click", () => {
        colorInput.value = hex;
        updatePref("accentColor", hex);
      });
      quickSwatches.appendChild(sw);
    });
    colorRow.append(colorInput, quickSwatches);
    colorWrap.append(colorLabel, colorRow);

    grid.append(cardCtrl.wrap, motionCtrl.wrap, animeCtrl.wrap, cornerCtrl.wrap, densityCtrl.wrap, colorWrap);

    const footer = document.createElement("div");
    footer.className = "btn-row";
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "glass-btn";
    resetBtn.textContent = "Reset My Style";
    resetBtn.addEventListener("click", () => {
      clearSavedPrefs();
      const adminDef = window.VILLAGE_DATA?.controls || {};
      const next = {
        cardStyle: adminDef.cardStyle || "glass",
        motionMode: adminDef.motionMode || "smooth",
        animeEffect: adminDef.animeEffect || "none",
        cornerStyle: adminDef.cornerStyle || "rounded",
        densityMode: adminDef.densityMode || "comfortable",
        accentColor: adminDef.accentColor || ""
      };
      applyStylePrefs(next);
      syncModalUIs.forEach((fn) => fn(next));
    });
    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "neon-btn";
    doneBtn.textContent = "Done";
    doneBtn.addEventListener("click", close);
    footer.append(resetBtn, doneBtn);

    card.append(grid, footer);

    syncModalUIs.push((p) => {
      cardCtrl.select.value = p.cardStyle || "glass";
      motionCtrl.select.value = p.motionMode || "smooth";
      animeCtrl.select.value = p.animeEffect || "none";
      cornerCtrl.select.value = p.cornerStyle || "rounded";
      densityCtrl.select.value = p.densityMode || "comfortable";
      colorInput.value = /^#[0-9a-f]{6}$/i.test(p.accentColor) ? p.accentColor : "#22f3e8";
    });

    triggerBtn.addEventListener("click", () => {
      syncModalUIs.forEach((fn) => fn(getEffectivePrefs()));
      modal.hidden = false;
    });
  }

  function initAnimationStudioModal() {
    const triggerBtn = document.getElementById(isAdminPage ? "adminOpenAnimationStudioBtn" : "openAnimationStudioBtn");
    if (!triggerBtn) return;

    const { modal, card, close } = createModalShell("animationStudioModal", "✨ Animation & Anime FX Studio");

    const comboHeading = document.createElement("h4");
    comboHeading.className = "studio-section-heading";
    comboHeading.textContent = "1-Click Full Anime Themes & Animations";

    const comboGrid = document.createElement("div");
    comboGrid.className = "anim-preset-grid";
    ANIME_COMBOS.forEach((combo) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "anim-preset-card";
      btn.dataset.comboCard = combo.cardStyle;
      const strong = document.createElement("strong");
      strong.textContent = combo.label;
      const span = document.createElement("span");
      span.textContent = combo.desc;
      btn.append(strong, span);
      btn.addEventListener("click", () => applyCombo(combo));
      comboGrid.appendChild(btn);
    });

    const motionHeading = document.createElement("h4");
    motionHeading.className = "studio-section-heading";
    motionHeading.textContent = "Choose Animation Style";

    const motionGrid = document.createElement("div");
    motionGrid.className = "anim-preset-grid";
    const motionButtons = [];
    MOTION_MODES.forEach(([id, label, desc]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "anim-preset-card";
      btn.dataset.motionId = id;
      const strong = document.createElement("strong");
      strong.textContent = label;
      const span = document.createElement("span");
      span.textContent = desc;
      btn.append(strong, span);
      btn.addEventListener("click", () => updatePref("motionMode", id));
      motionButtons.push(btn);
      motionGrid.appendChild(btn);
    });

    const auraHeading = document.createElement("h4");
    auraHeading.className = "studio-section-heading";
    auraHeading.textContent = "Background Anime Aura Particles";

    const auraGrid = document.createElement("div");
    auraGrid.className = "anim-preset-grid";
    const auraButtons = [];
    ANIME_EFFECTS.forEach(([id, label, desc]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "anim-preset-card";
      btn.dataset.auraId = id;
      const strong = document.createElement("strong");
      strong.textContent = label;
      const span = document.createElement("span");
      span.textContent = desc;
      btn.append(strong, span);
      btn.addEventListener("click", () => updatePref("animeEffect", id));
      auraButtons.push(btn);
      auraGrid.appendChild(btn);
    });

    const footer = document.createElement("div");
    footer.className = "btn-row";
    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "neon-btn";
    doneBtn.textContent = "Done";
    doneBtn.addEventListener("click", close);
    footer.appendChild(doneBtn);

    card.append(comboHeading, comboGrid, motionHeading, motionGrid, auraHeading, auraGrid, footer);

    syncModalUIs.push((p) => {
      motionButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.motionId === (p.motionMode || "smooth")));
      auraButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.auraId === (p.animeEffect || "none")));
    });

    triggerBtn.addEventListener("click", () => {
      syncModalUIs.forEach((fn) => fn(getEffectivePrefs()));
      modal.hidden = false;
    });
  }

  window.StyleStudio = {
    CARD_STYLES,
    MOTION_MODES,
    ANIME_EFFECTS,
    apply: applyStylePrefs,
    getSaved: readSavedPrefs,
    applyWithDefaults(adminControls) {
      const saved = readSavedPrefs();
      if (saved) {
        applyStylePrefs(saved);
      } else {
        applyStylePrefs(adminControls || {});
      }
    }
  };

  initStyleStudioModal();
  initAnimationStudioModal();
  window.StyleStudio.applyWithDefaults(window.VILLAGE_DATA?.controls || {});
})();
