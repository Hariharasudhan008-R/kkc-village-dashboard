/* =========================================================
   ✨ INTERACTIVE CURSOR SPOTLIGHT GLOW & HOVER POP ENGINE
   Smooth 60fps pointer-tracking glow + gentle box pop on mouse
   hover and touch interaction across Public & Admin Dashboards.
   ========================================================= */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const GLOW_SELECTOR = [
    ".glass-5",
    ".panel-card",
    ".info-card",
    ".hero-card",
    ".bus-hero-card",
    ".admin-kpi-item",
    ".video-preset-card",
    ".anim-preset-card",
    ".studio-field-card",
    ".media-gallery-card",
    ".media-editor-box",
    ".auth-vault-card",
    ".auth-trust-chip",
    ".auth-input-wrap",
    ".control-check-card",
    ".ui-text-item",
    ".voice-note-card",
    ".glass-mini"
  ].join(",");

  let pendingEvent = null;
  let rafId = null;

  function applyGlow(clientX, clientY, target) {
    const card = target && target.closest ? target.closest(GLOW_SELECTOR) : null;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    card.style.setProperty("--mx", `${x}px`);
    card.style.setProperty("--my", `${y}px`);
    if (!card.classList.contains("fx-glow-card")) {
      card.classList.add("fx-glow-card");
    }
  }

  function scheduleGlow(e) {
    pendingEvent = e;
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (!pendingEvent) return;
      const ev = pendingEvent;
      pendingEvent = null;
      applyGlow(ev.clientX, ev.clientY, ev.target);
    });
  }

  document.addEventListener("pointermove", scheduleGlow, { passive: true });
  document.addEventListener("pointerdown", (e) => {
    applyGlow(e.clientX, e.clientY, e.target);
    const card = e.target && e.target.closest ? e.target.closest(GLOW_SELECTOR) : null;
    if (card) {
      card.classList.add("is-touch-pop");
      clearTimeout(card._popTimer);
      card._popTimer = setTimeout(() => card.classList.remove("is-touch-pop"), 220);
    }
  }, { passive: true });
})();
