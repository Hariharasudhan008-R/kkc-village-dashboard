/* =========================================================
   GLOBAL AUTOMATIC MEDIA LIGHTBOX & ZOOM VIEWER
   Automatically enables enlarge + zoom + pan for ALL current
   and future uploaded logos, images, and videos across the site.
   Zero manual wiring needed for future uploads (uses MutationObserver
   and global event delegation).
   ========================================================= */
(function () {
  if (window.__kkMediaLightboxInit) return;
  window.__kkMediaLightboxInit = true;

  const MIN_ZOOM = 1;
  const MAX_ZOOM = 4;
  const ZOOM_STEP = 0.5;
  const WHEEL_STEP = 0.18;

  let overlay = null;
  let stageEl = null;
  let viewportEl = null;
  let titleEl = null;
  let zoomLabelEl = null;
  let prevBtn = null;
  let nextBtn = null;
  let activeMediaEl = null;
  let currentTriggerEl = null;
  let pausedInlineVideo = null;

  let galleryItems = [];
  let galleryIndex = -1;

  let scale = 1;
  let translateX = 0;
  let translateY = 0;

  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragOriginX = 0;
  let dragOriginY = 0;

  const activePointers = new Map();
  let pinchStartDist = 0;
  let pinchStartScale = 1;
  let lastTapTime = 0;

  function isInsideLightbox(el) {
    return Boolean(overlay && overlay.contains(el));
  }

  function isEligibleImage(img) {
    if (!(img instanceof HTMLImageElement)) return false;
    if (isInsideLightbox(img)) return false;
    if (img.hasAttribute("data-no-lightbox")) return false;
    const src = img.currentSrc || img.getAttribute("src") || "";
    if (!src) return false;
    return true;
  }

  function isEligibleVideo(el) {
    if (!(el instanceof HTMLVideoElement)) return false;
    if (isInsideLightbox(el)) return false;
    if (el.hasAttribute("data-no-lightbox")) return false;
    const src = el.currentSrc || el.getAttribute("src") || el.querySelector("source")?.getAttribute("src") || "";
    return Boolean(src);
  }

  function isEligibleYouTubeIframe(el) {
    if (!(el instanceof HTMLIFrameElement)) return false;
    if (isInsideLightbox(el)) return false;
    if (el.hasAttribute("data-no-lightbox")) return false;
    const src = el.getAttribute("src") || "";
    if (!src) return false;
    try {
      const parsed = new URL(src, window.location.href);
      const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
      return host === "youtube-nocookie.com" || host === "youtube.com";
    } catch {
      return false;
    }
  }

  function isEligibleMedia(el) {
    return isEligibleImage(el) || isEligibleVideo(el) || isEligibleYouTubeIframe(el);
  }

  function getMediaTitle(el) {
    if (!el) return "Media Viewer";
    if (el instanceof HTMLImageElement) {
      return el.getAttribute("alt") || el.getAttribute("title") || "Image";
    }
    if (el instanceof HTMLVideoElement) {
      const cardTitle = el.closest("article, .info-card, .panel-card")?.querySelector("h3, h2")?.textContent?.trim();
      return el.getAttribute("title") || el.getAttribute("aria-label") || cardTitle || "Video";
    }
    if (el instanceof HTMLIFrameElement) {
      const cardTitle = el.closest("article, .info-card, .panel-card")?.querySelector("h3, h2")?.textContent?.trim();
      return el.getAttribute("title") || cardTitle || "Video";
    }
    return "Media";
  }

  function getMediaType(el) {
    if (el instanceof HTMLImageElement) return "image";
    if (el instanceof HTMLVideoElement) return "video";
    if (el instanceof HTMLIFrameElement) return "iframe";
    return "image";
  }

  function safeEmbedUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl, window.location.href);
      const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
      if (host === "youtube-nocookie.com" || host === "youtube.com") {
        return parsed.href;
      }
    } catch {
      return "";
    }
    return "";
  }

  function isVisibleElement(el) {
    if (!el || !el.isConnected) return false;
    if (el.closest("[hidden]")) return false;
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function buildLightboxDom() {
    if (overlay) return;

    overlay = document.createElement("div");
    overlay.id = "kkMediaLightbox";
    overlay.className = "kk-lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Media Zoom Viewer");
    overlay.hidden = true;

    overlay.innerHTML = `
      <div class="kk-lightbox-backdrop" data-lb-close="true"></div>
      <div class="kk-lightbox-topbar">
        <div class="kk-lightbox-title" id="kkLbTitle">Media</div>
        <div class="kk-lightbox-controls" role="toolbar" aria-label="Zoom Controls">
          <button type="button" class="kk-lb-btn" data-lb-action="zoom-out" title="Zoom Out (-)" aria-label="Zoom Out">−</button>
          <button type="button" class="kk-lb-btn kk-lb-zoom-readout" data-lb-action="reset" id="kkLbZoomLabel" title="Reset Zoom (0)" aria-label="Reset Zoom">100%</button>
          <button type="button" class="kk-lb-btn" data-lb-action="zoom-in" title="Zoom In (+)" aria-label="Zoom In">+</button>
          <button type="button" class="kk-lb-btn" data-lb-action="reset" title="Reset View" aria-label="Reset View">⟲</button>
          <button type="button" class="kk-lb-btn kk-lb-close-btn" data-lb-action="close" title="Close (Esc)" aria-label="Close">✕</button>
        </div>
      </div>

      <button type="button" class="kk-lb-nav kk-lb-prev" data-lb-action="prev" id="kkLbPrev" aria-label="Previous" hidden>‹</button>
      <button type="button" class="kk-lb-nav kk-lb-next" data-lb-action="next" id="kkLbNext" aria-label="Next" hidden>›</button>

      <div class="kk-lightbox-viewport" id="kkLbViewport">
        <div class="kk-lightbox-stage" id="kkLbStage"></div>
      </div>

      <div class="kk-lightbox-hint" aria-hidden="true">
        Scroll / Pinch to zoom • Double-tap to zoom • Drag to move
      </div>
    `;

    document.body.appendChild(overlay);

    titleEl = overlay.querySelector("#kkLbTitle");
    zoomLabelEl = overlay.querySelector("#kkLbZoomLabel");
    viewportEl = overlay.querySelector("#kkLbViewport");
    stageEl = overlay.querySelector("#kkLbStage");
    prevBtn = overlay.querySelector("#kkLbPrev");
    nextBtn = overlay.querySelector("#kkLbNext");

    overlay.addEventListener("click", (e) => {
      const closeBackdrop = e.target.closest("[data-lb-close]");
      if (closeBackdrop) {
        closeLightbox();
        return;
      }
      const actionBtn = e.target.closest("[data-lb-action]");
      if (actionBtn) {
        const action = actionBtn.getAttribute("data-lb-action");
        if (action === "close") closeLightbox();
        else if (action === "zoom-in") setZoom(scale + ZOOM_STEP);
        else if (action === "zoom-out") setZoom(scale - ZOOM_STEP);
        else if (action === "reset") resetTransform();
        else if (action === "prev") navigateGallery(-1);
        else if (action === "next") navigateGallery(1);
        return;
      }
      // Clicking empty viewport background outside the media closes lightbox
      if (e.target === viewportEl || e.target === stageEl) {
        if (scale <= 1.02) {
          closeLightbox();
        }
      }
    });

    // Mouse wheel zoom
    viewportEl.addEventListener(
      "wheel",
      (e) => {
        if (overlay.hidden) return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? WHEEL_STEP : -WHEEL_STEP;
        setZoom(scale + delta * Math.max(1, scale * 0.45));
      },
      { passive: false }
    );

    // Double-click zoom toggle
    viewportEl.addEventListener("dblclick", (e) => {
      if (e.target.closest("button")) return;
      if (e.target instanceof HTMLVideoElement) {
        // Still allow double click zoom
      }
      if (scale > 1.05) {
        resetTransform();
      } else {
        setZoom(2);
      }
    });

    // Pointer events for drag-pan & mobile pinch-zoom
    viewportEl.addEventListener("pointerdown", (e) => {
      if (overlay.hidden) return;
      if (e.target.closest("button")) return;

      // Double-tap support for touch screens
      if (e.pointerType === "touch") {
        const now = Date.now();
        if (now - lastTapTime < 280 && activePointers.size === 0) {
          lastTapTime = 0;
          if (scale > 1.05) resetTransform();
          else setZoom(2);
          return;
        }
        lastTapTime = now;
      }

      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        pinchStartScale = scale;
        isDragging = false;
        return;
      }

      if (scale > 1.02 && activePointers.size === 1) {
        isDragging = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragOriginX = translateX;
        dragOriginY = translateY;
        viewportEl.classList.add("is-grabbing");
        try {
          viewportEl.setPointerCapture(e.pointerId);
        } catch {}
      }
    });

    viewportEl.addEventListener("pointermove", (e) => {
      if (overlay.hidden || !activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2 && pinchStartDist > 0) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const ratio = dist / pinchStartDist;
        setZoom(pinchStartScale * ratio);
        return;
      }

      if (isDragging && activePointers.size === 1) {
        translateX = dragOriginX + (e.clientX - dragStartX);
        translateY = dragOriginY + (e.clientY - dragStartY);
        applyTransform();
      }
    });

    function onPointerEnd(e) {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) {
        pinchStartDist = 0;
      }
      if (activePointers.size === 0) {
        isDragging = false;
        viewportEl.classList.remove("is-grabbing");
      }
    }

    viewportEl.addEventListener("pointerup", onPointerEnd);
    viewportEl.addEventListener("pointercancel", onPointerEnd);
  }

  function clampPan() {
    if (!viewportEl || !activeMediaEl) return;
    if (scale <= 1.01) {
      translateX = 0;
      translateY = 0;
      return;
    }
    const maxOffsetX = Math.max(120, (viewportEl.clientWidth * (scale - 0.65)) / 2);
    const maxOffsetY = Math.max(120, (viewportEl.clientHeight * (scale - 0.65)) / 2);
    translateX = Math.min(maxOffsetX, Math.max(-maxOffsetX, translateX));
    translateY = Math.min(maxOffsetY, Math.max(-maxOffsetY, translateY));
  }

  function applyTransform() {
    clampPan();
    if (stageEl) {
      stageEl.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
    }
    if (zoomLabelEl) {
      zoomLabelEl.textContent = `${Math.round(scale * 100)}%`;
    }
    if (viewportEl) {
      viewportEl.classList.toggle("is-zoomed", scale > 1.02);
    }
  }

  function setZoom(nextScale) {
    scale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(nextScale) || 1));
    if (scale <= 1.01) {
      scale = 1;
      translateX = 0;
      translateY = 0;
    }
    applyTransform();
  }

  function resetTransform() {
    scale = 1;
    translateX = 0;
    translateY = 0;
    applyTransform();
  }

  function collectGallery(triggerEl) {
    const scope = triggerEl.closest("main, .page-section.active") || document.body;
    const candidates = Array.from(scope.querySelectorAll("img, video, iframe"));
    const headerLogos = Array.from(document.querySelectorAll("header img.brand-logo"));
    const combined = [...headerLogos, ...candidates];
    const unique = [];
    const seen = new Set();
    for (const el of combined) {
      if (seen.has(el)) continue;
      if (isEligibleMedia(el) && isVisibleElement(el)) {
        seen.add(el);
        unique.push(el);
      }
    }
    if (!unique.includes(triggerEl)) {
      unique.unshift(triggerEl);
    }
    return unique;
  }

  function renderLightboxItem(el) {
    if (!stageEl || !el) return;
    stageEl.innerHTML = "";
    activeMediaEl = null;

    if (pausedInlineVideo) {
      pausedInlineVideo = null;
    }

    const type = getMediaType(el);
    titleEl.textContent = getMediaTitle(el);

    if (type === "image") {
      const img = document.createElement("img");
      img.src = el.currentSrc || el.getAttribute("src") || "";
      img.alt = el.getAttribute("alt") || "Image";
      img.className = "kk-lb-media kk-lb-img";
      img.draggable = false;
      stageEl.appendChild(img);
      activeMediaEl = img;
    } else if (type === "video") {
      if (!el.paused) {
        try {
          el.pause();
          pausedInlineVideo = el;
        } catch {}
      }
      const video = document.createElement("video");
      video.src = el.currentSrc || el.getAttribute("src") || el.querySelector("source")?.getAttribute("src") || "";
      video.controls = true;
      video.playsInline = true;
      video.autoplay = true;
      video.className = "kk-lb-media kk-lb-video";
      stageEl.appendChild(video);
      activeMediaEl = video;
    } else if (type === "iframe") {
      const embedSrc = safeEmbedUrl(el.getAttribute("src") || "");
      if (embedSrc) {
        const frame = document.createElement("iframe");
        frame.src = embedSrc;
        frame.title = getMediaTitle(el);
        frame.className = "kk-lb-media kk-lb-iframe";
        frame.setAttribute("allow", "encrypted-media; picture-in-picture; fullscreen");
        frame.setAttribute("allowfullscreen", "");
        frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        stageEl.appendChild(frame);
        activeMediaEl = frame;
      }
    }

    resetTransform();
    updateNavButtons();
  }

  function updateNavButtons() {
    const showNav = galleryItems.length > 1;
    if (prevBtn) prevBtn.hidden = !showNav;
    if (nextBtn) nextBtn.hidden = !showNav;
  }

  function navigateGallery(step) {
    if (galleryItems.length < 2) return;
    galleryIndex = (galleryIndex + step + galleryItems.length) % galleryItems.length;
    renderLightboxItem(galleryItems[galleryIndex]);
  }

  function openLightbox(triggerEl) {
    if (!isEligibleMedia(triggerEl)) return;
    buildLightboxDom();
    currentTriggerEl = triggerEl;
    galleryItems = collectGallery(triggerEl);
    galleryIndex = Math.max(0, galleryItems.indexOf(triggerEl));
    overlay.hidden = false;
    document.body.classList.add("kk-lb-open");
    renderLightboxItem(triggerEl);
    overlay.querySelector(".kk-lb-close-btn")?.focus();
  }

  function closeLightbox() {
    if (!overlay || overlay.hidden) return;
    // Stop playing modal video/iframe audio immediately
    if (stageEl) {
      stageEl.innerHTML = "";
    }
    activeMediaEl = null;
    activePointers.clear();
    isDragging = false;
    overlay.hidden = true;
    document.body.classList.remove("kk-lb-open");
    if (currentTriggerEl && typeof currentTriggerEl.focus === "function") {
      currentTriggerEl.focus();
    }
    currentTriggerEl = null;
  }

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (overlay && !overlay.hidden) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        setZoom(scale + ZOOM_STEP);
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        setZoom(scale - ZOOM_STEP);
      } else if (e.key === "0") {
        e.preventDefault();
        resetTransform();
      } else if (e.key === "ArrowLeft") {
        if (scale > 1.05) {
          translateX += 48;
          applyTransform();
        } else {
          navigateGallery(-1);
        }
      } else if (e.key === "ArrowRight") {
        if (scale > 1.05) {
          translateX -= 48;
          applyTransform();
        } else {
          navigateGallery(1);
        }
      } else if (e.key === "ArrowUp" && scale > 1.05) {
        translateY += 48;
        applyTransform();
      } else if (e.key === "ArrowDown" && scale > 1.05) {
        translateY -= 48;
        applyTransform();
      }
      return;
    }

    // Open focused image via Enter / Space
    if ((e.key === "Enter" || e.key === " ") && document.activeElement instanceof HTMLImageElement) {
      const img = document.activeElement;
      if (isEligibleImage(img) && !img.closest("a, button")) {
        e.preventDefault();
        openLightbox(img);
      }
    }
  });

  // Global click delegation for ALL current and future images & videos
  document.addEventListener("click", (e) => {
    if (overlay && !overlay.hidden) return;

    // Expand button attached automatically to videos / YouTube frames
    const zoomBtn = e.target.closest(".kk-video-expand-btn");
    if (zoomBtn) {
      const targetId = zoomBtn.getAttribute("data-target-id");
      const targetEl = targetId ? document.querySelector(`[data-kk-lb-id="${targetId}"]`) : null;
      if (targetEl) {
        e.preventDefault();
        e.stopPropagation();
        openLightbox(targetEl);
      }
      return;
    }

    // Direct click/tap on any image or logo
    const img = e.target.closest("img");
    if (img && isEligibleImage(img)) {
      // Preserve normal navigation if wrapped inside a link or button
      if (img.closest("a, button")) return;
      e.preventDefault();
      openLightbox(img);
    }
  });

  // Auto-enhance every current & future image, video, and YouTube iframe
  let idCounter = 1;

  function enhanceImage(img) {
    if (!isEligibleImage(img) || img.dataset.kkLbReady === "true") return;
    img.dataset.kkLbReady = "true";
    img.classList.add("kk-zoomable-img");
    if (!img.closest("a, button")) {
      if (!img.hasAttribute("tabindex")) img.setAttribute("tabindex", "0");
      if (!img.hasAttribute("role")) img.setAttribute("role", "button");
      const alt = img.getAttribute("alt") || "Image";
      if (!img.hasAttribute("title")) {
        img.setAttribute("title", `${alt} — Click to enlarge & zoom`);
      }
    }
  }

  function enhanceVideoOrIframe(el) {
    const isVid = isEligibleVideo(el);
    const isYt = isEligibleYouTubeIframe(el);
    if ((!isVid && !isYt) || el.dataset.kkLbReady === "true") return;
    el.dataset.kkLbReady = "true";

    const uid = `m${idCounter++}`;
    el.setAttribute("data-kk-lb-id", uid);

    const parent = el.parentElement;
    if (!parent) return;

    // Make sure parent can host the floating expand/zoom pill safely without altering layout
    const pos = window.getComputedStyle(parent).position;
    if (pos === "static") {
      parent.classList.add("kk-video-zoom-host");
    }

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "kk-video-expand-btn";
    btn.setAttribute("data-target-id", uid);
    btn.setAttribute("title", "Open video larger & zoom");
    btn.setAttribute("aria-label", "Open video larger & zoom");
    btn.textContent = "⤢ Zoom";
    parent.insertBefore(btn, el.nextSibling);
  }

  function scanNode(root) {
    if (!root) return;
    if (root instanceof HTMLImageElement) {
      enhanceImage(root);
      return;
    }
    if (root instanceof HTMLVideoElement || root instanceof HTMLIFrameElement) {
      enhanceVideoOrIframe(root);
      return;
    }
    if (typeof root.querySelectorAll === "function") {
      root.querySelectorAll("img").forEach(enhanceImage);
      root.querySelectorAll("video, iframe").forEach(enhanceVideoOrIframe);
    }
  }

  function startObserver() {
    scanNode(document.body);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === 1 && !isInsideLightbox(node)) {
              scanNode(node);
            }
          });
        } else if (mutation.type === "attributes" && mutation.target.nodeType === 1) {
          if (!isInsideLightbox(mutation.target)) {
            scanNode(mutation.target);
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src"]
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startObserver);
  } else {
    startObserver();
  }

  // Expose optional helper API if needed
  window.openMediaLightbox = openLightbox;
})();
