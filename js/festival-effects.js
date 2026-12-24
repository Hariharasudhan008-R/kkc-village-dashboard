/* =========================================================
   SEASONAL FESTIVAL THEMES & USER CUSTOMIZER (IST Asia/Kolkata)
   - Dec 25 – Dec 27 : Christmas
   - Dec 28 – Jan 3  : New Year
   - Jan 4  – Jan 14 : Pongal
   - Jan 15          : Mattu Pongal
   - Jan 16 – Jan 17 : Uzhavar Thirunal
   - Jan 18 – Jan 27 : Indian Republic Day
   Users can also pick & customize any theme and effect toggles.
   ========================================================= */
(function () {
  const THEME_STORAGE_KEY = "kk_user_theme";
  const FX_STORAGE_KEY = "kk_user_theme_fx";

  const ALL_FESTIVAL_IDS = [
    "christmas",
    "newyear",
    "pongal",
    "mattu-pongal",
    "uzhavar-thirunal",
    "republic-day"
  ];

  function getIstMonthDay(date) {
    try {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).formatToParts(date || new Date());
      const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
      return {
        year: Number(map.year),
        month: Number(map.month),
        day: Number(map.day)
      };
    } catch {
      const d = date || new Date();
      return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
    }
  }

  function getActiveFestival(date) {
    const { year, month, day } = getIstMonthDay(date);
    if (month === 12 && day >= 25 && day <= 27) {
      return { id: "christmas", year };
    }
    if ((month === 12 && day >= 28 && day <= 31) || (month === 1 && day >= 1 && day <= 3)) {
      const displayYear = month === 12 ? year + 1 : year;
      return { id: "newyear", year: displayYear };
    }
    if (month === 1 && day >= 4 && day <= 14) {
      return { id: "pongal", year };
    }
    if (month === 1 && day === 15) {
      return { id: "mattu-pongal", year };
    }
    if (month === 1 && (day === 16 || day === 17)) {
      return { id: "uzhavar-thirunal", year };
    }
    if (month === 1 && day >= 18 && day <= 27) {
      return { id: "republic-day", year };
    }
    return null;
  }

  window.getActiveFestival = getActiveFestival;

  if (typeof document === "undefined") return;

  function getFestivalCatalog(year) {
    return {
      christmas: {
        id: "christmas",
        label: "Christmas (Dec 25–27)",
        shortLabel: "Christmas",
        className: "festival-christmas",
        iconLeft: "🎄",
        iconRight: "❄️",
        badge: "Merry Christmas • கிறிஸ்மஸ் வாழ்த்துக்கள்",
        message: "Wishing everyone in Karuppukurichi peace, warmth, and festive joy!",
        lightsCount: 22
      },
      newyear: {
        id: "newyear",
        label: "New Year (Dec 28–Jan 3)",
        shortLabel: "New Year",
        className: "festival-newyear",
        iconLeft: "🎆",
        iconRight: "🥂",
        badge: `Happy New Year ${year} • புத்தாண்டு வாழ்த்துக்கள்`,
        message: `Wishing Karuppukurichi a bright, healthy, and prosperous ${year}!`,
        lightsCount: 22
      },
      pongal: {
        id: "pongal",
        label: "Pongal (Jan 4–14)",
        shortLabel: "Pongal",
        className: "festival-pongal",
        iconLeft: "🌾",
        iconRight: "🏺",
        badge: "இனிய பொங்கல் நல்வாழ்த்துக்கள் • Happy Pongal",
        message: "பொங்கலோ பொங்கல்! Celebrating harvest abundance and prosperity across the village.",
        lightsCount: 20
      },
      "mattu-pongal": {
        id: "mattu-pongal",
        label: "Mattu Pongal (Jan 15)",
        shortLabel: "Mattu Pongal",
        className: "festival-mattu-pongal",
        iconLeft: "🐄",
        iconRight: "🌼",
        badge: "மாட்டுப் பொங்கல் நல்வாழ்த்துக்கள் • Happy Mattu Pongal",
        message: "Honoring cattle, gratitude, and rural heritage in Karuppukurichi!",
        lightsCount: 20
      },
      "uzhavar-thirunal": {
        id: "uzhavar-thirunal",
        label: "Uzhavar Thirunal (Jan 16–17)",
        shortLabel: "Uzhavar Thirunal",
        className: "festival-uzhavar-thirunal",
        iconLeft: "🚜",
        iconRight: "🌾",
        badge: "உழவர் திருநாள் வாழ்த்துக்கள் • Happy Uzhavar Thirunal",
        message: "Saluting our farmers and celebrating community harmony across Karuppukurichi!",
        lightsCount: 20
      },
      "republic-day": {
        id: "republic-day",
        label: "Republic Day (Jan 18–27)",
        shortLabel: "Republic Day",
        className: "festival-republic-day",
        iconLeft: "🇮🇳",
        iconRight: "🕊️",
        badge: "இந்தியக் குடியரசுத் தின நல்வாழ்த்துக்கள் • Happy Republic Day",
        message: "Proudly celebrating unity, freedom, and the Constitution of India!",
        lightsCount: 21
      }
    };
  }

  function readFxPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(FX_STORAGE_KEY) || "null");
      return {
        particles: saved?.particles !== false,
        lights: saved?.lights !== false,
        banner: saved?.banner !== false
      };
    } catch {
      return { particles: true, lights: true, banner: true };
    }
  }

  function writeFxPrefs(prefs) {
    try {
      localStorage.setItem(FX_STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
  }

  function readSavedThemeMode() {
    try {
      const val = localStorage.getItem(THEME_STORAGE_KEY) || "auto";
      if (val === "auto" || val === "default" || ALL_FESTIVAL_IDS.includes(val)) return val;
      return "auto";
    } catch {
      return "auto";
    }
  }

  function writeSavedThemeMode(mode) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {}
  }

  let activeNodes = [];
  let activeIntervals = [];
  let activeRafId = 0;
  let activeResizeHandler = null;

  function teardownFestival() {
    if (activeRafId) {
      cancelAnimationFrame(activeRafId);
      activeRafId = 0;
    }
    for (const id of activeIntervals) clearInterval(id);
    activeIntervals = [];
    if (activeResizeHandler) {
      window.removeEventListener("resize", activeResizeHandler);
      activeResizeHandler = null;
    }
    for (const node of activeNodes) {
      if (node && node.parentNode) node.parentNode.removeChild(node);
    }
    activeNodes = [];
    document.body.classList.remove("has-festival", ...ALL_FESTIVAL_IDS.map((id) => `festival-${id}`));
  }

  function resolveEffectiveFestival() {
    const params = new URLSearchParams(window.location.search || "");
    const previewId = params.get("festival");
    const istNow = getIstMonthDay();
    if (previewId === "default") return null;
    if (ALL_FESTIVAL_IDS.includes(previewId)) {
      return { id: previewId, year: istNow.year };
    }
    const mode = readSavedThemeMode();
    if (mode === "default") return null;
    if (ALL_FESTIVAL_IDS.includes(mode)) {
      const scheduled = getActiveFestival(new Date());
      return { id: mode, year: scheduled?.year || istNow.year };
    }
    return getActiveFestival(new Date());
  }

  function startParticlesCanvas(festivalId) {
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const canvas = document.createElement("canvas");
    canvas.className = "festival-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    activeNodes.push(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    activeResizeHandler = resize;
    window.addEventListener("resize", resize, { passive: true });

    const particles = [];
    const extras = [];

    if (festivalId === "christmas") {
      const count = Math.min(90, Math.max(45, Math.floor(window.innerWidth / 16)));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.4 + Math.random() * 3.4,
          vy: 0.55 + Math.random() * 1.45,
          vx: -0.4 + Math.random() * 0.8,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.45 + Math.random() * 0.5,
          sparkle: Math.random() > 0.82
        });
      }
    } else if (festivalId === "newyear") {
      const colors = ["#00f0ff", "#ff3cac", "#facc15", "#4ade80", "#a855f7", "#ffffff"];
      function spawnBurst() {
        const cx = width * (0.15 + Math.random() * 0.7);
        const cy = height * (0.12 + Math.random() * 0.42);
        const color = colors[Math.floor(Math.random() * colors.length)];
        const count = 26 + Math.floor(Math.random() * 16);
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
          const speed = 1.4 + Math.random() * 3.6;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: 1.8 + Math.random() * 2.2,
            alpha: 1,
            decay: 0.012 + Math.random() * 0.01,
            color
          });
        }
      }
      for (let i = 0; i < 36; i++) {
        extras.push({
          x: Math.random() * width,
          y: Math.random() * height,
          w: 4 + Math.random() * 5,
          h: 7 + Math.random() * 6,
          vy: 0.7 + Math.random() * 1.1,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.08,
          color: colors[i % colors.length]
        });
      }
      spawnBurst();
      activeIntervals.push(
        window.setInterval(() => {
          if (!document.hidden && particles.length < 220) spawnBurst();
        }, 1500)
      );
    } else {
      const paletteByTheme = {
        pongal: ["#facc15", "#fb923c", "#fde047", "#4ade80", "#f97316"],
        "mattu-pongal": ["#f59e0b", "#fde047", "#22c55e", "#fb7185", "#fb923c"],
        "uzhavar-thirunal": ["#4ade80", "#22c55e", "#facc15", "#a3e635", "#fde047"],
        "republic-day": ["#FF9933", "#FFFFFF", "#138808", "#38BDF8"]
      };
      const colors = paletteByTheme[festivalId] || paletteByTheme.pongal;
      const count = Math.min(58, Math.max(30, Math.floor(window.innerWidth / 26)));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          rx: 4 + Math.random() * 4,
          ry: 2.2 + Math.random() * 2.5,
          vy: 0.5 + Math.random() * 1.15,
          vx: -0.35 + Math.random() * 0.7,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.045,
          phase: Math.random() * Math.PI * 2,
          color: colors[i % colors.length],
          alpha: 0.68 + Math.random() * 0.28
        });
      }
    }

    function tick() {
      if (document.hidden) {
        activeRafId = requestAnimationFrame(tick);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      if (festivalId === "christmas") {
        for (const p of particles) {
          p.phase += 0.02;
          p.x += p.vx + Math.sin(p.phase) * 0.35;
          p.y += p.vy;
          if (p.y > height + 8) {
            p.y = -8;
            p.x = Math.random() * width;
          }
          if (p.x > width + 8) p.x = -8;
          if (p.x < -8) p.x = width + 8;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.sparkle
            ? `rgba(165, 243, 252, ${p.alpha})`
            : `rgba(255, 255, 255, ${p.alpha})`;
          ctx.fill();
        }
      } else if (festivalId === "newyear") {
        for (const c of extras) {
          c.y += c.vy;
          c.rot += c.vRot;
          if (c.y > height + 14) {
            c.y = -14;
            c.x = Math.random() * width;
          }
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.globalAlpha = 0.72;
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.035;
          p.vx *= 0.985;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        for (const p of particles) {
          p.phase += 0.02;
          p.rot += p.vRot;
          p.x += p.vx + Math.sin(p.phase) * 0.45;
          p.y += p.vy;
          if (p.y > height + 12) {
            p.y = -12;
            p.x = Math.random() * width;
          }
          if (p.x > width + 12) p.x = -12;
          if (p.x < -12) p.x = width + 12;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      activeRafId = requestAnimationFrame(tick);
    }

    activeRafId = requestAnimationFrame(tick);
  }

  function applyCurrentFestival() {
    teardownFestival();
    const active = resolveEffectiveFestival();
    if (!active) return;

    const catalog = getFestivalCatalog(active.year);
    const cfg = catalog[active.id];
    if (!cfg) return;

    const fx = readFxPrefs();
    document.body.classList.add("has-festival", cfg.className);

    if (fx.lights) {
      const strip = document.createElement("div");
      strip.className = `festival-garland festival-garland-${active.id}`;
      strip.setAttribute("aria-hidden", "true");
      for (let i = 0; i < cfg.lightsCount; i++) {
        const bulb = document.createElement("span");
        bulb.className = "festival-bulb";
        bulb.style.animationDelay = `${(i * 0.14).toFixed(2)}s`;
        strip.appendChild(bulb);
      }
      document.body.prepend(strip);
      activeNodes.push(strip);
    }

    if (fx.banner) {
      const banner = document.createElement("div");
      banner.className = `glass-5 festival-banner festival-banner-${active.id}`;
      banner.setAttribute("role", "region");
      banner.setAttribute("aria-label", cfg.badge);
      banner.innerHTML = `
        <span class="festival-icon" aria-hidden="true">${cfg.iconLeft}</span>
        <div class="festival-banner-copy">
          <strong class="festival-badge-title"></strong>
          <span class="festival-badge-msg"></span>
        </div>
        <span class="festival-icon" aria-hidden="true">${cfg.iconRight}</span>
      `;
      banner.querySelector(".festival-badge-title").textContent = cfg.badge;
      banner.querySelector(".festival-badge-msg").textContent = cfg.message;

      const navBar = document.querySelector(".nav-bar");
      if (navBar && navBar.parentNode) {
        navBar.parentNode.insertBefore(banner, navBar);
      } else {
        document.body.prepend(banner);
      }
      activeNodes.push(banner);
    }

    if (fx.particles) {
      startParticlesCanvas(active.id);
    }
  }

  function buildCustomizerUi() {
    const triggerBtn = document.getElementById("themeCustomizerBtn");
    if (!triggerBtn) return;

    const istNow = getIstMonthDay();
    const catalog = getFestivalCatalog(istNow.year);
    const scheduled = getActiveFestival(new Date());

    const modal = document.createElement("div");
    modal.id = "themeCustomizerPanel";
    modal.className = "theme-modal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Customize Dashboard Theme");

    const optionsHtml = [
      { id: "auto", icon: "✨", title: `Auto Schedule (${scheduled ? catalog[scheduled.id]?.shortLabel : "Default"})` },
      { id: "default", icon: "💠", title: "Default Liquid Neon" },
      ...ALL_FESTIVAL_IDS.map((id) => ({
        id,
        icon: catalog[id].iconLeft,
        title: catalog[id].label
      }))
    ]
      .map(
        (opt) => `
      <button type="button" class="theme-choice-btn" data-theme-choice="${opt.id}">
        <span class="theme-choice-icon" aria-hidden="true">${opt.icon}</span>
        <span>${opt.title}</span>
      </button>`
      )
      .join("");

    modal.innerHTML = `
      <div class="theme-modal-backdrop" data-theme-close="true"></div>
      <div class="glass-5 theme-modal-card">
        <div class="panel-head">
          <div>
            <h3>🎨 Customize Theme &amp; Effects</h3>
            <p class="sub-copy" style="margin-bottom:0;">Pick any festival look or customize visual effects on this device.</p>
          </div>
          <button type="button" class="glass-btn theme-close-btn" data-theme-close="true" aria-label="Close">✕</button>
        </div>

        <div class="theme-choices-grid">${optionsHtml}</div>

        <hr class="divider" />

        <div class="theme-toggles">
          <label class="theme-toggle-item">
            <input type="checkbox" id="fxToggleParticles" />
            <span>Floating Effects (Snow / Fireworks / Petals)</span>
          </label>
          <label class="theme-toggle-item">
            <input type="checkbox" id="fxToggleLights" />
            <span>Top Celebration Lights / Thoranam</span>
          </label>
          <label class="theme-toggle-item">
            <input type="checkbox" id="fxToggleBanner" />
            <span>Festival Greeting Banner</span>
          </label>
        </div>

        <div class="btn-row" style="margin-top:14px;">
          <button type="button" id="themeResetAutoBtn" class="glass-btn">Reset to Auto Schedule</button>
          <button type="button" class="neon-btn" data-theme-close="true">Done</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const particlesToggle = modal.querySelector("#fxToggleParticles");
    const lightsToggle = modal.querySelector("#fxToggleLights");
    const bannerToggle = modal.querySelector("#fxToggleBanner");

    function syncCustomizerState() {
      const currentMode = readSavedThemeMode();
      const fx = readFxPrefs();
      modal.querySelectorAll("[data-theme-choice]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-theme-choice") === currentMode);
      });
      particlesToggle.checked = fx.particles;
      lightsToggle.checked = fx.lights;
      bannerToggle.checked = fx.banner;

      if (currentMode === "auto") {
        triggerBtn.textContent = scheduled ? `${catalog[scheduled.id]?.iconLeft || "🎨"} Themes` : "🎨 Themes";
      } else if (currentMode === "default") {
        triggerBtn.textContent = "💠 Themes";
      } else {
        triggerBtn.textContent = `${catalog[currentMode]?.iconLeft || "🎨"} ${catalog[currentMode]?.shortLabel || "Themes"}`;
      }
    }

    function openPanel() {
      syncCustomizerState();
      modal.hidden = false;
      triggerBtn.setAttribute("aria-expanded", "true");
    }

    function closePanel() {
      modal.hidden = true;
      triggerBtn.setAttribute("aria-expanded", "false");
    }

    triggerBtn.addEventListener("click", () => {
      if (modal.hidden) openPanel();
      else closePanel();
    });

    modal.addEventListener("click", (e) => {
      if (e.target.closest("[data-theme-close]")) {
        closePanel();
        return;
      }
      const choiceBtn = e.target.closest("[data-theme-choice]");
      if (choiceBtn) {
        const mode = choiceBtn.getAttribute("data-theme-choice");
        writeSavedThemeMode(mode);
        applyCurrentFestival();
        syncCustomizerState();
      }
    });

    function onFxChange() {
      writeFxPrefs({
        particles: particlesToggle.checked,
        lights: lightsToggle.checked,
        banner: bannerToggle.checked
      });
      applyCurrentFestival();
    }

    particlesToggle.addEventListener("change", onFxChange);
    lightsToggle.addEventListener("change", onFxChange);
    bannerToggle.addEventListener("change", onFxChange);

    modal.querySelector("#themeResetAutoBtn").addEventListener("click", () => {
      writeSavedThemeMode("auto");
      writeFxPrefs({ particles: true, lights: true, banner: true });
      applyCurrentFestival();
      syncCustomizerState();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        closePanel();
      }
    });

    syncCustomizerState();
  }

  applyCurrentFestival();
  buildCustomizerUi();
  window.addEventListener("beforeunload", teardownFestival, { once: true });
})();
