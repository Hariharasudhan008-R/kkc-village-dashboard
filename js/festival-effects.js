/* =========================================================
   AUTOMATIC SEASONAL & FESTIVAL EFFECTS (IST Asia/Kolkata)
   - Dec 1  – Dec 24 : Winter Snowfall & Frost Glow
   - Dec 25 – Dec 27 : Happy Christmas (Santa Sleigh Sky + Snow + Lights)
   - Dec 28 – Jan 3  : Happy New Year (Firework Rockets + Confetti)
   - Jan 4  – Jan 15 : Happy Pongal (Golden Petals + Thoranam)
   - Jan 16          : Happy Mattu Pongal (Floral Petals + Sparkles)
   - Jan 17          : Happy Uzhavar Dina Nalvazhthukkal (Harvest Glow)
   - Jan 19 – Jan 27 : Happy Republic Day (Tricolor Ribbons + Lights)
   - All other dates : Normal Dashboard Effect
   ========================================================= */
(function () {
  const ALL_FESTIVAL_IDS = [
    "winter",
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
    if (month === 12 && day >= 1 && day <= 24) {
      return { id: "winter", year };
    }
    if (month === 12 && day >= 25 && day <= 27) {
      return { id: "christmas", year };
    }
    if ((month === 12 && day >= 28 && day <= 31) || (month === 1 && day >= 1 && day <= 3)) {
      const displayYear = month === 12 ? year + 1 : year;
      return { id: "newyear", year: displayYear };
    }
    if (month === 1 && day >= 4 && day <= 15) {
      return { id: "pongal", year };
    }
    if (month === 1 && day === 16) {
      return { id: "mattu-pongal", year };
    }
    if (month === 1 && day === 17) {
      return { id: "uzhavar-thirunal", year };
    }
    if (month === 1 && day >= 19 && day <= 27) {
      return { id: "republic-day", year };
    }
    return null;
  }

  window.getActiveFestival = getActiveFestival;

  if (typeof document === "undefined") return;

  const params = new URLSearchParams(window.location.search || "");
  const previewId = params.get("festival");
  let activeCleanup = null;

  function applyFestivalEffects(controls) {
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }

    const ctrl = controls && typeof controls === "object" ? controls : {};
    const mode = String(ctrl.festivalMode || "auto").trim().toLowerCase();
    const istNow = getIstMonthDay();

    let active = null;
    if (ALL_FESTIVAL_IDS.includes(previewId)) {
      active = { id: previewId, year: istNow.year };
    } else if (mode === "off") {
      active = null;
    } else if (ALL_FESTIVAL_IDS.includes(mode)) {
      active = { id: mode, year: istNow.year };
    } else {
      active = getActiveFestival(new Date());
    }

    if (!active) return;

    const CATALOG = {
    winter: {
      className: "festival-winter",
      iconLeft: "❄️",
      iconRight: "☃️",
      badge: "Winter Season • Karuppukurichi",
      message: "Cool December snowfall and peaceful winter days across our village.",
      lightsCount: 0
    },
    christmas: {
      className: "festival-christmas",
      iconLeft: "🎅",
      iconRight: "🎄",
      badge: "Happy Christmas!",
      message: "Wishing everyone in Karuppukurichi joy, warmth, and peace under the starry winter sky! 🎁❄️",
      lightsCount: 22
    },
    newyear: {
      className: "festival-newyear",
      iconLeft: "🎆",
      iconRight: "🥂",
      badge: `Happy New Year ${active.year}!`,
      message: `Wishing Karuppukurichi a bright, healthy, and prosperous ${active.year}! ✨🎉`,
      lightsCount: 22
    },
    pongal: {
      className: "festival-pongal",
      iconLeft: "🌾",
      iconRight: "🏺",
      badge: "Happy Pongal!",
      message: "Pongalo Pongal! Wishing everyone abundant harvest, sweetness, and happiness! ☀️🎋",
      lightsCount: 20
    },
    "mattu-pongal": {
      className: "festival-mattu-pongal",
      iconLeft: "🐄",
      iconRight: "🌺",
      badge: "Happy Mattu Pongal!",
      message: "Honoring our cattle, gratitude, and vibrant village traditions! 🌼🔔",
      lightsCount: 20
    },
    "uzhavar-thirunal": {
      className: "festival-uzhavar-thirunal",
      iconLeft: "🚜",
      iconRight: "🌾",
      badge: "Happy Uzhavar Day!",
      message: "Saluting our hardworking farmers and celebrating green fields & unity across Karuppukurichi! 🌱☀️",
      lightsCount: 20
    },
    "republic-day": {
      className: "festival-republic-day",
      iconLeft: "🇮🇳",
      iconRight: "☸️",
      badge: "Happy Republic Day!",
      message: "Proudly celebrating freedom, unity, and the spirit of India! 🕊️✨",
      lightsCount: 21
    }
  };

  const cfg = CATALOG[active.id];
  if (!cfg) return;

  const customTitle = typeof ctrl.festivalTitle === "string" ? ctrl.festivalTitle.trim() : "";
  const customMessage = typeof ctrl.festivalMessage === "string" ? ctrl.festivalMessage.trim() : "";
  const finalTitle = customTitle || cfg.badge;
  const finalMessage = customMessage || cfg.message;
  const createdNodes = [];
  let rafId = 0;
  let onResize = null;
  let onVis = null;

  document.body.classList.add("has-festival", cfg.className);

  activeCleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    if (onResize) window.removeEventListener("resize", onResize);
    if (onVis) document.removeEventListener("visibilitychange", onVis);
    createdNodes.forEach((n) => n.remove());
    document.body.classList.remove("has-festival", ...ALL_FESTIVAL_IDS.map((id) => `festival-${id}`));
  };

  // 1. Top Decorative Lights / Thoranam Strip
  if (cfg.lightsCount > 0) {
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
    createdNodes.push(strip);
  }

  // 2. Smooth Festive Wish Banner
  const banner = document.createElement("div");
  banner.className = `glass-5 festival-banner festival-banner-${active.id}`;
  banner.setAttribute("role", "region");
  banner.setAttribute("aria-label", finalTitle);
  banner.innerHTML = `
    <span class="festival-icon" aria-hidden="true">${cfg.iconLeft}</span>
    <div class="festival-banner-copy">
      <strong class="festival-badge-title"></strong>
      <span class="festival-badge-msg"></span>
    </div>
    <span class="festival-icon" aria-hidden="true">${cfg.iconRight}</span>
  `;
  banner.querySelector(".festival-badge-title").textContent = finalTitle;
  banner.querySelector(".festival-badge-msg").textContent = finalMessage;

  const navBar = document.querySelector(".nav-bar");
  if (navBar && navBar.parentNode) {
    navBar.parentNode.insertBefore(banner, navBar);
  } else {
    document.body.prepend(banner);
  }
  createdNodes.push(banner);

  if (typeof window.autoTranslateDynamicContent === "function") {
    const activeLang = window.getCurrentLang ? window.getCurrentLang() : "en";
    if (activeLang && activeLang !== "en") {
      window.autoTranslateDynamicContent(activeLang);
    }
  }

  // 3. Silky-Smooth Delta-Timed Canvas Engine (60Hz / 120Hz consistent)
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || ctrl.enableParticles === false) return;

  const canvas = document.createElement("canvas");
  canvas.className = "festival-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  createdNodes.push(canvas);

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  onResize = resize;
  window.addEventListener("resize", onResize, { passive: true });

  const particles = [];
  const secondary = [];
  const rockets = [];
  const santaState = {
    x: -160,
    y: 78,
    phase: 0,
    speed: 1.05
  };

  function drawStar(cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawSnowflakeCrystal(cx, cy, r, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawChristmasSkyAccents(timeDt) {
    // Soft glowing moon in upper-right sky
    const moonX = Math.max(width - 96, width * 0.86);
    const moonY = 74;
    ctx.save();
    const glow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 54);
    glow.addColorStop(0, "rgba(254, 249, 195, 0.45)");
    glow.addColorStop(1, "rgba(254, 249, 195, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 54, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(254, 243, 199, 0.88)";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(moonX + 6, moonY - 4, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Gliding Santa sleigh + reindeer silhouette/emojis across the night sky
    santaState.phase += 0.03 * timeDt;
    santaState.x += santaState.speed * timeDt;
    if (santaState.x > width + 180) {
      santaState.x = -180;
    }
    const bobY = santaState.y + Math.sin(santaState.phase) * 10;

    // Golden sleigh stardust trail
    ctx.save();
    for (let t = 1; t <= 6; t++) {
      ctx.globalAlpha = 0.34 - t * 0.048;
      ctx.fillStyle = t % 2 === 0 ? "#fde047" : "#bae6fd";
      ctx.beginPath();
      ctx.arc(santaState.x - t * 14, bobY + Math.sin(santaState.phase - t * 0.35) * 4, 3.2 - t * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.92;
    ctx.font = "22px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    // Reindeer leading sleigh from left to right
    ctx.save();
    ctx.translate(santaState.x, bobY);
    ctx.scale(-1, 1);
    ctx.fillText("🛷🎅", -24, 0);
    ctx.fillText("🦌", -78, -3);
    ctx.restore();
    ctx.restore();
  }

  if (active.id === "winter" || active.id === "christmas") {
    const snowCount = Math.min(95, Math.max(48, Math.floor(window.innerWidth / 15)));
    for (let i = 0; i < snowCount; i++) {
      const isLargeCrystal = i % 8 === 0;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: isLargeCrystal ? 4.8 + Math.random() * 3.5 : 1.3 + Math.random() * 2.8,
        vy: isLargeCrystal ? 0.55 + Math.random() * 0.7 : 0.45 + Math.random() * 1.15,
        vx: -0.25 + Math.random() * 0.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.018,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.38 + Math.random() * 0.5,
        crystal: isLargeCrystal,
        tint: active.id === "christmas" && i % 5 === 0
          ? ["#fde047", "#fca5a5", "#86efac", "#a5f3fc"][i % 4]
          : i % 4 === 0
            ? "#bae6fd"
            : "#ffffff"
      });
    }
    if (active.id === "christmas") {
      for (let i = 0; i < 28; i++) {
        secondary.push({
          x: Math.random() * width,
          y: Math.random() * (height * 0.55),
          r: 2.8 + Math.random() * 3.5,
          phase: Math.random() * Math.PI * 2,
          color: ["#fde047", "#f87171", "#4ade80", "#bae6fd"][i % 4]
        });
      }
    }
  } else if (active.id === "newyear") {
    const colors = ["#00f0ff", "#ff3cac", "#facc15", "#4ade80", "#a855f7", "#ffffff", "#fb923c"];
    function launchRocket() {
      rockets.push({
        x: width * (0.14 + Math.random() * 0.72),
        y: height + 10,
        targetY: height * (0.14 + Math.random() * 0.36),
        vy: -(5.8 + Math.random() * 3.0),
        vx: (Math.random() - 0.5) * 1.4,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    function explodeRocket(x, y, mainColor) {
      const altColor = colors[Math.floor(Math.random() * colors.length)];
      const count = 32 + Math.floor(Math.random() * 16);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.5 + Math.random() * 3.9;
        particles.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.8 + Math.random() * 2.0,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.009,
          color: i % 2 === 0 ? mainColor : altColor
        });
      }
    }
    for (let i = 0; i < 42; i++) {
      secondary.push({
        x: Math.random() * width,
        y: Math.random() * height,
        w: 4 + Math.random() * 4.5,
        h: 7 + Math.random() * 5.5,
        vy: 0.65 + Math.random() * 1.1,
        vx: (Math.random() - 0.5) * 0.45,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.075,
        color: colors[i % colors.length]
      });
    }
    launchRocket();
    setTimeout(launchRocket, 450);
    window.setInterval(() => {
      if (!document.hidden && rockets.length < 4) launchRocket();
    }, 1250);
    rockets._explode = explodeRocket;
  } else {
    const themePalettes = {
      pongal: ["#facc15", "#fb923c", "#fde047", "#4ade80", "#f97316"],
      "mattu-pongal": ["#f59e0b", "#fde047", "#22c55e", "#fb7185", "#ffffff"],
      "uzhavar-thirunal": ["#4ade80", "#22c55e", "#facc15", "#a3e635", "#fde047"],
      "republic-day": ["#FF9933", "#FFFFFF", "#138808", "#38BDF8"]
    };
    const colors = themePalettes[active.id] || themePalettes.pongal;
    const count = Math.min(64, Math.max(32, Math.floor(window.innerWidth / 24)));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        rx: active.id === "republic-day" ? 5 + Math.random() * 4.5 : 4.2 + Math.random() * 4.2,
        ry: active.id === "republic-day" ? 2.4 + Math.random() * 2.2 : 2.1 + Math.random() * 2.3,
        vy: 0.5 + Math.random() * 1.1,
        vx: -0.35 + Math.random() * 0.7,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.045,
        phase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length],
        alpha: 0.62 + Math.random() * 0.3,
        isRibbon: active.id === "republic-day" && i % 3 === 0
      });
    }
    for (let i = 0; i < 20; i++) {
      secondary.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vy: -(0.3 + Math.random() * 0.55),
        r: 1.8 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length]
      });
    }
  }

  let lastTime = performance.now();

  function tick(now) {
    rafId = 0;
    if (document.hidden) return;
    const dt = Math.min(34, Math.max(4, now - lastTime)) / 16.667;
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    if (active.id === "winter" || active.id === "christmas") {
      if (active.id === "christmas") {
        drawChristmasSkyAccents(dt);
      }
      for (const s of secondary) {
        s.phase += 0.04 * dt;
        const alpha = 0.22 + ((Math.sin(s.phase) + 1) / 2) * 0.62;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        drawStar(s.x, s.y, 4, s.r, s.r * 0.4);
        ctx.restore();
      }
      for (const p of particles) {
        p.phase += 0.018 * dt;
        p.rot += p.vRot * dt;
        p.x += (p.vx + Math.sin(p.phase) * 0.34) * dt;
        p.y += p.vy * dt;
        if (p.y > height + 12) {
          p.y = -12;
          p.x = Math.random() * width;
        }
        if (p.x > width + 12) p.x = -12;
        if (p.x < -12) p.x = width + 12;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        if (p.crystal) {
          ctx.strokeStyle = p.tint;
          ctx.lineWidth = 1.15;
          drawSnowflakeCrystal(p.x, p.y, p.r, p.rot);
        } else {
          ctx.fillStyle = p.tint;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    } else if (active.id === "newyear") {
      for (const c of secondary) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vRot * dt;
        if (c.y > height + 14) {
          c.y = -14;
          c.x = Math.random() * width;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = 0.76;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const rk = rockets[i];
        rk.x += rk.vx * dt;
        rk.y += rk.vy * dt;
        ctx.save();
        ctx.fillStyle = rk.color;
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(rk.x, rk.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(rk.x, rk.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (rk.y <= rk.targetY) {
          rockets._explode(rk.x, rk.y, rk.color);
          rockets.splice(i, 1);
        }
      }

      const drag = Math.pow(0.982, dt);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.042 * dt;
        p.vx *= drag;
        p.alpha -= p.decay * dt;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.r;
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      for (const s of secondary) {
        s.phase += 0.045 * dt;
        s.y += s.vy * dt;
        if (s.y < -10) {
          s.y = height + 10;
          s.x = Math.random() * width;
        }
        ctx.save();
        ctx.globalAlpha = 0.22 + ((Math.sin(s.phase) + 1) / 2) * 0.52;
        ctx.fillStyle = s.color;
        drawStar(s.x, s.y, 4, s.r * 1.35, s.r * 0.45);
        ctx.restore();
      }
      for (const p of particles) {
        p.phase += 0.02 * dt;
        p.rot += p.vRot * dt;
        p.x += (p.vx + Math.sin(p.phase) * 0.42) * dt;
        p.y += p.vy * dt;
        if (p.y > height + 14) {
          p.y = -14;
          p.x = Math.random() * width;
        }
        if (p.x > width + 14) p.x = -14;
        if (p.x < -14) p.x = width + 14;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        if (p.isRibbon) {
          ctx.fillRect(-p.rx, -p.ry * 0.65, p.rx * 2, p.ry * 1.3);
        } else {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  onVis = () => {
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
  document.addEventListener("visibilitychange", onVis);

  if (!document.hidden) {
    rafId = requestAnimationFrame(tick);
  }
  }

  window.applyFestivalEffects = applyFestivalEffects;
  applyFestivalEffects(window.VILLAGE_DATA?.controls);
})();
