/* =========================================================
   SHARED STYLE STUDIO & ANIME AURA ENGINE
   Works on BOTH Public Dashboard (index.html) & Admin Studio (admin.html).
   Includes 12 Card Visual Styles, 9 Animation Presets, Custom Lumina Color,
   and 3 Anime Aura Particle Effects: Jujutsu Kaisen, Naruto, Death Note.
   ========================================================= */
(function () {
  const CARD_STYLES = [
    ["glass", "💧 Liquid Glass (Default)"],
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
    ["deathnote-shinigami", "📓 Death Note (Shinigami Noir)"]
  ];

  const MOTION_MODES = [
    ["smooth", "Smooth 60fps (Default)"],
    ["snappy", "Snappy Fast"],
    ["elastic-bounce", "Elastic Bounce"],
    ["glitch-cyber", "Cyber Pulse / Glitch"],
    ["cinematic-fade", "Cinematic Slow Glide"],
    ["jjk-domain", "JJK Domain Expansion Pulse"],
    ["naruto-rasengan", "Naruto Chakra Surge Glow"],
    ["deathnote-ink", "Death Note Ink Reveal"],
    ["off", "Minimal / No Motion"]
  ];

  const ANIME_EFFECTS = [
    ["none", "None (Off)"],
    ["jjk-cursed", "🔮 Jujutsu Kaisen — Cursed Energy Sparks"],
    ["naruto-chakra", "🌀 Naruto — Chakra & Nine-Tails Embers"],
    ["deathnote-feathers", "📓 Death Note — Crimson Mist & Feathers"]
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

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const count = width < 640 ? 22 : 36;
    const particles = Array.from({ length: count }, () => spawnParticle(effectId, width, height, true));

    function spawnParticle(mode, w, h, randomY) {
      if (mode === "jjk-cursed") {
        const colors = ["#38bdf8", "#a855f7", "#22d3ee", "#7c3aed"];
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : h + 12,
          vx: (Math.random() - 0.5) * 0.45,
          vy: -(0.55 + Math.random() * 1.1),
          r: 2 + Math.random() * 3.8,
          alpha: 0.35 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
      }
      if (mode === "naruto-chakra") {
        const colors = ["#fb923c", "#facc15", "#f97316", "#38bdf8"];
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : h + 14,
          vx: (Math.random() - 0.5) * 0.9,
          vy: -(0.7 + Math.random() * 1.35),
          r: 1.8 + Math.random() * 3.4,
          alpha: 0.4 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
      }
      // deathnote-feathers
      const colors = ["#dc2626", "#1f2937", "#991b1b", "#4b5563"];
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -14,
        vx: (Math.random() - 0.35) * 0.55,
        vy: 0.45 + Math.random() * 0.8,
        r: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.04,
        alpha: 0.35 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    }

    function tick(now) {
      rafId = 0;
      if (document.hidden) return;
      const dt = Math.min(34, Math.max(4, now - lastTime)) / 16.667;
      lastTime = now;
      ctx.clearRect(0, 0, width, height);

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
          ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.38, 0, 0, Math.PI * 2);
          ctx.fill();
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
    wrap.className = "field-group";
    const label = document.createElement("label");
    label.textContent = labelText;
    const sel = document.createElement("select");
    sel.className = "glass-select";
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

  function initStyleStudioModal() {
    const triggerBtn = document.getElementById(isAdminPage ? "adminOpenStyleStudioBtn" : "openStyleStudioBtn");
    if (!triggerBtn) return;

    const modal = document.createElement("div");
    modal.id = "styleStudioModal";
    modal.className = "style-studio-modal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Style Studio Customizer");

    const backdrop = document.createElement("div");
    backdrop.className = "style-studio-backdrop";

    const card = document.createElement("div");
    card.className = "glass-5 style-studio-card";

    const header = document.createElement("div");
    header.className = "style-studio-header";
    const title = document.createElement("h3");
    title.textContent = "🎨 Style & Anime Effects Studio";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "delete-btn";
    closeBtn.textContent = "✕ Close";
    header.appendChild(title);
    header.appendChild(closeBtn);

    const grid = document.createElement("div");
    grid.className = "style-studio-grid";

    const getEffective = () => {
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
    };

    const updatePref = (key, val) => {
      const current = readSavedPrefs() || getEffective();
      current[key] = val;
      writeSavedPrefs(current);
      applyStylePrefs(current);
    };

    const cur = getEffective();
    const cardCtrl = buildSelectGroup("Card Visual Style (12 Styles)", CARD_STYLES, cur.cardStyle, (v) => updatePref("cardStyle", v));
    const motionCtrl = buildSelectGroup("Animation Effect (9 Presets)", MOTION_MODES, cur.motionMode, (v) => updatePref("motionMode", v));
    const animeCtrl = buildSelectGroup("Anime Aura Particles", ANIME_EFFECTS, cur.animeEffect, (v) => updatePref("animeEffect", v));
    const cornerCtrl = buildSelectGroup("Corner Style", CORNER_STYLES, cur.cornerStyle, (v) => updatePref("cornerStyle", v));
    const densityCtrl = buildSelectGroup("Spacing Density", DENSITY_MODES, cur.densityMode, (v) => updatePref("densityMode", v));

    const colorWrap = document.createElement("div");
    colorWrap.className = "field-group";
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
    ["#22f3e8", "#a855f7", "#fb923c", "#ef4444", "#22c55e", "#facc15", "#ec4899"].forEach((hex) => {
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
    colorRow.appendChild(colorInput);
    colorRow.appendChild(quickSwatches);
    colorWrap.appendChild(colorLabel);
    colorWrap.appendChild(colorRow);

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
      cardCtrl.select.value = next.cardStyle;
      motionCtrl.select.value = next.motionMode;
      animeCtrl.select.value = next.animeEffect;
      cornerCtrl.select.value = next.cornerStyle;
      densityCtrl.select.value = next.densityMode;
      colorInput.value = next.accentColor && /^#[0-9a-f]{6}$/i.test(next.accentColor) ? next.accentColor : "#22f3e8";
      applyStylePrefs(next);
    });
    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "neon-btn";
    doneBtn.textContent = "Done";
    footer.append(resetBtn, doneBtn);

    card.append(header, grid, footer);
    modal.append(backdrop, card);
    document.body.appendChild(modal);

    const open = () => {
      const latest = getEffective();
      cardCtrl.select.value = latest.cardStyle;
      motionCtrl.select.value = latest.motionMode;
      animeCtrl.select.value = latest.animeEffect;
      cornerCtrl.select.value = latest.cornerStyle;
      densityCtrl.select.value = latest.densityMode;
      colorInput.value = /^#[0-9a-f]{6}$/i.test(latest.accentColor) ? latest.accentColor : "#22f3e8";
      modal.hidden = false;
    };
    const close = () => { modal.hidden = true; };

    triggerBtn.addEventListener("click", open);
    closeBtn.addEventListener("click", close);
    doneBtn.addEventListener("click", close);
    backdrop.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) close();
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
  window.StyleStudio.applyWithDefaults(window.VILLAGE_DATA?.controls || {});
})();
