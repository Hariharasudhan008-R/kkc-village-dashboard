/* =========================================================
   SEASONAL FESTIVAL EFFECTS (IST Asia/Kolkata Timezone)
   - Dec 1 – Dec 31 : Christmas (Snowfall + Twinkling Lights)
   - Jan 1 – Jan 3  : New Year (Fireworks + Confetti Sparkles)
   - Jan 4 – Jan 21 : Pongal (Golden Petals + Thoranam + Sun Glow)
   ========================================================= */
(function () {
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
    if (month === 12 && day >= 1 && day <= 31) {
      return { id: "christmas", year };
    }
    if (month === 1 && day >= 1 && day <= 3) {
      return { id: "newyear", year };
    }
    if (month === 1 && day >= 4 && day <= 21) {
      return { id: "pongal", year };
    }
    return null;
  }

  window.getActiveFestival = getActiveFestival;

  if (typeof document === "undefined") return;

  const params = new URLSearchParams(window.location.search || "");
  const previewId = params.get("festival");
  const active =
    previewId === "christmas" || previewId === "newyear" || previewId === "pongal"
      ? { id: previewId, year: getIstMonthDay().year }
      : getActiveFestival(new Date());

  if (!active) return;

  const FESTIVAL_CONFIG = {
    christmas: {
      className: "festival-christmas",
      iconLeft: "🎄",
      iconRight: "❄️",
      badge: "Christmas Celebration",
      message: "Merry Christmas! Wishing Karuppukurichi peace, warmth, and joy.",
      lightsCount: 22
    },
    newyear: {
      className: "festival-newyear",
      iconLeft: "🎆",
      iconRight: "🥂",
      badge: `Happy New Year ${active.year}`,
      message: `Wishing everyone in Karuppukurichi a bright and prosperous ${active.year}!`,
      lightsCount: 22
    },
    pongal: {
      className: "festival-pongal",
      iconLeft: "🌾",
      iconRight: "☀️",
      badge: "Happy Pongal • இனிய பொங்கல்",
      message: "பொங்கலோ பொங்கல்! Wishing Karuppukurichi an abundant harvest, health, and happiness.",
      lightsCount: 20
    }
  };

  const cfg = FESTIVAL_CONFIG[active.id];
  if (!cfg) return;

  document.body.classList.add("has-festival", cfg.className);

  // 1. Top Decorative Lights / Thoranam Strip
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

  // 2. Festive Banner above Dashboard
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

  // 3. Fullscreen GPU Canvas Particles (Snow / Fireworks / Harvest Petals)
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
  const rockets = [];

  if (active.id === "christmas") {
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
  } else if (active.id === "newyear") {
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
    // Gentle ambient confetti + periodic firework bursts
    for (let i = 0; i < 36; i++) {
      rockets.push({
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
    window.setInterval(() => {
      if (!document.hidden && particles.length < 220) spawnBurst();
    }, 1500);
  } else if (active.id === "pongal") {
    const colors = ["#facc15", "#fb923c", "#fde047", "#4ade80", "#f97316"];
    const count = Math.min(55, Math.max(28, Math.floor(window.innerWidth / 28)));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        rx: 4 + Math.random() * 4,
        ry: 2.2 + Math.random() * 2.5,
        vy: 0.5 + Math.random() * 1.1,
        vx: -0.3 + Math.random() * 0.7,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.04,
        phase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length],
        alpha: 0.65 + Math.random() * 0.3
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

    if (active.id === "christmas") {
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
    } else if (active.id === "newyear") {
      for (const c of rockets) {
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
    } else if (active.id === "pongal") {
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

    rafId = requestAnimationFrame(tick);
  }

  rafId = requestAnimationFrame(tick);
  window.addEventListener("beforeunload", () => cancelAnimationFrame(rafId), { once: true });
})();
