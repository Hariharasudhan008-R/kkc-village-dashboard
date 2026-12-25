/* =========================================================
   🛡️ GLOBAL COPY-PASTE PROTECTION + SCROLL PROGRESS & BACK-TO-TOP
   Loaded on BOTH Public Dashboard (index.html) & Admin Studio (admin.html).
   - Blocks Copy / Cut / Drag / Ctrl+C,X,U,S,P (Paste enabled in Admin Studio!)
   - Public Dashboard keeps full Copy/Cut/Paste/Right-Click protection
   - Smooth 60fps top scroll progress bar
   - Floating Liquid Glass Back-to-Top button
   ========================================================= */
(function () {
  const isAdmin = document.body.classList.contains("admin-panel-body");

  function isProtectionActive() {
    if (isAdmin) return true;
    return window.VILLAGE_DATA?.controls?.enableCopyProtect !== false;
  }

  function isEditable(el) {
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable;
  }

  document.body.classList.add("no-copy-global");

  ["copy", "cut", "paste", "contextmenu", "dragstart"].forEach((evt) => {
    document.addEventListener(
      evt,
      (e) => {
        if (!isProtectionActive()) return;
        // Admin Studio: allow Paste everywhere and right-click menu on inputs/textareas
        if (isAdmin && evt === "paste") return;
        if (isAdmin && evt === "contextmenu" && isEditable(e.target)) return;
        e.preventDefault();
        return false;
      },
      true
    );
  });

  document.addEventListener(
    "selectstart",
    (e) => {
      if (!isProtectionActive()) return;
      if (isEditable(e.target)) return;
      e.preventDefault();
      return false;
    },
    true
  );

  document.addEventListener(
    "keydown",
    (e) => {
      if (!isProtectionActive()) return;
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const key = String(e.key || "").toLowerCase();
      // Admin Studio: allow Ctrl+V / Cmd+V paste while keeping copy/cut blocked
      if (key === "v" && isAdmin) return;
      if (key === "c" || key === "x" || key === "v" || key === "u" || key === "s" || key === "p") {
        e.preventDefault();
        return false;
      }
      if (key === "a" && !isEditable(e.target)) {
        e.preventDefault();
        return false;
      }
    },
    true
  );

  // --- Smooth 60fps Top Scroll Progress Bar ---
  const progressBar = document.createElement("div");
  progressBar.id = "scrollProgressBar";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.appendChild(progressBar);

  // --- Floating Liquid Glass Back-to-Top Button ---
  const topBtn = document.createElement("button");
  topBtn.id = "backToTopBtn";
  topBtn.type = "button";
  topBtn.className = "glass-btn back-to-top-btn";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.title = "Back to top";
  topBtn.textContent = "↑";
  topBtn.hidden = true;
  document.body.appendChild(topBtn);

  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  let scrollRaf = null;
  function updateScrollUI() {
    scrollRaf = null;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, scrollTop / maxScroll));
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    topBtn.hidden = scrollTop < 240;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(updateScrollUI);
    },
    { passive: true }
  );
  updateScrollUI();
})();
