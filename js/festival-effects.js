/* =========================================================
   AUTOMATIC SEASONAL & FESTIVAL EFFECTS (IST Asia/Kolkata)
   - Dec 1  – Dec 24 : Winter Snowfall & Frost Glow
   - Dec 25 – Dec 27 : Christmas (Snow + Star Sparkles + Lights)
   - Dec 28 – Jan 3  : New Year (Rising Rockets + Fireworks + Confetti)
   - Jan 4  – Jan 14 : Pongal (Sunbeams + Marigold Petals + Thoranam)
   - Jan 15          : Mattu Pongal (Floral Petals + Festive Sparkles)
   - Jan 16 – Jan 17 : Uzhavar Thirunal (Harvest Glow + Green-Gold Sparkles)
   - Jan 18 – Jan 27 : Indian Republic Day (Tricolor Ribbons + Lights)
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

  const params = new URLSearchParams(window.location.search || "");
  const previewId = params.get("festival");
  const istNow = getIstMonthDay();
  const active = ALL_FESTIVAL_IDS.includes(previewId)
    ? { id: previewId, year: istNow.year }
    : getActiveFestival(new Date());

  if (!active) return;

  const CATALOG = {
    winter: {
      className: "festival-winter",
      iconLeft: "❄️",
      iconRight: "☃️",
      badge: "Winter Season • Karuppukurichi",
      message: "Cool December breeze across Karuppukurichi — stay warm and safe.",
      lightsCount: 0
    },
    christmas: {
      className: "festival-christmas",
      iconLeft: "🎄",
      iconRight: "🎅",
      badge: "Merry Christmas • கிறிஸ்மஸ் நல்வாழ்த்துக்கள்",
      message: "Wishing Karuppukurichi peace, love, light, and festive cheer! 🎁❄️",
      lightsCount: 24
    },
    newyear: {
      className: "festival-newyear",
      iconLeft: "🎆",
      iconRight: "🥂",
      badge: `Happy New Year ${active.year} • புத்தாண்டு நல்வாழ்த்துக்கள்`,
      message: `Celebrating ${active.year} with joy, hope, and prosperity across Karuppukurichi! ✨🎉`,
      lightsCount: 24
    },
    pongal: {
      className: "festival-pongal",
      iconLeft: "🌾",
      iconRight: "🏺",
      badge: "இனிய பொங்கல் நல்வாழ்த்துக்கள் • Happy Pongal",
      message: "பொங்கலோ பொங்கல்! Harvest abundance, sweet sugarcane, and bright smiles everywhere. ☀️🎋",
      lightsCount: 22
    },
    "mattu-pongal": {
      className: "festival-mattu-pongal",
      iconLeft: "🐄",
      iconRight: "🌺",
      badge: "மாட்டுப் பொங்கல் நல்வாழ்த்துக்கள் • Happy Mattu Pongal",
      message: "Honoring our sacred cattle, gratitude, and vibrant village traditions! 🌼🔔",
      lightsCount: 22
    },
    "uzhavar-thirunal": {
      className: "festival-uzhavar-thirunal",
      iconLeft: "🚜",
      iconRight: "🌱",
      badge: "உழவர் திருநாள் நல்வாழ்த்துக்கள் • Happy Uzhavar Thirunal",
      message: "Saluting our hardworking farmers and celebrating green fields & unity! 🌾☀️",
      lightsCount: 22
    },
    "republic-day": {
      className: "festival-republic-day",
      iconLeft: "🇮🇳",
      iconRight: "☸️",
      badge: "இந்தியக் குடியரசுத் தின நல்வாழ்த்துக்கள் • Happy Republic Day",
      message: "Proudly celebrating freedom, unity, and the spirit of India! 🕊️✨",
      lightsCount: 24
    }
  };

  const cfg = CATALOG[active.id];
  if (!cfg) return;

  document.body.classList.add("has-festival", cfg.className);

  // 1. Top Decorative Lights / Thoranam Strip
  if (cfg.lightsCount > 0) {
    const strip = document.createElement("div");
    strip.className = `festival-garland festival-garland-${active.id}`;
    strip.setAttribute("aria-hidden", "true");
    for (let i = 0; i < cfg.lightsCount; i++) {
      const bulb = document.createElement("span");
      bulb.className = "festival-bulb";
      bulb.style.animationDelay = `${(i * 0.12).toFixed(2)}s`;
      strip.appendChild(bulb);
    }
    document.body.prepend(strip);
  }

  // 2. Festive Banner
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

  // 3. Rich Multi-Layered Fullscreen Canvas Effects
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const canvas = document.createElement("canvas");
  canvas.className = "festival-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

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
  window.addEventListener("resize", resize, { passive: true });

  const particles = [];
  const secondary = [];
  const rockets = [];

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

  if (active.id === "winter" || active.id === "christmas") {
    const snowCount = Math.min(110, Math.max(55, Math.floor(window.innerWidth / 13)));
    for (let i = 0; i < snowCount; i++) {
      const isLargeCrystal = i % 7 === 0;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: isLargeCrystal ? 5 + Math.random() * 4 : 1.3 + Math.random() * 3.2,
        vy: isLargeCrystal ? 0.7 + Math.random() * 0.9 : 0.5 + Math.random() * 1.5,
        vx: -0.35 + Math.random() * 0.7,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.025,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.4 + Math.random() * 0.55,
        crystal: isLargeCrystal,
        tint: active.id === "christmas" && i % 5 === 0
          ? ["#fde047", "#fca5a5", "#86efac", "#a5f3fc"][i % 4]
          : i % 4 === 0
            ? "#bae6fd"
            : "#ffffff"
      });
    }
    if (active.id === "christmas") {
      // Twinkling festive stars mixed into Christmas snow
      for (let i = 0; i < 24; i++) {
        secondary.push({
          x: Math.random() * width,
          y: Math.random() * (height * 0.65),
          r: 3.5 + Math.random() * 4,
          phase: Math.random() * Math.PI * 2,
          color: ["#fde047", "#f87171", "#4ade80", "#38bdf8"][i % 4]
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
        vy: -(6.5 + Math.random() * 3.5),
        vx: (Math.random() - 0.5) * 1.6,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    function explodeRocket(x, y, mainColor) {
      const altColor = colors[Math.floor(Math.random() * colors.length)];
      const count = 34 + Math.floor(Math.random() * 18);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.6 + Math.random() * 4.4;
        particles.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.8 + Math.random() * 2.2,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.01,
          color: i % 2 === 0 ? mainColor : altColor
        });
      }
    }
    // Floating celebration confetti
    for (let i = 0; i < 48; i++) {
      secondary.push({
        x: Math.random() * width,
        y: Math.random() * height,
        w: 4 + Math.random() * 5,
        h: 8 + Math.random() * 6,
        vy: 0.75 + Math.random() * 1.25,
        vx: (Math.random() - 0.5) * 0.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.09,
        color: colors[i % colors.length]
      });
    }
    launchRocket();
    setTimeout(launchRocket, 450);
    window.setInterval(() => {
      if (!document.hidden && rockets.length < 5) launchRocket();
    }, 1150);

    // Attach helper on rockets tick
    rockets._explode = explodeRocket;
  } else {
    // Pongal / Mattu Pongal / Uzhavar Thirunal / Republic Day
    const themePalettes = {
      pongal: ["#facc15", "#fb923c", "#fde047", "#4ade80", "#f97316"],
      "mattu-pongal": ["#f59e0b", "#fde047", "#22c55e", "#fb7185", "#ffffff"],
      "uzhavar-thirunal": ["#4ade80", "#22c55e", "#facc15", "#a3e635", "#fde047"],
      "republic-day": ["#FF9933", "#FFFFFF", "#138808", "#38BDF8"]
    };
    const colors = themePalettes[active.id] || themePalettes.pongal;
    const count = Math.min(72, Math.max(36, Math.floor(window.innerWidth / 22)));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        rx: active.id === "republic-day" ? 5 + Math.random() * 5 : 4.5 + Math.random() * 4.5,
        ry: active.id === "republic-day" ? 2.5 + Math.random() * 2.5 : 2.3 + Math.random() * 2.5,
        vy: 0.55 + Math.random() * 1.25,
        vx: -0.4 + Math.random() * 0.8,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.055,
        phase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length],
        alpha: 0.65 + Math.random() * 0.3,
        isRibbon: active.id === "republic-day" && i % 3 === 0
      });
    }
    // Shimmering festive golden/tricolor sparkles rising gently
    for (let i = 0; i < 24; i++) {
      secondary.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vy: -(0.35 + Math.random() * 0.65),
        r: 1.8 + Math.random() * 2.6,
        phase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length]
      });
    }
  }

  let rafId = 0;
  function tick() {
    if (document.hidden) {
      rafId = requestAnimationFrame(tick);
      return;
    }

    ctx.clearRect(0, 0, width, height);

    if (active.id === "winter" || active.id === "christmas") {
      // Twinkling stars for Christmas
      for (const s of secondary) {
        s.phase += 0.045;
        const alpha = 0.25 + ((Math.sin(s.phase) + 1) / 2) * 0.65;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        drawStar(s.x, s.y, 4, s.r, s.r * 0.4);
        ctx.restore();
      }
      // Snowflakes + crystals
      for (const p of particles) {
        p.phase += 0.02;
        p.rot += p.vRot;
        p.x += p.vx + Math.sin(p.phase) * 0.4;
        p.y += p.vy;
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
          ctx.lineWidth = 1.2;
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
      // Confetti
      for (const c of secondary) {
        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vRot;
        if (c.y > height + 14) {
          c.y = -14;
          c.x = Math.random() * width;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = 0.78;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      // Rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const rk = rockets[i];
        rk.x += rk.vx;
        rk.y += rk.vy;
        ctx.save();
        ctx.fillStyle = rk.color;
        ctx.shadowColor = rk.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(rk.x, rk.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (rk.y <= rk.targetY) {
          rockets._explode(rk.x, rk.y, rk.color);
          rockets.splice(i, 1);
        }
      }

      // Exploding firework trails
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.vx *= 0.982;
        p.alpha -= p.decay;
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
      // Rising festive sparkles / embers
      for (const s of secondary) {
        s.phase += 0.05;
        s.y += s.vy;
        if (s.y < -10) {
          s.y = height + 10;
          s.x = Math.random() * width;
        }
        ctx.save();
        ctx.globalAlpha = 0.25 + ((Math.sin(s.phase) + 1) / 2) * 0.55;
        ctx.fillStyle = s.color;
        drawStar(s.x, s.y, 4, s.r * 1.4, s.r * 0.45);
        ctx.restore();
      }

      // Falling petals / tricolor ribbons
      for (const p of particles) {
        p.phase += 0.022;
        p.rot += p.vRot;
        p.x += p.vx + Math.sin(p.phase) * 0.48;
        p.y += p.vy;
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

  rafId = requestAnimationFrame(tick);
  window.addEventListener("beforeunload", () => cancelAnimationFrame(rafId), { once: true });
})();
