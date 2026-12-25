(function () {
  const CACHE_PREFIX = "kk_tr_cache_v2_";
  const CHUNK_SIZE = 90;
  const SKIP_TAGS = new Set([
    "SCRIPT",
    "STYLE",
    "NOSCRIPT",
    "INPUT",
    "TEXTAREA",
    "SELECT",
    "OPTION",
    "CODE",
    "PRE",
    "SVG",
    "PATH"
  ]);

  const originalNodeText = new WeakMap();
  const originalNodeLang = new WeakMap();
  const appliedNodeValue = new WeakMap();

  const originalPlaceholder = new WeakMap();
  const originalPlaceholderLang = new WeakMap();
  const appliedPlaceholder = new WeakMap();

  const originalOptionText = new WeakMap();
  const originalOptionLang = new WeakMap();
  const appliedOptionText = new WeakMap();

  let originalDocTitle = "";
  let appliedDocTitle = "";
  let translateSeq = 0;

  function loadCache(lang) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + lang);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCache(lang, cache) {
    try {
      const keys = Object.keys(cache);
      if (keys.length > 900) {
        const trimmed = {};
        keys.slice(-700).forEach((k) => {
          trimmed[k] = cache[k];
        });
        localStorage.setItem(CACHE_PREFIX + lang, JSON.stringify(trimmed));
      } else {
        localStorage.setItem(CACHE_PREFIX + lang, JSON.stringify(cache));
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  function shouldSkipElement(el) {
    if (!el || el.nodeType !== 1) return true;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.hidden) return true;
    if (el.id === "liveIstClock") return true;
    if (el.classList?.contains("fb-star-btn")) return true;
    if (el.hasAttribute("data-no-translate")) return true;
    if (el.closest?.("[data-no-translate], #liveIstClock, .fb-stars")) return true;
    return false;
  }

  function shouldTranslateText(trimmed) {
    if (!trimmed || trimmed.length < 2) return false;
    // Must contain at least one Latin letter (skips pure numbers/symbols/already-translated text)
    if (!/[A-Za-z]/.test(trimmed)) return false;
    if (/^(https?:\/\/|www\.|mailto:|tel:)/i.test(trimmed)) return false;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return false;
    return true;
  }

  function collectTextNodes() {
    const roots = [
      document.querySelector("header.topbar"),
      document.querySelector(".festival-banner"),
      document.querySelector("nav.nav-bar"),
      document.querySelector("main.dashboard-wrap")
    ].filter(Boolean);
    const nodes = [];
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent || shouldSkipElement(parent)) return NodeFilter.FILTER_REJECT;
          const text = node.nodeValue || "";
          if (!text.trim()) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      let current;
      while ((current = walker.nextNode())) {
        nodes.push(current);
      }
    }
    return nodes;
  }

  function replacePreservingWhitespace(node, sourceText, translated) {
    const lead = (sourceText.match(/^\s*/) || [""])[0];
    const trail = (sourceText.match(/\s*$/) || [""])[0];
    const nextVal = `${lead}${translated}${trail}`;
    node.nodeValue = nextVal;
    appliedNodeValue.set(node, nextVal);
  }

  async function requestTranslations(targetLang, texts) {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({ targetLang, texts })
    });
    if (!res.ok) return {};
    const payload = await res.json().catch(() => ({}));
    return payload && typeof payload.translations === "object" ? payload.translations : {};
  }

  window.autoTranslateDynamicContent = async function (targetLang) {
    const lang = String(targetLang || "en").trim().toLowerCase();
    const mySeq = ++translateSeq;
    const nodes = collectTextNodes();
    const placeholders = Array.from(document.querySelectorAll("input[placeholder], textarea[placeholder]"));
    const themeOptions = Array.from(document.querySelectorAll("#themeModeSelect option"));

    if (lang === "en") {
      for (const node of nodes) {
        if (
          originalNodeText.has(node) &&
          originalNodeLang.get(node) !== "en" &&
          appliedNodeValue.get(node) === node.nodeValue
        ) {
          const restored = originalNodeText.get(node);
          node.nodeValue = restored;
          appliedNodeValue.set(node, restored);
          originalNodeLang.set(node, "en");
        }
      }
      for (const el of placeholders) {
        if (
          originalPlaceholder.has(el) &&
          originalPlaceholderLang.get(el) !== "en" &&
          appliedPlaceholder.get(el) === el.placeholder
        ) {
          const restored = originalPlaceholder.get(el);
          el.placeholder = restored;
          appliedPlaceholder.set(el, restored);
          originalPlaceholderLang.set(el, "en");
        }
      }
      for (const opt of themeOptions) {
        if (
          originalOptionText.has(opt) &&
          originalOptionLang.get(opt) !== "en" &&
          appliedOptionText.get(opt) === opt.textContent
        ) {
          const restored = originalOptionText.get(opt);
          opt.textContent = restored;
          appliedOptionText.set(opt, restored);
          originalOptionLang.set(opt, "en");
        }
      }
      if (originalDocTitle && appliedDocTitle === document.title) {
        document.title = originalDocTitle;
        appliedDocTitle = originalDocTitle;
      }
      return;
    }

    const canFetch = /^https?:$/.test(window.location.protocol);
    const cache = loadCache(lang);
    const pendingNodes = [];
    const pendingPlaceholders = [];
    const pendingOptions = [];
    const missingSet = new Set();

    // 1. Collect all visible text nodes (including bus routes, bus types, AM/PM times, festival banner, custom labels)
    for (const node of nodes) {
      const currentVal = node.nodeValue || "";
      const savedSource = originalNodeText.get(node);
      const lastApplied = appliedNodeValue.get(node);

      let sourceVal = currentVal;
      if (savedSource && lastApplied === currentVal) {
        sourceVal = savedSource;
      } else {
        originalNodeText.set(node, currentVal);
        appliedNodeValue.set(node, currentVal);
      }

      const trimmed = sourceVal.trim();
      if (!shouldTranslateText(trimmed)) {
        continue;
      }

      if (cache[trimmed]) {
        replacePreservingWhitespace(node, sourceVal, cache[trimmed]);
        originalNodeLang.set(node, lang);
      } else {
        pendingNodes.push({ node, sourceVal, trimmed });
        missingSet.add(trimmed);
      }
    }

    // 2. Collect Input / Textarea Placeholders
    for (const el of placeholders) {
      if (el.classList.contains("hp-field")) continue;
      const currentPh = el.placeholder || "";
      const savedPh = originalPlaceholder.get(el);
      const lastAppliedPh = appliedPlaceholder.get(el);

      let sourcePh = currentPh;
      if (savedPh && lastAppliedPh === currentPh) {
        sourcePh = savedPh;
      } else {
        originalPlaceholder.set(el, currentPh);
        appliedPlaceholder.set(el, currentPh);
      }

      const trimmed = sourcePh.trim();
      if (!shouldTranslateText(trimmed)) continue;

      if (cache[trimmed]) {
        el.placeholder = cache[trimmed];
        appliedPlaceholder.set(el, cache[trimmed]);
        originalPlaceholderLang.set(el, lang);
      } else {
        pendingPlaceholders.push({ el, sourcePh, trimmed });
        missingSet.add(trimmed);
      }
    }

    // 3. Collect Theme Selector Options (#themeModeSelect)
    for (const opt of themeOptions) {
      const currentTxt = opt.textContent || "";
      const savedTxt = originalOptionText.get(opt);
      const lastAppliedTxt = appliedOptionText.get(opt);

      let sourceTxt = currentTxt;
      if (savedTxt && lastAppliedTxt === currentTxt) {
        sourceTxt = savedTxt;
      } else {
        originalOptionText.set(opt, currentTxt);
        appliedOptionText.set(opt, currentTxt);
      }

      const trimmed = sourceTxt.trim();
      if (!shouldTranslateText(trimmed)) continue;

      if (cache[trimmed]) {
        opt.textContent = cache[trimmed];
        appliedOptionText.set(opt, cache[trimmed]);
        originalOptionLang.set(opt, lang);
      } else {
        pendingOptions.push({ opt, sourceTxt, trimmed });
        missingSet.add(trimmed);
      }
    }

    // 4. Collect Document Title
    const currentTitle = document.title || "";
    if (!originalDocTitle || appliedDocTitle !== currentTitle) {
      originalDocTitle = currentTitle;
      appliedDocTitle = currentTitle;
    }
    const trimmedTitle = originalDocTitle.trim();
    let translateTitle = false;
    if (shouldTranslateText(trimmedTitle)) {
      if (cache[trimmedTitle]) {
        document.title = cache[trimmedTitle];
        appliedDocTitle = cache[trimmedTitle];
      } else {
        translateTitle = true;
        missingSet.add(trimmedTitle);
      }
    }

    if (!missingSet.size || !canFetch) return;

    const missingList = Array.from(missingSet);
    let updatedCache = false;

    for (let i = 0; i < missingList.length; i += CHUNK_SIZE) {
      if (mySeq !== translateSeq) return;
      const chunk = missingList.slice(i, i + CHUNK_SIZE);
      try {
        const translatedMap = await requestTranslations(lang, chunk);
        if (mySeq !== translateSeq) return;
        for (const [src, tr] of Object.entries(translatedMap)) {
          if (typeof tr === "string" && tr.trim()) {
            cache[src] = tr.trim();
            updatedCache = true;
          }
        }
        for (const item of pendingNodes) {
          const tr = cache[item.trimmed];
          if (tr && item.node.isConnected) {
            replacePreservingWhitespace(item.node, item.sourceVal, tr);
            originalNodeLang.set(item.node, lang);
          }
        }
        for (const item of pendingPlaceholders) {
          const tr = cache[item.trimmed];
          if (tr && item.el.isConnected) {
            item.el.placeholder = tr;
            appliedPlaceholder.set(item.el, tr);
            originalPlaceholderLang.set(item.el, lang);
          }
        }
        for (const item of pendingOptions) {
          const tr = cache[item.trimmed];
          if (tr && item.opt.isConnected) {
            item.opt.textContent = tr;
            appliedOptionText.set(item.opt, tr);
            originalOptionLang.set(item.opt, lang);
          }
        }
        if (translateTitle && cache[trimmedTitle]) {
          document.title = cache[trimmedTitle];
          appliedDocTitle = cache[trimmedTitle];
        }
      } catch {
        // Keep source text if translate API fails
      }
    }

    if (updatedCache) {
      saveCache(lang, cache);
    }
  };
})();
