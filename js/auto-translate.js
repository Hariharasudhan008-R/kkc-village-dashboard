(function () {
  const CACHE_PREFIX = "kk_tr_cache_";
  const CHUNK_SIZE = 60;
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
      if (keys.length > 600) {
        const trimmed = {};
        keys.slice(-500).forEach((k) => {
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
    // Must contain at least one Latin letter (skips already-translated Indic/Urdu text, numbers, emojis)
    if (!/[A-Za-z]/.test(trimmed)) return false;
    // Skip URLs and emails
    if (/^(https?:\/\/|www\.|mailto:|tel:)/i.test(trimmed)) return false;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return false;
    // Skip short time markers like "AM", "PM", "IST"
    if (/^[\d\s:.\-\/]+(AM|PM|IST)?$/i.test(trimmed)) return false;
    return true;
  }

  function collectTextNodes() {
    const roots = [document.querySelector("header.topbar"), document.querySelector("nav.nav-bar"), document.querySelector("main.dashboard-wrap")].filter(Boolean);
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
    node.nodeValue = `${lead}${translated}${trail}`;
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

    if (lang === "en") {
      for (const node of nodes) {
        if (originalNodeText.has(node) && originalNodeLang.get(node) !== "en") {
          node.nodeValue = originalNodeText.get(node);
          originalNodeLang.set(node, "en");
        }
      }
      return;
    }

    // Only fetch over http/https (local file:// cannot call /api/translate)
    const canFetch = /^https?:$/.test(window.location.protocol);
    const cache = loadCache(lang);
    const pendingNodes = [];
    const missingSet = new Set();

    for (const node of nodes) {
      const currentVal = node.nodeValue || "";
      const savedSource = originalNodeText.get(node);
      const savedLang = originalNodeLang.get(node);

      // If node text was externally updated (e.g., renderDashboard or i18n), refresh source
      let sourceVal = currentVal;
      if (savedSource && savedLang === lang) {
        sourceVal = savedSource;
      } else {
        originalNodeText.set(node, currentVal);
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
        // Apply immediately after each chunk so users see translations stream in
        for (const item of pendingNodes) {
          const tr = cache[item.trimmed];
          if (tr && item.node.isConnected) {
            replacePreservingWhitespace(item.node, item.sourceVal, tr);
            originalNodeLang.set(item.node, lang);
          }
        }
      } catch {
        // Silently keep source text if translate API is temporarily unavailable
      }
    }

    if (updatedCache) {
      saveCache(lang, cache);
    }
  };
})();
