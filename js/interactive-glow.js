/* =========================================================
   ✨ INTERACTIVE LIQUID GLASS GLOW, HOVER, LONG-PRESS & DRAG POP
   Smooth 60fps pointer-tracking spotlight glow + noticeable Liquid
   Glass zoom pop when hovering, long-pressing, or dragging across
   any dashboard box/card on desktop or mobile.
   ========================================================= */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const isTouchMobile =
    Boolean(window.KK_IS_MOBILE) ||
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
  if (isTouchMobile) return;

  const GLOW_SELECTOR = [
    ".quick-action-card",
    ".info-card",
    ".glass-mini",
    ".admin-kpi-item",
    ".video-preset-card",
    ".anim-preset-card",
    ".studio-field-card",
    ".media-gallery-card",
    ".media-editor-box",
    ".auth-trust-chip",
    ".control-check-card",
    ".ui-text-item",
    ".voice-note-card",
    ".sos-list li"
  ].join(",");

  const SURFACE_SELECTOR = [
    ".glass-5",
    ".panel-card",
    ".hero-card",
    ".bus-hero-card",
    ".auth-vault-card",
    ".auth-input-wrap"
  ].join(",");

  const ALL_SELECTOR = `${GLOW_SELECTOR},${SURFACE_SELECTOR}`;

  let pendingEvent = null;
  let rafId = null;
  let isPointerDown = false;
  let longPressTimer = null;
  let activeZoomCard = null;
  let lastGlowCard = null;
  let lastRect = null;
  let lastHitX = -999;
  let lastHitY = -999;

  function isMotionPaused() {
    if (document.hidden) return true;
    const motion = document.body?.dataset?.motion;
    return motion === "eco" || motion === "none";
  }

  function clearZoom() {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
    if (activeZoomCard) {
      activeZoomCard.classList.remove("is-liquid-zoom");
      activeZoomCard = null;
    }
    lastHitX = -999;
    lastHitY = -999;
  }

  function setZoomCard(card) {
    if (activeZoomCard === card) return;
    if (activeZoomCard) activeZoomCard.classList.remove("is-liquid-zoom");
    activeZoomCard = card || null;
    if (activeZoomCard) {
      activeZoomCard.classList.add("fx-glow-card", "is-liquid-zoom");
    }
  }

  function applyGlow(clientX, clientY, target) {
    if (isMotionPaused()) return;
    const card = target && target.closest ? target.closest(ALL_SELECTOR) : null;
    if (!card) return;
    if (card !== lastGlowCard || !lastRect) {
      lastGlowCard = card;
      lastRect = card.getBoundingClientRect();
      if (!card.classList.contains("fx-glow-card")) {
        card.classList.add("fx-glow-card");
      }
    }
    card.style.setProperty("--mx", `${(clientX - lastRect.left).toFixed(0)}px`);
    card.style.setProperty("--my", `${(clientY - lastRect.top).toFixed(0)}px`);
  }

  window.addEventListener("scroll", () => { lastRect = null; }, { passive: true });
  window.addEventListener("resize", () => { lastRect = null; }, { passive: true });

  function scheduleGlow(e) {
    if (isMotionPaused()) return;
    pendingEvent = e;
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (!pendingEvent) return;
      const ev = pendingEvent;
      pendingEvent = null;
      applyGlow(ev.clientX, ev.clientY, ev.target);
      if (isPointerDown) {
        const dx = ev.clientX - lastHitX;
        const dy = ev.clientY - lastHitY;
        if (dx * dx + dy * dy < 64) return;
        lastHitX = ev.clientX;
        lastHitY = ev.clientY;
        const hit = document.elementFromPoint(ev.clientX, ev.clientY);
        const popTarget = hit && hit.closest ? hit.closest(GLOW_SELECTOR) : null;
        if (popTarget && popTarget !== activeZoomCard) {
          lastRect = null;
          applyGlow(ev.clientX, ev.clientY, popTarget);
          setZoomCard(popTarget);
        }
      }
    });
  }

  document.addEventListener("pointermove", scheduleGlow, { passive: true });

  document.addEventListener("pointerdown", (e) => {
    if (isMotionPaused()) return;
    isPointerDown = true;
    lastHitX = e.clientX;
    lastHitY = e.clientY;
    applyGlow(e.clientX, e.clientY, e.target);
    const popTarget = e.target && e.target.closest ? e.target.closest(GLOW_SELECTOR) : null;
    if (popTarget) {
      popTarget.classList.add("fx-glow-card", "is-touch-pop");
      clearTimeout(popTarget._popTimer);
      popTarget._popTimer = setTimeout(() => popTarget.classList.remove("is-touch-pop"), 200);

      // Long-press zoom (190ms) for tactile Liquid Glass magnification
      clearTimeout(longPressTimer);
      longPressTimer = setTimeout(() => {
        if (isPointerDown && !isMotionPaused()) setZoomCard(popTarget);
      }, 190);
    }
  }, { passive: true });

  document.addEventListener("pointerup", () => {
    isPointerDown = false;
    lastGlowCard = null;
    lastRect = null;
    clearZoom();
  }, { passive: true });

  document.addEventListener("pointercancel", () => {
    isPointerDown = false;
    lastGlowCard = null;
    lastRect = null;
    clearZoom();
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      isPointerDown = false;
      lastGlowCard = null;
      lastRect = null;
      clearZoom();
    }
  });
})();
