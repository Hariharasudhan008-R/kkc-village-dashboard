/* =========================================================
   💧 UNIVERSAL LIQUID GLASS DROPDOWN & POPUP ENGINE
   Replaces native OS <select> popups (which have ugly white
   scrollbars and sharp corners) with custom Liquid Glass
   floating popups featuring:
   - Invisible scrollbars (smooth wheel / touch scrolling)
   - Unique sculpted glass shape & frosted specular rim
   - Springy pop-in animation + theme awareness
   - Full sync with real <select> (.value, options, optgroups, change events)
   ========================================================= */
(function () {
  const ENHANCED = new WeakMap();
  let activeMenu = null;
  let activeTrigger = null;
  let activeSelect = null;
  let activeDragCleanup = null;

  function closeActiveMenu() {
    if (activeDragCleanup) {
      activeDragCleanup();
      activeDragCleanup = null;
    }
    if (activeMenu) {
      const m = activeMenu;
      m.classList.remove("is-open");
      setTimeout(() => {
        if (m.parentNode) m.parentNode.removeChild(m);
      }, 170);
      activeMenu = null;
    }
    if (activeTrigger) {
      activeTrigger.setAttribute("aria-expanded", "false");
      activeTrigger.classList.remove("is-open");
      activeTrigger = null;
    }
    activeSelect = null;
  }

  function getSelectedLabel(select) {
    const opt = select.options[select.selectedIndex];
    return opt ? opt.textContent : select.value || "Select...";
  }

  function syncTrigger(select) {
    const state = ENHANCED.get(select);
    if (!state) return;
    state.labelEl.textContent = getSelectedLabel(select);
    state.trigger.hidden = Boolean(select.hidden);
    state.trigger.disabled = Boolean(select.disabled);
    const title = getSelectedLabel(select);
    state.trigger.title = title;
  }

  function positionMenu(menu, trigger) {
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const menuWidth = Math.max(rect.width, 200);
    const maxMenuWidth = Math.min(340, vw - 20);
    const width = Math.min(menuWidth, maxMenuWidth);

    let left = rect.left;
    if (left + width > vw - 10) left = Math.max(10, vw - width - 10);
    if (left < 10) left = 10;

    const spaceBelow = vh - rect.bottom - 14;
    const spaceAbove = rect.top - 14;
    const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(340, openUp ? spaceAbove : spaceBelow));

    menu.style.width = `${width}px`;
    menu.style.maxHeight = `${maxHeight}px`;
    menu.style.left = `${left}px`;

    if (openUp) {
      menu.style.top = "auto";
      menu.style.bottom = `${vh - rect.top + 8}px`;
      menu.classList.add("opens-up");
    } else {
      menu.style.bottom = "auto";
      menu.style.top = `${rect.bottom + 8}px`;
      menu.classList.remove("opens-up");
    }
  }

  function buildOptionButton(option, select) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lg-select-option";
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", String(option.selected));
    if (option.disabled) btn.disabled = true;
    if (option.value === select.value) btn.classList.add("is-selected");

    const text = document.createElement("span");
    text.className = "lg-select-opt-text";
    text.textContent = option.textContent;
    btn.appendChild(text);

    if (option.value === select.value) {
      const check = document.createElement("span");
      check.className = "lg-select-check";
      check.textContent = "✓";
      btn.appendChild(check);
    }

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (option.disabled) return;
      select.value = option.value;
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
      syncTrigger(select);
      closeActiveMenu();
    });
    return btn;
  }

  function openMenu(select, trigger) {
    if (activeSelect === select) {
      closeActiveMenu();
      return;
    }
    closeActiveMenu();

    const menu = document.createElement("div");
    menu.className = "lg-select-popup";
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-label", select.getAttribute("aria-label") || "Options");

    // Sleek drag handle so user can drag & place the popup anywhere
    const dragHandle = document.createElement("div");
    dragHandle.className = "lg-drag-handle";
    dragHandle.title = "Drag to move popup";
    dragHandle.setAttribute("aria-hidden", "true");
    const grip = document.createElement("span");
    grip.className = "lg-drag-grip";
    dragHandle.appendChild(grip);
    menu.appendChild(dragHandle);
    makeDraggable(menu, dragHandle);

    // Floating 60fps Liquid Glass Pill that glides/drags across options
    const pill = document.createElement("span");
    pill.className = "lg-option-liquid-pill";
    pill.setAttribute("aria-hidden", "true");
    menu.appendChild(pill);

    // Pick a subtle unique popup shape variant based on select id
    const idStr = select.id || "";
    if (/theme/i.test(idStr)) menu.classList.add("shape-prism");
    else if (/lang/i.test(idStr)) menu.classList.add("shape-droplet");
    else if (/layout/i.test(idStr)) menu.classList.add("shape-capsule");

    const children = Array.from(select.children);
    children.forEach((child) => {
      if (child.tagName === "OPTGROUP") {
        const grp = document.createElement("div");
        grp.className = "lg-select-group-label";
        grp.textContent = child.label || "";
        menu.appendChild(grp);
        Array.from(child.children).forEach((opt) => {
          if (opt.tagName === "OPTION") menu.appendChild(buildOptionButton(opt, select));
        });
      } else if (child.tagName === "OPTION") {
        menu.appendChild(buildOptionButton(child, select));
      }
    });

    document.body.appendChild(menu);
    positionMenu(menu, trigger);

    // Wire smooth draggable liquid pill animation inside the popup
    const optButtons = Array.from(menu.querySelectorAll(".lg-select-option"));
    let lastPillY = null;
    function movePillTo(btn, stretch = false) {
      if (!btn) return;
      const top = btn.offsetTop;
      const height = btn.offsetHeight;
      const dist = lastPillY === null ? 0 : Math.abs(top - lastPillY);
      const scaleY = stretch && dist > 6 ? Math.min(1.22, 1 + dist / 240) : 1;
      lastPillY = top;
      pill.style.opacity = "1";
      pill.style.height = `${height}px`;
      pill.style.width = `${btn.offsetWidth}px`;
      pill.style.left = `${btn.offsetLeft}px`;
      pill.style.transform = `translate3d(0, ${top}px, 0) scaleY(${scaleY})`;
      if (stretch && scaleY > 1.01) {
        clearTimeout(pill._snapTimer);
        pill._snapTimer = setTimeout(() => {
          pill.style.transform = `translate3d(0, ${top}px, 0) scaleY(1)`;
        }, 140);
      }
    }

    function optionAtY(clientY) {
      let best = null;
      let bestDist = Infinity;
      for (const b of optButtons) {
        const r = b.getBoundingClientRect();
        const center = r.top + r.height * 0.5;
        const d = Math.abs(clientY - center);
        if (d < bestDist) {
          bestDist = d;
          best = b;
        }
      }
      return best;
    }

    optButtons.forEach((btn) => {
      btn.addEventListener("pointerenter", () => movePillTo(btn, true));
      btn.addEventListener("focus", () => movePillTo(btn, true));
    });

    let pillDragging = false;
    let dragStartY = 0;
    let dragMoved = false;
    let lastHoveredBtn = null;

    menu.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".lg-drag-handle")) return;
      if (e.button !== undefined && e.button !== 0) return;
      const btn = e.target.closest(".lg-select-option");
      if (!btn || btn.disabled) return;
      pillDragging = true;
      dragMoved = false;
      dragStartY = e.clientY;
      lastHoveredBtn = btn;
      movePillTo(btn, true);
    });

    menu.addEventListener("pointermove", (e) => {
      if (!pillDragging) return;
      if (Math.abs(e.clientY - dragStartY) > 6) dragMoved = true;
      const hit = optionAtY(e.clientY);
      if (hit && hit !== lastHoveredBtn && !hit.disabled) {
        lastHoveredBtn = hit;
        movePillTo(hit, true);
      }
    });

    const endPillDrag = () => {
      if (!pillDragging) return;
      pillDragging = false;
      if (dragMoved && lastHoveredBtn && !lastHoveredBtn.disabled) {
        lastHoveredBtn.click();
      }
      dragMoved = false;
    };

    window.addEventListener("pointerup", endPillDrag);
    menu.addEventListener("pointerup", endPillDrag);
    activeDragCleanup = () => {
      window.removeEventListener("pointerup", endPillDrag);
      menu.removeEventListener("pointerup", endPillDrag);
    };

    menu.addEventListener("pointerleave", () => {
      const selEl = menu.querySelector(".lg-select-option.is-selected");
      if (selEl) movePillTo(selEl, false);
    });

    requestAnimationFrame(() => {
      menu.classList.add("is-open");
      const selEl = menu.querySelector(".lg-select-option.is-selected") || optButtons[0];
      if (selEl) {
        selEl.scrollIntoView({ block: "nearest" });
        movePillTo(selEl, false);
      }
    });

    trigger.setAttribute("aria-expanded", "true");
    trigger.classList.add("is-open");
    activeMenu = menu;
    activeTrigger = trigger;
    activeSelect = select;
  }

  function enhanceSelect(select) {
    if (!select || ENHANCED.has(select) || select.multiple) return;

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = `${select.className} lg-select-trigger`.trim();
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    if (select.getAttribute("aria-label")) {
      trigger.setAttribute("aria-label", select.getAttribute("aria-label"));
    }

    const labelEl = document.createElement("span");
    labelEl.className = "lg-select-trigger-label";
    const arrowEl = document.createElement("span");
    arrowEl.className = "lg-select-arrow";
    arrowEl.setAttribute("aria-hidden", "true");
    arrowEl.textContent = "▾";

    trigger.append(labelEl, arrowEl);

    // Keep real <select> in DOM (for JS logic & tests) but visually replace it
    select.classList.add("lg-native-select-hidden");
    select.setAttribute("tabindex", "-1");
    select.setAttribute("aria-hidden", "true");
    select.insertAdjacentElement("afterend", trigger);

    const state = { trigger, labelEl };
    ENHANCED.set(select, state);
    syncTrigger(select);

    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openMenu(select, trigger);
    });

    // Keep trigger synced whenever JS updates .value programmatically
    select.addEventListener("change", () => syncTrigger(select));
    const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
    if (desc && desc.set) {
      Object.defineProperty(select, "value", {
        configurable: true,
        get() { return desc.get.call(this); },
        set(val) {
          desc.set.call(this, val);
          syncTrigger(this);
        }
      });
    }

    // Observe options / hidden / disabled mutations
    const mo = new MutationObserver(() => syncTrigger(select));
    mo.observe(select, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["hidden", "disabled"]
    });
  }

  function makeDraggable(panel, handle) {
    if (!panel || !handle || handle.dataset.dragBound === "1") return;
    handle.dataset.dragBound = "1";
    handle.classList.add("is-drag-handle");

    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origX = 0;
    let origY = 0;

    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target.closest("button, input, select, textarea, a")) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origX = Number(panel.dataset.dragX || 0);
      origY = Number(panel.dataset.dragY || 0);
      panel.classList.add("is-dragging");
      handle.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    });

    handle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const maxX = Math.max(120, window.innerWidth * 0.45);
      const maxY = Math.max(80, window.innerHeight * 0.42);
      const nextX = Math.max(-maxX, Math.min(maxX, origX + dx));
      const nextY = Math.max(-maxY, Math.min(maxY, origY + dy));
      panel.dataset.dragX = String(nextX);
      panel.dataset.dragY = String(nextY);
      panel.style.transform = `translate3d(${nextX}px, ${nextY}px, 0) scale(1.01)`;
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      panel.classList.remove("is-dragging");
      const curX = Number(panel.dataset.dragX || 0);
      const curY = Number(panel.dataset.dragY || 0);
      panel.style.transform = `translate3d(${curX}px, ${curY}px, 0) scale(1)`;
    };

    handle.addEventListener("pointerup", endDrag);
    handle.addEventListener("pointercancel", endDrag);
  }

  function scanAll(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll("select.glass-select, select.studio-select").forEach(enhanceSelect);
    root.querySelectorAll(".style-studio-card").forEach((card) => {
      const hdr = card.querySelector(".style-studio-header");
      if (hdr) makeDraggable(card, hdr);
    });
  }

  document.addEventListener("click", (e) => {
    if (!activeMenu) return;
    if (activeMenu.contains(e.target) || (activeTrigger && activeTrigger.contains(e.target))) return;
    closeActiveMenu();
  });

  document.addEventListener("keydown", (e) => {
    if (!activeMenu || !activeSelect) return;
    if (e.key === "Escape") {
      closeActiveMenu();
      return;
    }
    const items = Array.from(activeMenu.querySelectorAll(".lg-select-option:not(:disabled)"));
    if (!items.length) return;
    const curIdx = items.findIndex((b) => b === document.activeElement || b.classList.contains("is-selected"));
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(curIdx + 1) % items.length].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(curIdx - 1 + items.length) % items.length].focus();
    } else if (e.key === "Enter" && document.activeElement?.classList.contains("lg-select-option")) {
      e.preventDefault();
      document.activeElement.click();
    }
  });

  window.addEventListener("resize", closeActiveMenu);
  window.addEventListener("scroll", (e) => {
    if (activeMenu && !activeMenu.contains(e.target)) {
      closeActiveMenu();
    }
  }, true);

  // Enhance existing & dynamically added selects (modals, admin forms, etc.)
  scanAll(document);
  const bodyObserver = new MutationObserver((mutations) => {
    for (const m of mutations) {
      m.addedNodes.forEach((node) => {
        if (node.nodeType === 1) {
          if (node.matches?.("select.glass-select, select.studio-select")) enhanceSelect(node);
          if (node.matches?.(".style-studio-card")) {
            const hdr = node.querySelector(".style-studio-header");
            if (hdr) makeDraggable(node, hdr);
          }
          scanAll(node);
        }
      });
    }
  });
  bodyObserver.observe(document.body, { childList: true, subtree: true });

  window.GlassSelect = { refresh: () => scanAll(document), syncAll: () => document.querySelectorAll("select").forEach(syncTrigger) };
})();
