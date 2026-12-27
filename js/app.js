(function () {
  // Auto-detect Mobile vs Desktop/Windows to apply mobile-only performance optimizations
  function detectIsMobileDevice() {
    const ua = navigator.userAgent || "";
    const isMobileUA = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile|BlackBerry/i.test(ua);
    const isCoarse = Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    const isNarrow = window.innerWidth <= 900;
    return isMobileUA || (isCoarse && isNarrow) || isNarrow;
  }

  function applyDeviceModeClass() {
    const isMobile = detectIsMobileDevice();
    window.KK_IS_MOBILE = isMobile;
    document.documentElement.classList.toggle("is-mobile-device", isMobile);
    document.documentElement.classList.toggle("is-desktop-device", !isMobile);
    if (document.body) {
      document.body.classList.toggle("is-mobile-device", isMobile);
      document.body.classList.toggle("is-desktop-device", !isMobile);
    }
  }
  applyDeviceModeClass();
  window.addEventListener("resize", applyDeviceModeClass, { passive: true });
  window.addEventListener("orientationchange", applyDeviceModeClass, { passive: true });

  const DEFAULT_ANNOUNCEMENT =
    "Daily bus timings, drinking water supply schedules, post office details, and village updates — all in one place.";
  const DEFAULT_BUS_NOTE =
    "Located right at the Karuppukurichi main road entrance. Daily town and mofussil buses stop here.";
  const DEFAULT_MAP_URL =
    "https://www.google.com/maps/search/Karuppukurichi+Pudukkottai+Tamil+Nadu";
  const DEFAULT_POOVALUR_BUS_NOTE =
    "Located at Poovalur near Karuppukurichi. Daily town and mofussil buses stop here.";
  const DEFAULT_POOVALUR_MAP_URL =
    "https://www.google.com/maps/search/Poovalur+Bus+Stop+Pudukkottai+Tamil+Nadu";
  const DEFAULT_POST_LABEL = "Poovalur (Post)";
  const DEFAULT_TALUK_LABEL = "Avudaiyarkovil (Taluk)";
  const DEFAULT_DISTRICT_LABEL = "Pudukkottai District";
  let hasRemoteDatabase = false;

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeHttpUrl(url, fallback) {
    if (!url) return fallback;
    try {
      const parsed = new URL(url, window.location.href);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
    } catch {
      return fallback;
    }
    return fallback;
  }

  function safeMediaSrc(src) {
    if (!src) return "";
    const trimmed = String(src).trim();
    if (/^(javascript|vbscript|file):/i.test(trimmed)) return "";
    if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) {
      return trimmed;
    }
    if (/^data:video\/(mp4|webm|ogg);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) {
      return trimmed;
    }
    if (/^data:audio\/(mpeg|mp3|wav|x-wav|ogg|webm|mp4|m4a|x-m4a|aac);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) {
      return trimmed;
    }
    if (/^data:/i.test(trimmed)) return "";
    if (/^(images\/|videos\/|\.\/|\.\.\/)/i.test(trimmed)) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
    } catch {
      return "";
    }
    return "";
  }

  function getYouTubeEmbedUrl(url) {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
      let videoId = "";
      if (host === "youtu.be") {
        videoId = parsed.pathname.slice(1).split("/")[0];
      } else if (host === "youtube.com" || host === "m.youtube.com") {
        if (parsed.pathname === "/watch") {
          videoId = parsed.searchParams.get("v") || "";
        } else if (parsed.pathname.startsWith("/shorts/") || parsed.pathname.startsWith("/embed/")) {
          videoId = parsed.pathname.split("/")[2] || "";
        }
      }
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return `https://www.youtube-nocookie.com/embed/${videoId}`;
      }
    } catch {
      return "";
    }
    return "";
  }

  function isLocalPreviewHost() {
    return !/^https?:$/.test(location.protocol) || /^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
  }

  function getActiveData() {
    const base = window.VILLAGE_DATA;
    // Hosted production dashboards display published database/snapshot data for every visitor.
    // On file:// or local static preview without a Supabase backend, also allow local drafts.
    if (/^https?:$/.test(location.protocol) && (!isLocalPreviewHost() || hasRemoteDatabase)) return base;
    const saved = localStorage.getItem("kk_weekly_data");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        // Published village-data.js is newer than this browser's local copy: show the live data
        const baseStamp = base.savedAt || base.lastUpdated || "";
        const localStamp = parsed.savedAt || "";
        if (baseStamp && localStamp && baseStamp > localStamp) {
          return base;
        }

        return {
          ...base,
          ...parsed,
          images: {
            ...(base.images || {}),
            ...(parsed.images || {})
          },
          water: {
            ...(base.water || {}),
            ...(parsed.water || {}),
            slots: Array.isArray(parsed.water?.slots) ? parsed.water.slots : base.water?.slots || []
          },
          location: {
            ...(base.location || {}),
            ...(parsed.location || {})
          },
          postOffice: {
            ...(base.postOffice || {}),
            ...(parsed.postOffice || {})
          },
          buses: Array.isArray(parsed.buses) ? parsed.buses : base.buses,
          poovalurBuses: Array.isArray(parsed.poovalurBuses) ? parsed.poovalurBuses : base.poovalurBuses || [],
          highlights: Array.isArray(parsed.highlights) && parsed.highlights.length > 0 ? parsed.highlights : base.highlights,
          sos: Array.isArray(parsed.sos) ? parsed.sos : base.sos,
          events: Array.isArray(parsed.events) ? parsed.events : base.events || [],
          villageImages: Array.isArray(parsed.villageImages) ? parsed.villageImages : base.villageImages || [],
          villageVideos: Array.isArray(parsed.villageVideos) ? parsed.villageVideos : base.villageVideos || [],
          voiceNotes: Array.isArray(parsed.voiceNotes) ? parsed.voiceNotes : base.voiceNotes || [],
          news: Array.isArray(parsed.news) ? parsed.news : base.news || [],
          services: Array.isArray(parsed.services) ? parsed.services : base.services || [],
          villageLinks: Array.isArray(parsed.villageLinks) ? parsed.villageLinks : base.villageLinks || [],
          uiText: {
            ...(base.uiText || {}),
            ...(parsed.uiText && typeof parsed.uiText === "object" ? parsed.uiText : {})
          },
          controls: {
            ...(base.controls || {}),
            ...(parsed.controls && typeof parsed.controls === "object" ? parsed.controls : {})
          },
          adminConfig: {
            feedbackEmail: parsed.adminConfig?.feedbackEmail || base.adminConfig?.feedbackEmail || ""
          }
        };
      } catch {
        return base;
      }
    }
    return base;
  }

  let autoTranslateTimer = 0;
  function scheduleAutoTranslate(langCode) {
    if (typeof window.autoTranslateDynamicContent !== "function") return;
    clearTimeout(autoTranslateTimer);
    autoTranslateTimer = window.setTimeout(() => {
      window.autoTranslateDynamicContent(langCode || langSelect?.value || "en");
    }, 10);
  }

  function renderDashboard() {
    const data = getActiveData();
    const ctrl = data.controls && typeof data.controls === "object" ? data.controls : {};
    const hiddenSet = new Set(Array.isArray(ctrl.hiddenSections) ? ctrl.hiddenSections : []);

    // Apply admin visibility controls across header, quick actions, feedback & nav tabs
    const langSelEl = document.getElementById("languageSelect");
    const themeSelEl = document.getElementById("themeModeSelect");
    const layoutSelEl = document.getElementById("layoutModeSelect");
    const styleBtnEl = document.getElementById("openStyleStudioBtn");
    const animBtnEl = document.getElementById("openAnimationStudioBtn");
    const videoBtnEl = document.getElementById("openVideoStudioBtn");
    const maintEl = document.getElementById("maintenanceBanner");
    const footerEl = document.getElementById("siteFooter");
    const clockEl = document.getElementById("liveIstClock");
    const shareEl = document.getElementById("shareDashboardBtn");
    const quickGridEl = document.getElementById("quickActionsGrid");
    const quickLabelEl = document.querySelector('[data-i18n="quickAccessTitle"]');
    const fbRatingBoxEl = document.querySelector(".fb-rating-box");
    const directFbLinkEl = document.getElementById("directFeedbackPageLink");
    if (langSelEl) langSelEl.hidden = ctrl.showLanguagePicker === false;
    if (themeSelEl) themeSelEl.hidden = ctrl.showThemePicker === false;
    if (layoutSelEl) layoutSelEl.hidden = ctrl.showLayoutPicker === false;
    if (styleBtnEl) styleBtnEl.hidden = ctrl.showStyleButton === false;
    if (animBtnEl) animBtnEl.hidden = ctrl.showStyleButton === false;
    if (videoBtnEl) videoBtnEl.hidden = ctrl.showStyleButton === false || ctrl.enableVideoStyle === false;
    if (clockEl) clockEl.hidden = ctrl.showLiveClock === false;
    if (shareEl) shareEl.hidden = ctrl.showShareButton === false;
    if (quickGridEl) quickGridEl.hidden = ctrl.showQuickAccess === false;
    if (quickLabelEl) quickLabelEl.hidden = ctrl.showQuickAccess === false;
    if (fbRatingBoxEl) fbRatingBoxEl.hidden = ctrl.showFeedbackRating === false;
    if (directFbLinkEl) directFbLinkEl.hidden = ctrl.showDirectFeedbackLink === false;

    if (maintEl) {
      const mText = typeof ctrl.maintenanceMsg === "string" ? ctrl.maintenanceMsg.trim() : "";
      maintEl.textContent = mText;
      maintEl.hidden = !mText;
    }
    if (footerEl) {
      const fText = typeof ctrl.footerText === "string" ? ctrl.footerText.trim() : "";
      footerEl.textContent = fText;
      footerEl.hidden = !fText;
    }

    // Apply visual style controls (delegates card styles, animations & anime auras to StyleStudio!)
    if (window.StyleStudio?.applyWithDefaults) {
      window.StyleStudio.applyWithDefaults(ctrl);
    }
    if (window.VideoStyleStudio?.refresh) {
      window.VideoStyleStudio.refresh(data);
    } else if (window.VideoStyleStudio?.applyWithDefaults) {
      window.VideoStyleStudio.applyWithDefaults(ctrl);
    }
    document.body.classList.remove("pop-mode-smooth", "pop-mode-gentle-pop", "pop-mode-silk-glow", "pop-mode-off");
    const popMode = ["smooth", "gentle-pop", "silk-glow", "off"].includes(ctrl.hoverPopMode) ? ctrl.hoverPopMode : "smooth";
    document.body.classList.add(`pop-mode-${popMode}`);
    document.body.classList.remove("motion-intensity-balanced", "motion-intensity-vivid", "motion-intensity-eco");
    const motionIntensity = ["balanced", "vivid", "eco"].includes(ctrl.motionIntensity) ? ctrl.motionIntensity : "balanced";
    document.body.classList.add(`motion-intensity-${motionIntensity}`);
    try {
      updateTickerAndNextBus(data, ctrl);
    } catch {}
    try {
      renderCommunityFeaturesV28(data);
    } catch {}
    document.body.classList.remove("hide-liquid-orbs", "hide-bg-grid");
    document.documentElement.classList.remove("font-large", "font-small");
    if (ctrl.fontScale === "large" || ctrl.fontScale === "small") document.documentElement.classList.add(`font-${ctrl.fontScale}`);
    if (ctrl.showLiquidOrbs === false) document.body.classList.add("hide-liquid-orbs");
    if (ctrl.showBgGrid === false) document.body.classList.add("hide-bg-grid");

    // Sync visitor layout mode (visitor choice wins if saved; otherwise admin default)
    let activeLayout = ctrl.layoutMode === "vertical" ? "vertical" : "horizontal";
    try {
      const storedLayout = localStorage.getItem("kk_layout_mode");
      if (storedLayout === "vertical" || storedLayout === "horizontal") activeLayout = storedLayout;
    } catch {}
    document.body.classList.toggle("layout-vertical", activeLayout === "vertical");
    if (layoutSelEl) layoutSelEl.value = activeLayout;

    document.querySelectorAll(".nav-tab[data-section]").forEach((tab) => {
      const sec = tab.dataset.section;
      if (sec === "home") {
        tab.hidden = false;
        return;
      }
      tab.hidden = hiddenSet.has(sec);
    });
    document.querySelectorAll("[data-jump-section]").forEach((btn) => {
      btn.hidden = hiddenSet.has(btn.getAttribute("data-jump-section"));
    });

    const rawT = window.t || ((k) => k);
    const uiText = data.uiText && typeof data.uiText === "object" ? data.uiText : {};
    const t = (key) => {
      const customVal = typeof uiText[key] === "string" ? uiText[key].trim() : "";
      return customVal || rawT(key);
    };

    // Live App Version pill next to brand title (auto-syncs from Supabase / data / meta)
    const verBadgeEl = document.getElementById("liveAppVersionBadge");
    if (verBadgeEl) {
      const metaVer = document.querySelector('meta[name="app-version"]')?.getAttribute("content") || "";
      const liveVer = String(data.appVersion || metaVer || "4.1.0").trim().replace(/^v/i, "");
      if (liveVer) {
        verBadgeEl.textContent = `v${liveVer}`;
        verBadgeEl.title = `Karuppukurichi Village Dashboard v${liveVer}`;
      }
    }

    // Browser title override (or default i18n)
    const customPageTitle = typeof uiText.pageTitle === "string" ? uiText.pageTitle.trim() : "";
    if (customPageTitle) {
      document.title = customPageTitle;
    } else if (rawT("pageTitle")) {
      document.title = rawT("pageTitle");
    }

    // Apply all admin UI text overrides across every [data-i18n] and [data-i18n-placeholder] element
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (!key) return;
      // Dynamically managed hero/note keys are handled specifically below
      if (key === "heroDesc" || key === "busStandDesc" || key === "poovalurBusStandDesc" || key === "postName" || key === "talukName" || key === "districtName") {
        return;
      }
      const override = typeof uiText[key] === "string" ? uiText[key].trim() : "";
      if (override) {
        el.dataset.customLocked = "true";
        el.textContent = override;
      } else {
        el.dataset.customLocked = "false";
        const fallbackVal = rawT(key);
        if (fallbackVal) el.textContent = fallbackVal;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      if (!key) return;
      const override = typeof uiText[key] === "string" ? uiText[key].trim() : "";
      el.placeholder = override || rawT(key) || el.placeholder;
    });

    const fbRatingHintEl = document.getElementById("fbRatingText");
    const currentRatingVal = document.getElementById("fbRatingValue")?.value;
    if (fbRatingHintEl && !currentRatingVal) {
      fbRatingHintEl.textContent = t("fbRatingHint") || "Tap a star to rate";
    }

    // Website Logo & Favicon + 1st Photo (Road Board), Bus Stand Photos, Village & Post Photos
    const logoImg = document.getElementById("brandLogoImg");
    const logoSrc = safeMediaSrc(data.images?.logo);
    if (logoImg && logoSrc) {
      logoImg.src = logoSrc;
      const isCustomLogo = !/(^|\/)images\/logo\.png$/i.test(logoSrc);
      if (isCustomLogo) {
        document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach((lnk) => {
          lnk.href = logoSrc;
        });
      }
    }
    const roadImg = document.getElementById("roadBoardImg");
    const busImg = document.getElementById("busStandImg");
    const poovalurBusImg = document.getElementById("poovalurBusStandImg");
    const villageImg = document.getElementById("villageAddressImg");
    const postImg = document.getElementById("postOfficeImg");
    const roadSrc = safeMediaSrc(data.images?.roadBoard).replace("images/road-board.png", "images/road-board.jpg");
    const busSrc = safeMediaSrc(data.images?.busStand).replace("images/bus-stand.png", "images/bus-stand.jpg");
    const poovalurBusSrc = safeMediaSrc(data.images?.poovalurBusStand);
    const villageSrc = safeMediaSrc(data.images?.villageAddress);
    const postSrc = safeMediaSrc(data.images?.postOffice);
    if (roadImg && roadSrc) roadImg.src = roadSrc;
    if (busImg && busSrc) busImg.src = busSrc;
    if (poovalurBusImg && poovalurBusSrc) poovalurBusImg.src = poovalurBusSrc;
    if (villageImg && villageSrc) villageImg.src = villageSrc;
    if (postImg && postSrc) postImg.src = postSrc;

    const updatedBadge = document.getElementById("lastUpdatedBadge");
    if (updatedBadge) {
      updatedBadge.textContent = `${t("updatedLabel")}: ${data.lastUpdated || "-"}`;
    }

    const noticeBanner = document.getElementById("homeNoticeBanner");
    const noticeText = document.getElementById("homeNoticeText");
    if (noticeBanner && noticeText) {
      const quickNotice = String(data.quickNotice || "").trim();
      if (quickNotice) {
        noticeText.textContent = quickNotice;
        noticeBanner.hidden = false;
      } else {
        noticeText.textContent = "";
        noticeBanner.hidden = true;
      }
    }

    const contactPhoneEl = document.getElementById("contactPhoneLink");
    if (contactPhoneEl) {
      const rawPhone = String(data.contactPhone || "").trim();
      const cleanTel = rawPhone.replace(/[^+\d]/g, "");
      if (cleanTel) {
        contactPhoneEl.href = `tel:${cleanTel}`;
        contactPhoneEl.textContent = `📞 ${rawPhone}`;
        contactPhoneEl.hidden = false;
      } else {
        contactPhoneEl.hidden = true;
      }
    }

    const heroEl = document.getElementById("heroAnnouncement");
    if (heroEl) {
      const uiHeroDesc = typeof uiText.heroDesc === "string" ? uiText.heroDesc.trim() : "";
      const isCustomAnnouncement = Boolean(
        uiHeroDesc ||
          (data.announcement &&
            data.announcement !== DEFAULT_ANNOUNCEMENT &&
            data.announcement !== (window.I18N_STRINGS?.en?.heroDesc || ""))
      );
      heroEl.dataset.customLocked = isCustomAnnouncement ? "true" : "false";
      heroEl.textContent = uiHeroDesc || (isCustomAnnouncement ? data.announcement : t("heroDesc") || data.announcement);
    }

    const statPostEl = document.getElementById("statPostName");
    const statTalukEl = document.getElementById("statTalukName");
    const statDistrictEl = document.getElementById("statDistrictName");
    if (statPostEl) {
      const uiPost = typeof uiText.postName === "string" ? uiText.postName.trim() : "";
      const customPost = Boolean(uiPost || (data.location?.post && data.location.post !== DEFAULT_POST_LABEL));
      statPostEl.dataset.customLocked = customPost ? "true" : "false";
      statPostEl.textContent = uiPost || (customPost ? data.location.post : t("postName") || data.location?.post || "");
    }
    if (statTalukEl) {
      const uiTaluk = typeof uiText.talukName === "string" ? uiText.talukName.trim() : "";
      const customTaluk = Boolean(uiTaluk || (data.location?.taluk && data.location.taluk !== DEFAULT_TALUK_LABEL));
      statTalukEl.dataset.customLocked = customTaluk ? "true" : "false";
      statTalukEl.textContent = uiTaluk || (customTaluk ? data.location.taluk : t("talukName") || data.location?.taluk || "");
    }
    if (statDistrictEl) {
      const uiDist = typeof uiText.districtName === "string" ? uiText.districtName.trim() : "";
      const customDistrict = Boolean(uiDist || (data.location?.district && data.location.district !== DEFAULT_DISTRICT_LABEL));
      statDistrictEl.dataset.customLocked = customDistrict ? "true" : "false";
      statDistrictEl.textContent = uiDist || (customDistrict ? data.location.district : t("districtName") || data.location?.district || "");
    }

    const busNoteEl = document.getElementById("busStandNote");
    if (busNoteEl) {
      const uiBusDesc = typeof uiText.busStandDesc === "string" ? uiText.busStandDesc.trim() : "";
      const isCustomBusNote = Boolean(
        uiBusDesc ||
          (data.busStandNote &&
            data.busStandNote !== DEFAULT_BUS_NOTE &&
            data.busStandNote !== (window.I18N_STRINGS?.en?.busStandDesc || ""))
      );
      busNoteEl.dataset.customLocked = isCustomBusNote ? "true" : "false";
      busNoteEl.textContent = uiBusDesc || (isCustomBusNote ? data.busStandNote : t("busStandDesc") || data.busStandNote);
    }

    const mapLink = document.getElementById("busMapLink");
    if (mapLink) {
      mapLink.href = safeHttpUrl(data.busMapUrl, DEFAULT_MAP_URL);
    }

    const poovalurBusNoteEl = document.getElementById("poovalurBusStandNote");
    if (poovalurBusNoteEl) {
      const uiPoovDesc = typeof uiText.poovalurBusStandDesc === "string" ? uiText.poovalurBusStandDesc.trim() : "";
      const isCustomPoovalurBusNote = Boolean(
        uiPoovDesc ||
          (data.poovalurBusStandNote &&
            data.poovalurBusStandNote !== DEFAULT_POOVALUR_BUS_NOTE &&
            data.poovalurBusStandNote !== (window.I18N_STRINGS?.en?.poovalurBusStandDesc || ""))
      );
      poovalurBusNoteEl.dataset.customLocked = isCustomPoovalurBusNote ? "true" : "false";
      poovalurBusNoteEl.textContent =
        uiPoovDesc || (isCustomPoovalurBusNote ? data.poovalurBusStandNote : t("poovalurBusStandDesc") || data.poovalurBusStandNote);
    }

    const poovalurMapLink = document.getElementById("poovalurBusMapLink");
    if (poovalurMapLink) {
      poovalurMapLink.href = safeHttpUrl(data.poovalurBusMapUrl, DEFAULT_POOVALUR_MAP_URL);
    }

    // Highlights (always preserved with safe bundled fallback!)
    const baseHighlights = Array.isArray(window.VILLAGE_DATA?.highlights) ? window.VILLAGE_DATA.highlights : [];
    const highlights = Array.isArray(data.highlights) && data.highlights.length > 0 ? data.highlights : baseHighlights;
    const highlightsEl = document.getElementById("highlightsGrid");
    const highlightsLabel = document.querySelector('[data-i18n="highlightsTitle"]');
    if (highlightsLabel) highlightsLabel.hidden = false;
    if (highlightsEl) {
      highlightsEl.hidden = false;
      highlightsEl.innerHTML = highlights
        .map(
          (h) => `
          <article class="glass-5 info-card">
            <h3>${escapeHtml(h.title)}</h3>
            <p>${escapeHtml(h.desc)}</p>
          </article>`
        )
        .join("");
    }

    // Useful Village Links (Admin-editable)
    const villageLinks = Array.isArray(data.villageLinks) ? data.villageLinks : [];
    const linksWrap = document.getElementById("villageLinksWrap");
    const linksGrid = document.getElementById("villageLinksGrid");
    if (linksWrap && linksGrid) {
      if (villageLinks.length > 0) {
        linksWrap.hidden = false;
        linksGrid.innerHTML = villageLinks
          .map((item) => {
            const href = safeHttpUrl(item.url, "");
            if (!href) return "";
            return `
              <article class="glass-5 info-card village-link-card">
                <h3>${escapeHtml(item.title)}</h3>
                ${item.desc ? `<p>${escapeHtml(item.desc)}</p>` : ""}
                <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="neon-btn service-call-btn">${escapeHtml(t("openLinkBtn") || "Open Link ↗")}</a>
              </article>`;
          })
          .join("");
      } else {
        linksWrap.hidden = true;
        linksGrid.innerHTML = "";
      }
    }

    // Custom External Feedback Link (Admin-editable)
    const customFbWrap = document.getElementById("customFeedbackLinkWrap");
    const customFbBtn = document.getElementById("customFeedbackLinkBtn");
    if (customFbWrap && customFbBtn) {
      const fbUrl = safeHttpUrl(data.adminConfig?.feedbackLinkUrl, "");
      if (fbUrl) {
        customFbBtn.href = fbUrl;
        customFbBtn.textContent = data.adminConfig?.feedbackLinkLabel || "Open Feedback Link";
        customFbWrap.hidden = false;
      } else {
        customFbWrap.hidden = true;
      }
    }

    // Bus Table (Karuppukurichi Bus Stand)
    const buses = Array.isArray(data.buses) ? data.buses : [];
    document.getElementById("busCountTag").textContent = `${buses.length} ${t("busesCountLabel")}`;
    document.getElementById("busTableBody").innerHTML = buses.length
      ? buses
          .map(
            (b) => `
          <tr>
            <td><strong>${escapeHtml(b.time)}</strong></td>
            <td>${escapeHtml(b.route)}</td>
            <td>${escapeHtml(b.type)}</td>
            <td>${escapeHtml(b.note || "-")}</td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="4">${escapeHtml(t("noBusesText"))}</td></tr>`;

    // Bus Table (Poovalur Bus Stand)
    const poovalurBuses = Array.isArray(data.poovalurBuses) ? data.poovalurBuses : [];
    const poovalurCountEl = document.getElementById("poovalurBusCountTag");
    const poovalurBodyEl = document.getElementById("poovalurBusTableBody");
    if (poovalurCountEl) {
      poovalurCountEl.textContent = `${poovalurBuses.length} ${t("busesCountLabel")}`;
    }
    if (poovalurBodyEl) {
      poovalurBodyEl.innerHTML = poovalurBuses.length
        ? poovalurBuses
            .map(
              (b) => `
          <tr>
            <td><strong>${escapeHtml(b.time)}</strong></td>
            <td>${escapeHtml(b.route)}</td>
            <td>${escapeHtml(b.type)}</td>
            <td>${escapeHtml(b.note || "-")}</td>
          </tr>`
            )
            .join("")
        : `<tr><td colspan="4">${escapeHtml(t("noBusesText"))}</td></tr>`;
    }

    // Water Supply
    const waterNotice = data.water?.notice || "";
    const waterSlots = Array.isArray(data.water?.slots) ? data.water.slots : [];
    document.getElementById("waterNotice").textContent = waterNotice;
    document.getElementById("waterGrid").innerHTML = waterSlots
      .map(
        (s) => `
        <article class="glass-5 info-card">
          <h3>${escapeHtml(s.title)}</h3>
          <p><strong>${escapeHtml(s.time)}</strong></p>
          <p>${escapeHtml(s.area)}</p>
        </article>`
      )
      .join("");

    // Location & Post Office
    const loc = data.location || {};
    const villageMapUrl = safeHttpUrl(loc.locationUrl, "");
    document.getElementById("villageLocationDetails").innerHTML = `
      <p><strong>${escapeHtml(t("labelVillage"))}:</strong> ${escapeHtml(loc.village)}</p>
      <p><strong>${escapeHtml(t("labelPost"))}:</strong> ${escapeHtml(loc.post)}</p>
      <p><strong>${escapeHtml(t("labelTaluk"))}:</strong> ${escapeHtml(loc.taluk)}</p>
      <p><strong>${escapeHtml(t("labelDistrict"))}:</strong> ${escapeHtml(loc.district)}</p>
      <p><strong>${escapeHtml(t("labelState"))}:</strong> ${escapeHtml(loc.state)}</p>
      ${
        villageMapUrl
          ? `<a href="${escapeHtml(villageMapUrl)}" target="_blank" rel="noopener noreferrer" class="neon-btn post-map-btn">${escapeHtml(t("openVillageMap"))}</a>`
          : ""
      }
    `;

    const post = data.postOffice || {};
    const postMapUrl = safeHttpUrl(post.locationUrl, "");
    document.getElementById("postOfficeDetails").innerHTML = `
      <p><strong>${escapeHtml(t("labelOffice"))}:</strong> ${escapeHtml(post.name)}</p>
      <p><strong>${escapeHtml(t("labelArea"))}:</strong> ${escapeHtml(post.serving)}</p>
      <p><strong>${escapeHtml(t("labelHours"))}:</strong> ${escapeHtml(post.hours)}</p>
      ${
        postMapUrl
          ? `<a href="${escapeHtml(postMapUrl)}" target="_blank" rel="noopener noreferrer" class="neon-btn post-map-btn">${escapeHtml(t("openPostMap"))}</a>`
          : ""
      }
    `;

    // Taluk Office / VAO (Location & Post section)
    const taluk = data.talukOffice && typeof data.talukOffice === "object" ? data.talukOffice : {};
    const talukTitleEl = document.getElementById("talukOfficeCardTitle");
    const talukTagEl = document.getElementById("talukOfficePhotoTag");
    const talukImgEl = document.getElementById("talukOfficeImg");
    const talukDetailsEl = document.getElementById("talukOfficeDetails");
    if (talukTitleEl) talukTitleEl.textContent = taluk.name || "Avudaiyarkovil Taluk / VAO";
    if (talukTagEl) talukTagEl.textContent = taluk.role || "Revenue & Village Officer";
    const talukSrc = safeMediaSrc(taluk.image || "images/taluk-office.jpg");
    if (talukImgEl && talukSrc) talukImgEl.src = talukSrc;
    if (talukDetailsEl) {
      const talukMapUrl = safeHttpUrl(taluk.locationUrl, "");
      const talukTel = String(taluk.phone || "").replace(/[^+\d]/g, "");
      talukDetailsEl.innerHTML = `
        <p><strong>${escapeHtml(t("labelOffice"))}:</strong> ${escapeHtml(taluk.name || "Avudaiyarkovil Taluk / VAO")}</p>
        ${taluk.address ? `<p><strong>Address:</strong> ${escapeHtml(taluk.address)}</p>` : ""}
        ${taluk.hours ? `<p><strong>${escapeHtml(t("labelHours"))}:</strong> ${escapeHtml(taluk.hours)}</p>` : ""}
        ${talukTel ? `<p><strong>Phone:</strong> <a href="tel:${escapeHtml(talukTel)}">${escapeHtml(taluk.phone)}</a></p>` : ""}
        ${
          talukMapUrl
            ? `<a href="${escapeHtml(talukMapUrl)}" target="_blank" rel="noopener noreferrer" class="neon-btn post-map-btn">Open Taluk Office in Maps</a>`
            : ""
        }
      `;
    }

    // SOS
    const sosList = Array.isArray(data.sos) ? data.sos : [];
    document.getElementById("sosList").innerHTML = sosList
      .map((s) => {
        const cleanTel = String(s.number || "").replace(/[^+\d]/g, "");
        return `
        <li>
          <span>${escapeHtml(s.label)}</span>
          <a href="tel:${escapeHtml(cleanTel)}">${escapeHtml(s.number)}</a>
        </li>`;
      })
      .join("");

    // Village Images (Dynamic or Coming Soon)
    const villageImages = Array.isArray(data.villageImages) ? data.villageImages : [];
    const imgComingSoon = document.getElementById("villageImagesComingSoon");
    const imgPanel = document.getElementById("villageImagesPanel");
    const imgGrid = document.getElementById("villageImagesGrid");
    if (imgComingSoon && imgPanel && imgGrid) {
      if (villageImages.length > 0) {
        imgComingSoon.hidden = true;
        imgPanel.hidden = false;
        imgGrid.innerHTML = villageImages
          .map((item) => {
            const src = safeMediaSrc(item.url);
            return `
              <article class="glass-5 info-card">
                ${
                  src
                    ? `<div class="photo-showcase" style="margin-bottom:12px;">
                        <img src="${escapeHtml(src)}" alt="${escapeHtml(item.title || "Village Image")}" class="media-card-img" loading="lazy" decoding="async" />
                      </div>`
                    : ""
                }
                <h3>${escapeHtml(item.title || "Village Photo")}</h3>
                ${item.caption ? `<p>${escapeHtml(item.caption)}</p>` : ""}
              </article>`;
          })
          .join("");
      } else {
        imgComingSoon.hidden = false;
        imgPanel.hidden = true;
        imgGrid.innerHTML = "";
      }
    }

    // Village Videos (Dynamic or Coming Soon)
    const villageVideos = Array.isArray(data.villageVideos) ? data.villageVideos : [];
    const vidComingSoon = document.getElementById("villageVideosComingSoon");
    const vidPanel = document.getElementById("villageVideosPanel");
    const vidGrid = document.getElementById("villageVideosGrid");
    if (vidComingSoon && vidPanel && vidGrid) {
      if (villageVideos.length > 0) {
        vidComingSoon.hidden = true;
        vidPanel.hidden = false;
        vidGrid.innerHTML = villageVideos
          .map((item) => {
            const embedUrl = getYouTubeEmbedUrl(item.url);
            const mediaSrc = safeMediaSrc(item.url);
            let playerHtml = "";
            if (embedUrl) {
              playerHtml = `<iframe class="video-frame" src="${escapeHtml(embedUrl)}" title="${escapeHtml(item.title || "Village Video")}" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
            } else if (mediaSrc) {
              playerHtml = `<video class="video-frame" controls preload="metadata" src="${escapeHtml(mediaSrc)}"></video>`;
            }
            return `
              <article class="glass-5 info-card">
                ${playerHtml}
                <h3>${escapeHtml(item.title || "Village Video")}</h3>
                ${item.desc ? `<p>${escapeHtml(item.desc)}</p>` : ""}
              </article>`;
          })
          .join("");
      } else {
        vidComingSoon.hidden = false;
        vidPanel.hidden = true;
        vidGrid.innerHTML = "";
      }
    }

    // Events (Dynamic or Coming Soon)
    const events = Array.isArray(data.events) ? data.events : [];
    const eventsComingSoon = document.getElementById("eventsComingSoon");
    const eventsPanel = document.getElementById("eventsPanel");
    const eventsGrid = document.getElementById("eventsGrid");
    if (eventsComingSoon && eventsPanel && eventsGrid) {
      if (events.length > 0) {
        eventsComingSoon.hidden = true;
        eventsPanel.hidden = false;
        eventsGrid.innerHTML = events
          .map(
            (ev) => `
            <article class="glass-5 info-card">
              ${ev.date ? `<div class="event-meta">${escapeHtml(ev.date)}${ev.place ? ` • ${escapeHtml(ev.place)}` : ""}</div>` : ""}
              <h3>${escapeHtml(ev.title)}</h3>
              ${ev.desc ? `<p>${escapeHtml(ev.desc)}</p>` : ""}
            </article>`
          )
          .join("");
      } else {
        eventsComingSoon.hidden = false;
        eventsPanel.hidden = true;
        eventsGrid.innerHTML = "";
      }
    }

    // News & Alerts (Dynamic or Coming Soon)
    const newsList = Array.isArray(data.news) ? data.news : [];
    const newsComingSoon = document.getElementById("newsComingSoon");
    const newsPanel = document.getElementById("newsPanel");
    const newsGrid = document.getElementById("newsGrid");
    if (newsComingSoon && newsPanel && newsGrid) {
      if (newsList.length > 0) {
        newsComingSoon.hidden = true;
        newsPanel.hidden = false;
        newsGrid.innerHTML = newsList
          .map((item) => {
            const cat = String(item.category || "Notice");
            const catLower = cat.toLowerCase();
            const badgeClass =
              catLower.includes("urgent") || catLower.includes("alert")
                ? "urgent"
                : catLower.includes("power") || catLower.includes("eb")
                  ? "power"
                  : "";
            return `
              <article class="glass-5 info-card">
                <span class="news-category-badge ${badgeClass}">${escapeHtml(cat)}</span>
                ${item.date ? `<div class="event-meta">${escapeHtml(item.date)}</div>` : ""}
                <h3>${escapeHtml(item.title)}</h3>
                ${item.desc ? `<p>${escapeHtml(item.desc)}</p>` : ""}
              </article>`;
          })
          .join("");
      } else {
        newsComingSoon.hidden = false;
        newsPanel.hidden = true;
        newsGrid.innerHTML = "";
      }
    }

    // Voice Notes (Admin-Recorded / Uploaded Audio — Listeners Play Only)
    const voiceNotes = Array.isArray(data.voiceNotes) ? data.voiceNotes : [];
    const renderVoiceCard = (item) => {
      const audioSrc = safeMediaSrc(item.url);
      if (!audioSrc) return "";
      return `
        <article class="glass-5 info-card voice-note-card">
          <div class="voice-note-head">
            <h3>🎙️ ${escapeHtml(item.title || "Voice Note")}</h3>
            ${item.date ? `<span class="muted-tag">${escapeHtml(item.date)}</span>` : ""}
          </div>
          ${item.desc ? `<p>${escapeHtml(item.desc)}</p>` : ""}
          <audio class="voice-audio-player" controls preload="metadata" src="${escapeHtml(audioSrc)}"></audio>
        </article>`;
    };
    const voiceHtml = voiceNotes.map(renderVoiceCard).join("");

    const homeVoiceWrap = document.getElementById("homeVoiceNotesWrap");
    const homeVoiceGrid = document.getElementById("homeVoiceNotesGrid");
    if (homeVoiceWrap && homeVoiceGrid) {
      if (voiceNotes.length > 0 && !hiddenSet.has("voice-notes")) {
        homeVoiceWrap.hidden = false;
        homeVoiceGrid.innerHTML = voiceNotes.slice(0, 3).map(renderVoiceCard).join("");
      } else {
        homeVoiceWrap.hidden = true;
        homeVoiceGrid.innerHTML = "";
      }
    }

    const vnComingSoon = document.getElementById("voiceNotesComingSoon");
    const vnPanel = document.getElementById("voiceNotesPanel");
    const vnGrid = document.getElementById("voiceNotesGrid");
    if (vnComingSoon && vnPanel && vnGrid) {
      if (voiceNotes.length > 0) {
        vnComingSoon.hidden = true;
        vnPanel.hidden = false;
        vnGrid.innerHTML = voiceHtml;
      } else {
        vnComingSoon.hidden = false;
        vnPanel.hidden = true;
        vnGrid.innerHTML = "";
      }
    }

    // Shops & Services (Dynamic or Coming Soon)
    const servicesList = Array.isArray(data.services) ? data.services : [];
    const servicesComingSoon = document.getElementById("servicesComingSoon");
    const servicesPanel = document.getElementById("servicesPanel");
    const servicesGrid = document.getElementById("servicesGrid");
    if (servicesComingSoon && servicesPanel && servicesGrid) {
      if (servicesList.length > 0) {
        servicesComingSoon.hidden = true;
        servicesPanel.hidden = false;
        servicesGrid.innerHTML = servicesList
          .map((item) => {
            const cleanTel = String(item.phone || "").replace(/[^+\d]/g, "");
            return `
              <article class="glass-5 info-card">
                ${item.category ? `<span class="news-category-badge">${escapeHtml(item.category)}</span>` : ""}
                <h3>${escapeHtml(item.name)}</h3>
                ${item.hours ? `<div class="event-meta">${escapeHtml(item.hours)}</div>` : ""}
                ${item.note ? `<p>${escapeHtml(item.note)}</p>` : ""}
                ${
                  cleanTel
                    ? `<a href="tel:${escapeHtml(cleanTel)}" class="neon-btn service-call-btn">${escapeHtml(t("callNowBtn") || "Call")}: ${escapeHtml(item.phone)}</a>`
                    : ""
                }
              </article>`;
          })
          .join("");
      } else {
        servicesComingSoon.hidden = false;
        servicesPanel.hidden = true;
        servicesGrid.innerHTML = "";
      }
    }
  }

  // Smooth 60fps Draggable Transparent Liquid Glass Navigation Engine
  const navBar = document.querySelector(".nav-bar");
  const navPill = document.getElementById("navLiquidPill");
  const navTabs = Array.from(document.querySelectorAll(".nav-tab"));

  function isVerticalNav() {
    return document.body.classList.contains("layout-vertical") && window.innerWidth >= 960;
  }

  // Pure GPU transform glide (supports BOTH Horizontal scaleX and Vertical scaleY!)
  function moveLiquidPillTo(pos, size) {
    if (!navPill) return;
    if (isVerticalNav()) {
      const scaleY = Math.max(size, 20) / 40;
      navPill.style.transform = `translate3d(0, ${pos}px, 0) scaleY(${scaleY})`;
    } else {
      const scaleX = Math.max(size, 20) / 100;
      navPill.style.transform = `translate3d(${pos}px, 0, 0) scaleX(${scaleX})`;
    }
    navPill.classList.add("ready");
  }

  function moveLiquidPill(tab) {
    if (!navPill || !tab) return;
    if (isVerticalNav()) {
      moveLiquidPillTo(tab.offsetTop, tab.offsetHeight);
    } else {
      moveLiquidPillTo(tab.offsetLeft, tab.offsetWidth);
    }
  }

  function activateSection(tab, event, scrollTab = true) {
    if (!tab) return;
    const sectionId = tab.dataset.section;
    navTabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    document.querySelectorAll(".page-section").forEach((s) => s.classList.remove("active"));
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    requestAnimationFrame(() => moveLiquidPill(tab));
    spawnTabRipple(tab, event);
    if (scrollTab) {
      tab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
      requestAnimationFrame(() => targetSection.classList.add("active"));
    }
  }

  function spawnTabRipple(tab, event) {
    const old = tab.querySelector(".tab-liquid-ripple");
    if (old) old.remove();
    const rect = tab.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement("span");
    ripple.className = "tab-liquid-ripple";
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    const cx = event?.clientX ? event.clientX - rect.left : rect.width / 2;
    const cy = event?.clientY ? event.clientY - rect.top : rect.height / 2;
    ripple.style.left = `${cx - size / 2}px`;
    ripple.style.top = `${cy - size / 2}px`;
    tab.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  }

  // Click tab to switch
  let suppressClickAfterDrag = false;
  navTabs.forEach((tab) => {
    tab.addEventListener("click", (event) => {
      if (suppressClickAfterDrag) {
        suppressClickAfterDrag = false;
        return;
      }
      activateSection(tab, event, true);
    });
  });

  // Drag the transparent liquid glass pill smoothly across tabs (mouse + touch, Horizontal & Vertical)
  if (navBar && navPill) {
    let isPointerDown = false;
    let isDraggingPill = false;
    let startPos = 0;
    let dragRaf = 0;
    let lastClientX = 0;
    let lastClientY = 0;

    function getNearestTabByPointer(clientX, clientY) {
      const navRect = navBar.getBoundingClientRect();
      const vertical = isVerticalNav();
      const pointerContent = vertical
        ? clientY - navRect.top + navBar.scrollTop
        : clientX - navRect.left + navBar.scrollLeft;
      let nearest = navTabs[0];
      let bestDist = Infinity;
      for (const tab of navTabs) {
        if (tab.hidden) continue;
        const center = vertical
          ? tab.offsetTop + tab.offsetHeight / 2
          : tab.offsetLeft + tab.offsetWidth / 2;
        const dist = Math.abs(pointerContent - center);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = tab;
        }
      }
      return { nearest, pointerContent, vertical };
    }

    function updateDragPill() {
      dragRaf = 0;
      if (!isDraggingPill) return;
      const { nearest, pointerContent, vertical } = getNearestTabByPointer(lastClientX, lastClientY);
      if (!nearest) return;
      if (vertical) {
        const pillHeight = nearest.offsetHeight;
        const minY = 12;
        const maxY = Math.max(minY, navBar.scrollHeight - pillHeight - 12);
        moveLiquidPillTo(Math.min(maxY, Math.max(minY, pointerContent - pillHeight / 2)), pillHeight);
      } else {
        const pillWidth = nearest.offsetWidth;
        const minX = 8;
        const maxX = Math.max(minX, navBar.scrollWidth - pillWidth - 8);
        moveLiquidPillTo(Math.min(maxX, Math.max(minX, pointerContent - pillWidth / 2)), pillWidth);
      }
    }

    navBar.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const startedOnActive = Boolean(e.target.closest(".nav-tab.active"));
      if (e.pointerType === "touch" && !startedOnActive) return;
      isPointerDown = true;
      isDraggingPill = false;
      startPos = isVerticalNav() ? e.clientY : e.clientX;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
    });

    navBar.addEventListener("pointermove", (e) => {
      if (!isPointerDown) return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      const currentPos = isVerticalNav() ? e.clientY : e.clientX;
      if (!isDraggingPill && Math.abs(currentPos - startPos) > 7) {
        isDraggingPill = true;
        navPill.classList.add("dragging");
        try {
          navBar.setPointerCapture(e.pointerId);
        } catch {}
      }
      if (isDraggingPill && !dragRaf) {
        dragRaf = requestAnimationFrame(updateDragPill);
      }
    });

    function finishDrag(e) {
      if (!isPointerDown) return;
      isPointerDown = false;
      if (isDraggingPill) {
        isDraggingPill = false;
        suppressClickAfterDrag = true;
        navPill.classList.remove("dragging");
        const { nearest } = getNearestTabByPointer(e.clientX, e.clientY);
        if (nearest) activateSection(nearest, e, true);
        setTimeout(() => {
          suppressClickAfterDrag = false;
        }, 60);
      }
    }

    navBar.addEventListener("pointerup", finishDrag);
    navBar.addEventListener("pointercancel", finishDrag);
  }

  let resizePillRaf = 0;
  window.addEventListener("resize", () => {
    if (resizePillRaf) cancelAnimationFrame(resizePillRaf);
    resizePillRaf = requestAnimationFrame(() => {
      resizePillRaf = 0;
      moveLiquidPill(document.querySelector(".nav-tab.active"));
    });
  });

  if (navBar) {
    requestAnimationFrame(() => moveLiquidPill(document.querySelector(".nav-tab.active")));
  }

  // Language Selector Setup
  const langSelect = document.getElementById("languageSelect");
  window.INDIAN_LANGUAGES.forEach((lang) => {
    const opt = document.createElement("option");
    opt.value = lang.code;
    opt.textContent = lang.label;
    langSelect.appendChild(opt);
  });

  const savedLang = window.getCurrentLang ? window.getCurrentLang() : localStorage.getItem("kk_lang") || "en";
  const hasSavedLang = window.INDIAN_LANGUAGES.some((l) => l.code === savedLang);
  langSelect.value = hasSavedLang ? savedLang : "en";

  window.onLanguageApplied = function (langCode) {
    renderDashboard();
    updateLiveIstClock();
    requestAnimationFrame(() => moveLiquidPill(document.querySelector(".nav-tab.active")));
    scheduleAutoTranslate(langCode || langSelect.value);
  };

  langSelect.addEventListener("change", (e) => window.applyLanguage(e.target.value));

  // Home Quick Access Shortcuts, Live IST Clock & Share Button
  const quickGrid = document.getElementById("quickActionsGrid");
  if (quickGrid) {
    quickGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump-section]");
      if (!btn) return;
      const targetId = btn.getAttribute("data-jump-section");
      const targetTab = navTabs.find((t) => t.dataset.section === targetId);
      if (targetTab) {
        activateSection(targetTab, e, true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  const liveClockEl = document.getElementById("liveIstClock");
  function updateLiveIstClock() {
    if (!liveClockEl || document.hidden) return;
    const activeLang = langSelect?.value || "en";
    const locale = activeLang === "en" ? "en-IN" : `${activeLang}-IN`;
    try {
      const formatted = new Intl.DateTimeFormat(locale, {
        timeZone: "Asia/Kolkata",
        weekday: "short",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      }).format(new Date());
      liveClockEl.textContent = activeLang === "ta" ? `🕒 ${formatted}` : `🕒 ${formatted} IST`;
    } catch {
      liveClockEl.textContent = `🕒 ${new Date().toLocaleTimeString()}`;
    }
  }
  updateLiveIstClock();
  window.setInterval(updateLiveIstClock, 1000);

  const shareBtn = document.getElementById("shareDashboardBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      const shareUrl = window.location.origin + window.location.pathname;
      const shareTitle = "Karuppukurichi Village Dashboard";
      const shareText = "Check daily bus timings, water supply, post office, and village updates:";
      if (navigator.share) {
        try {
          await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
          return;
        } catch {
          // User cancelled or share unsupported; fall back to WhatsApp share
        }
      }
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${shareTitle}\n${shareText}\n${shareUrl}`)}`,
        "_blank",
        "noopener,noreferrer"
      );
    });
  }

  // Interactive 1–5 Star Rating in Doubts & Feedback
  const fbStarGroup = document.getElementById("fbStarGroup");
  const fbRatingInput = document.getElementById("fbRatingValue");
  const fbRatingText = document.getElementById("fbRatingText");
  const RATING_LABELS = {
    1: "1 / 5 — Needs Improvement",
    2: "2 / 5 — Fair",
    3: "3 / 5 — Good",
    4: "4 / 5 — Very Good",
    5: "5 / 5 — Excellent!"
  };

  function setFeedbackRating(val) {
    const score = Number(val) || 0;
    if (fbRatingInput) fbRatingInput.value = score ? String(score) : "";
    if (fbStarGroup) {
      fbStarGroup.querySelectorAll(".fb-star-btn").forEach((btn) => {
        const starVal = Number(btn.getAttribute("data-rating"));
        btn.classList.toggle("active", starVal <= score);
        btn.setAttribute("aria-checked", starVal === score ? "true" : "false");
      });
    }
    if (fbRatingText) {
      const hintOverride = window.VILLAGE_DATA?.uiText?.fbRatingHint;
      const defaultHint = hintOverride || window.t?.("fbRatingHint") || "Tap a star to rate";
      fbRatingText.textContent = score ? RATING_LABELS[score] : defaultHint;
      scheduleAutoTranslate(langSelect?.value);
    }
  }

  if (fbStarGroup) {
    fbStarGroup.addEventListener("click", (e) => {
      const btn = e.target.closest(".fb-star-btn");
      if (!btn) return;
      const clicked = Number(btn.getAttribute("data-rating"));
      const current = Number(fbRatingInput?.value || 0);
      setFeedbackRating(current === clicked ? 0 : clicked);
    });
  }

  // Feedback Form (Direct server delivery to Admin Email — no Email App redirect)
  const feedbackFormEl = document.getElementById("feedbackForm");
  feedbackFormEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    const t = window.t || ((k) => k);
    const statusEl = document.getElementById("fbStatus");
    const submitBtn = document.getElementById("fbSubmitBtn");
    const defaultBtnText = submitBtn.textContent;

    const name = document.getElementById("fbName").value.trim().slice(0, 80);
    const native = (document.getElementById("fbNative")?.value || "").trim().slice(0, 80);
    const phone = document.getElementById("fbPhone").value.trim().slice(0, 20);
    const topic = (document.getElementById("fbTopic")?.value || "General Doubt").trim().slice(0, 60);
    const rating = Number(fbRatingInput?.value || 0) || "";
    const message = document.getElementById("fbMsg").value.trim().slice(0, 1000);
    const honeypot = (document.getElementById("fbWebsite")?.value || "").trim();
    const dateStr = new Date().toLocaleString();

    // Silent anti-bot honeypot check
    if (honeypot) {
      e.target.reset();
      setFeedbackRating(0);
      return;
    }

    // Short client-side rate limit (5 seconds cooldown between successful submissions)
    const lastSent = Number(localStorage.getItem("kk_fb_last_sent") || 0);
    const waitMs = 5000 - (Date.now() - lastSent);
    if (waitMs > 0) {
      statusEl.className = "error-text";
      statusEl.textContent = `Please wait ${Math.ceil(waitMs / 1000)}s before sending another message.`;
      return;
    }

    // Save local backup copy (capped to latest 50 entries)
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem("kk_feedbacks") || "[]");
    } catch {
      list = [];
    }
    list.push({ name, native, phone, topic, rating, message, date: dateStr });
    if (list.length > 50) list = list.slice(-50);
    localStorage.setItem("kk_feedbacks", JSON.stringify(list));

    const activeData = getActiveData();
    const targetEmail = (activeData.adminConfig?.feedbackEmail || "").trim();

    if (!targetEmail) {
      statusEl.className = "error-text";
      statusEl.textContent = t("fbNotConfigured");
      e.target.reset();
      setFeedbackRating(0);
      return;
    }

    const canFetch = window.location.protocol === "http:" || window.location.protocol === "https:";
    if (!canFetch) {
      statusEl.className = "error-text";
      statusEl.textContent = "Please open the live website to send feedback directly to admin email.";
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = t("fbSending") || "Sending...";
    statusEl.className = "success-text";
    statusEl.textContent = t("fbSending");

    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeoutId = controller ? window.setTimeout(() => controller.abort(), 8000) : 0;

    try {
      let delivered = false;
      try {
        const cfg = await window.VillageContent?.getConfig?.();
        const web3Key = (cfg?.web3formsAccessKey || "").trim();
        if (web3Key) {
          const formData = new FormData();
          formData.append("access_key", web3Key);
          formData.append("subject", `[${topic}] Karuppukurichi Feedback from ${name}${native ? ` (${native})` : ""}`);
          formData.append("from_name", "KKC Village Dashboard");
          formData.append("name", name);
          formData.append("nativePlace", native || "Not provided");
          formData.append("topic", topic);
          formData.append("phone", phone || "Not provided");
          formData.append("appRating", rating ? `${rating} / 5 Stars` : "Not rated");
          formData.append("submittedAt", dateStr);
          formData.append("message", message);

          const w3Res = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            signal: controller ? controller.signal : undefined,
            body: formData
          });
          const w3Payload = await w3Res.json().catch(() => ({}));
          if (w3Res.ok && w3Payload.success) {
            delivered = true;
          }
        }
      } catch {
        // Fall back to /api/feedback relay below
      }

      if (!delivered) {
        const res = await fetch("/api/feedback", {
          method: "POST",
          signal: controller ? controller.signal : undefined,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            name,
            phone: phone || "Not provided",
            rating,
            message,
            submittedAt: dateStr
          })
        });

        const payload = await res.json().catch(() => ({}));
        if (!res.ok || !payload.ok) {
          throw new Error(payload.error || "Could not deliver feedback to admin email.");
        }
      }

      localStorage.setItem("kk_fb_last_sent", String(Date.now()));
      statusEl.className = "success-text";
      statusEl.textContent = t("fbSentEmail");
      e.target.reset();
      setFeedbackRating(0);
    } catch (err) {
      statusEl.className = "error-text";
      statusEl.textContent =
        err?.name === "AbortError"
          ? "Request timed out. Please try again in a moment."
          : err?.message || "Could not send feedback right now. Please try again.";
    } finally {
      if (timeoutId) window.clearTimeout(timeoutId);
      submitBtn.disabled = false;
      submitBtn.textContent = defaultBtnText;
    }
  });

  function applyPublishedRow(row) {
    if (!row || !row.content || !Object.keys(row.content).length) return;
    const previous = window.VILLAGE_DATA;
    window.VILLAGE_DATA = {
      ...previous,
      ...row.content,
      images: { ...(previous.images || {}), ...(row.content.images || {}) },
      water: {
        ...(previous.water || {}),
        ...(row.content.water || {}),
        slots: Array.isArray(row.content.water?.slots) ? row.content.water.slots : previous.water?.slots || []
      },
      location: { ...(previous.location || {}), ...(row.content.location || {}) },
      postOffice: { ...(previous.postOffice || {}), ...(row.content.postOffice || {}) },
      villageLinks: Array.isArray(row.content.villageLinks) ? row.content.villageLinks : previous.villageLinks || [],
      uiText: {
        ...(previous.uiText || {}),
        ...(row.content.uiText && typeof row.content.uiText === "object" ? row.content.uiText : {})
      },
      controls: {
        ...(previous.controls || {}),
        ...(row.content.controls && typeof row.content.controls === "object" ? row.content.controls : {})
      },
      adminConfig: {
        feedbackEmail: row.content.adminConfig?.feedbackEmail ?? previous.adminConfig?.feedbackEmail ?? "",
        feedbackLinkUrl: row.content.adminConfig?.feedbackLinkUrl ?? previous.adminConfig?.feedbackLinkUrl ?? "",
        feedbackLinkLabel: row.content.adminConfig?.feedbackLinkLabel ?? previous.adminConfig?.feedbackLinkLabel ?? "Open Feedback Link"
      }
    };
    if (JSON.stringify(window.VILLAGE_DATA) !== JSON.stringify(previous)) {
      if (typeof window.applyFestivalEffects === "function") {
        window.applyFestivalEffects(window.VILLAGE_DATA.controls);
      }
      // If admin changed default theme and visitor hasn't picked a custom theme, apply it live
      try {
        if (!localStorage.getItem("kk_color_mode") && window.VILLAGE_DATA.controls?.defaultTheme) {
          const ts = document.getElementById("themeModeSelect");
          if (ts) {
            ts.value = window.VILLAGE_DATA.controls.defaultTheme;
            ts.dispatchEvent(new Event("change"));
          }
        }
      } catch {}
      if (window.applyLanguage) window.applyLanguage(langSelect.value);
      else renderDashboard();
    }
  }

  let contentRefreshPending = false;
  async function refreshPublishedContent() {
    if (contentRefreshPending || document.hidden || !/^https?:$/.test(location.protocol)) return;
    contentRefreshPending = true;
    try {
      const row = await window.VillageContent.getContent();
      hasRemoteDatabase = true;
      applyPublishedRow(row);
    } catch (error) {
      try {
        const snapshotRes = await fetch("data/published-content.json", { cache: "no-store" });
        if (snapshotRes.ok) {
          const snapshotRow = await snapshotRes.json();
          applyPublishedRow(snapshotRow);
        }
      } catch {
        // Ignore fallback fetch error
      }
      if (!isLocalPreviewHost()) {
        console.warn("Published content refresh skipped (using cached/bundled data):", error?.message || error);
      } else {
        renderDashboard();
      }
    } finally {
      contentRefreshPending = false;
    }
  }

  window.addEventListener("storage", (e) => {
    if (e.key === "kk_weekly_data") {
      if (/^https?:$/.test(location.protocol)) {
        void refreshPublishedContent();
      } else {
        renderDashboard();
      }
    }
  });

  if (typeof BroadcastChannel === "function") {
    const updateChannel = new BroadcastChannel("kk_site_updates");
    updateChannel.addEventListener("message", (e) => {
      if (e.data?.type === "site_content_updated") {
        void refreshPublishedContent();
      }
    });
  }

  if (/^https?:$/.test(location.protocol)) {
    void refreshPublishedContent();
    window.setInterval(refreshPublishedContent, 30000);
    window.addEventListener("focus", refreshPublishedContent);
    document.addEventListener("visibilitychange", refreshPublishedContent);
  }

  renderDashboard();
  window.applyLanguage(langSelect.value);

  // Direct section hash navigation (e.g. #feedback, #bus, #water)
  function activateTabFromHash() {
    const hashId = window.location.hash.replace(/^#/, "").trim();
    if (!hashId) return;
    const matchTab = navTabs.find((tab) => tab.dataset.section === hashId);
    if (matchTab) {
      activateSection(matchTab, null, true);
    }
  }
  activateTabFromHash();
  window.addEventListener("hashchange", activateTabFromHash);

  const directFbLink = document.getElementById("directFeedbackPageLink");
  if (directFbLink) {
    directFbLink.addEventListener("click", async (e) => {
      e.preventDefault();
      const fbUrl = `${window.location.origin}${window.location.pathname}#feedback`;
      window.location.hash = "feedback";
      if (navigator.share) {
        try {
          await navigator.share({
            title: "Karuppukurichi Doubts & Feedback",
            text: "Send your village doubts or feedback directly:",
            url: fbUrl
          });
          return;
        } catch {
          // Ignore cancelled share
        }
      }
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`Karuppukurichi Doubts & Feedback:\n${fbUrl}`)}`,
        "_blank",
        "noopener,noreferrer"
      );
    });
  }

  // User Color Theme Selector (Default always shown first for all visitors)
  (function initUserColorTheme() {
    const THEME_KEY = "kk_color_mode";
    const ALLOWED_THEMES = [
      "default",
      "classic",
      "dark",
      "light",
      "neon",
      "liquid-glass",
      "emerald",
      "sunset",
      "gold",
      "ocean",
      "cosmic",
      "solo-leveling",
      "sukuna-shrine",
      "gojo-void"
    ];
    const THEME_CLASSES = ALLOWED_THEMES.filter((t) => t !== "default").map((t) => `theme-${t}`);
    const themeSelect = document.getElementById("themeModeSelect");
    if (!themeSelect) return;

    function applyColorTheme(mode) {
      const validMode = ALLOWED_THEMES.includes(mode) ? mode : "default";
      document.body.classList.remove(...THEME_CLASSES);
      if (validMode !== "default") {
        document.body.classList.add(`theme-${validMode}`);
      }
      themeSelect.value = validMode;
    }

    let savedMode = window.VILLAGE_DATA?.controls?.defaultTheme || "default";
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored && ALLOWED_THEMES.includes(stored)) savedMode = stored;
    } catch {}
    if (!ALLOWED_THEMES.includes(savedMode)) savedMode = "default";
    applyColorTheme(savedMode);

    themeSelect.addEventListener("change", (e) => {
      const nextMode = e.target.value;
      try {
        localStorage.setItem(THEME_KEY, nextMode);
      } catch {}
      applyColorTheme(nextMode);
    });
  })();

  // Visitor Layout Mode Selector (Horizontal / Vertical Sidebar)
  (function initLayoutModeSelector() {
    const LAYOUT_KEY = "kk_layout_mode";
    const layoutSelect = document.getElementById("layoutModeSelect");
    if (!layoutSelect) return;

    layoutSelect.addEventListener("change", (e) => {
      const next = e.target.value === "vertical" ? "vertical" : "horizontal";
      try { localStorage.setItem(LAYOUT_KEY, next); } catch {}
      document.body.classList.toggle("layout-vertical", next === "vertical");
      requestAnimationFrame(() => moveLiquidPill(document.querySelector(".nav-tab.active")));
    });
  })();

  // Prevent copy, cut, drag, non-editable right-click, and text selection on the public dashboard
  // (Paste via Ctrl+V / Cmd+V / right-click / long-press remains enabled inside every input/textarea.)
  (function initCopyProtect() {
    const isEnabled = () => getActiveData().controls?.enableCopyProtect !== false;
    const isEditable = (el) => {
      const tag = el?.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || Boolean(el?.isContentEditable);
    };
    const blockEvent = (e) => {
      if (!isEnabled()) return;
      if (e.type === "contextmenu" && isEditable(e.target)) return;
      e.preventDefault();
      return false;
    };

    ["copy", "cut", "contextmenu", "dragstart"].forEach((evt) => {
      document.addEventListener(evt, blockEvent, true);
    });

    document.addEventListener(
      "selectstart",
      (e) => {
        if (!isEnabled()) return;
        if (isEditable(e.target)) return;
        e.preventDefault();
      },
      true
    );

    document.addEventListener(
      "keydown",
      (e) => {
        if (!isEnabled()) return;
        const mod = e.ctrlKey || e.metaKey;
        if (!mod) return;
        const key = String(e.key || "").toLowerCase();
        if (key === "c" || key === "x" || key === "u" || key === "s" || key === "p") {
          e.preventDefault();
          return false;
        }
        if (key === "a") {
          if (!isEditable(e.target)) {
            e.preventDefault();
            return false;
          }
        }
      },
      true
    );
  })();

  // =========================================================
  // 📢 LIVE SCROLLING TICKER + 🚌 NEXT BUS SMART COUNTDOWN
  // =========================================================
  var nextBusTimer = null;

  function parseTimeToMinutes(raw) {
    const m = String(raw || "").trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!m) return null;
    let h = Number(m[1]);
    const min = Number(m[2]);
    const ap = (m[3] || "").toUpperCase();
    if (ap === "PM" && h < 12) h += 12;
    if (ap === "AM" && h === 12) h = 0;
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return h * 60 + min;
  }

  function getIstNowParts() {
    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(new Date());
      const h = Number(parts.find((p) => p.type === "hour")?.value || 0);
      const m = Number(parts.find((p) => p.type === "minute")?.value || 0);
      return { hour: h, minute: m, totalMinutes: h * 60 + m };
    } catch {
      const d = new Date();
      return { hour: d.getHours(), minute: d.getMinutes(), totalMinutes: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function getGreetingByHour(h) {
    if (h >= 5 && h < 12) return "🌅 Good Morning, Karuppukurichi";
    if (h >= 12 && h < 17) return "☀️ Good Afternoon, Karuppukurichi";
    if (h >= 17 && h < 21) return "🌇 Good Evening, Karuppukurichi";
    return "🌙 Good Night, Karuppukurichi";
  }

  function updateTickerAndNextBus(data, ctrl) {
    const tickerBar = document.getElementById("villageTickerBar");
    const tickerTrack = document.getElementById("villageTickerTrack");
    if (tickerBar && tickerTrack) {
      if (ctrl?.showTicker === false) {
        tickerBar.hidden = true;
      } else {
        const customTicker = typeof ctrl?.tickerText === "string" ? ctrl.tickerText.trim() : "";
        const items = customTicker
          ? customTicker.split("•").map((s) => s.trim()).filter(Boolean)
          : [
              data.villageName || "Karuppukurichi Village Portal",
              "🚌 Daily Bus Timings for Karuppukurichi & Poovalur",
              data.water?.morning ? `💧 Morning Water: ${data.water.morning}` : "💧 Daily Water Supply Schedules",
              data.postOffice?.hours ? `📮 Post Office: ${data.postOffice.hours}` : "📮 Poovalur Post Office",
              "🚨 Emergency SOS: 112 • Ambulance: 108 • Police: 100"
            ];
        const html = items.map((txt) => `<span>${escapeHtml(txt)}</span>`).join("<span>•</span>");
        tickerTrack.innerHTML = `${html}<span>•</span>${html}`;
        tickerBar.hidden = false;
      }
    }

    const card = document.getElementById("nextBusLiveCard");
    if (!card) return;
    if (ctrl?.showNextBusCard === false) {
      card.hidden = true;
      return;
    }

    const renderCountdown = () => {
      if (document.hidden && card.dataset.hasRendered === "1") return;
      const now = new Date();
      const ist = getIstNowParts();
      const istClockStr = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      }).format(now).toUpperCase();
      const istSecParts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        second: "2-digit"
      }).formatToParts(now);
      const nowSec = Number(istSecParts.find((p) => p.type === "second")?.value || 0);
      const totalNowSec = ist.totalMinutes * 60 + nowSec;

      const greetEl = document.getElementById("liveGreetingChip");
      if (greetEl) greetEl.textContent = `${getGreetingByHour(ist.hour)} • 🕒 ${istClockStr} IST`;

      const allBuses = [
        ...(Array.isArray(data.buses) ? data.buses.map((b) => ({ ...b, stand: "Karuppukurichi" })) : []),
        ...(Array.isArray(data.poovalurBuses) ? data.poovalurBuses.map((b) => ({ ...b, stand: "Poovalur" })) : [])
      ]
        .map((b) => ({ ...b, mins: parseTimeToMinutes(b.time) }))
        .filter((b) => b.mins !== null);

      const routeEl = document.getElementById("nextBusRouteText");
      const metaEl = document.getElementById("nextBusMetaText");
      const pillEl = document.getElementById("nextBusCountdownPill");
      if (!allBuses.length) {
        if (routeEl) routeEl.textContent = "Karuppukurichi & Poovalur Bus Schedules";
        if (metaEl) metaEl.textContent = "Tap to view all daily bus timings";
        if (pillEl) pillEl.textContent = "View Live";
        card.hidden = false;
        card.dataset.hasRendered = "1";
        return;
      }

      const upcoming = allBuses
        .map((b) => {
          const targetSec = b.mins * 60;
          const diffSec = targetSec >= totalNowSec ? targetSec - totalNowSec : targetSec + 86400 - totalNowSec;
          return { ...b, diffSec, tomorrow: targetSec < totalNowSec };
        })
        .sort((a, b) => a.diffSec - b.diffSec)[0];

      const hrs = Math.floor(upcoming.diffSec / 3600);
      const mins = Math.floor((upcoming.diffSec % 3600) / 60);
      const secs = upcoming.diffSec % 60;
      const countdownText = upcoming.diffSec === 0
        ? "Departing Now"
        : hrs > 0
          ? `in ${hrs}h ${String(mins).padStart(2, "0")}m ${String(secs).padStart(2, "0")}s`
          : mins > 0
            ? `in ${mins}m ${String(secs).padStart(2, "0")}s`
            : `in ${secs}s`;

      if (routeEl) routeEl.textContent = `${upcoming.time} • ${upcoming.route || "Village Bus"}`;
      if (metaEl) metaEl.textContent = `${upcoming.stand} Bus Stand${upcoming.type ? ` • ${upcoming.type}` : ""}${upcoming.tomorrow ? " (Tomorrow)" : ""}`;
      if (pillEl) pillEl.textContent = countdownText;
      card.hidden = false;
      card.dataset.hasRendered = "1";
    };

    renderCountdown();
    if (window.__kkLiveBusTimer) clearInterval(window.__kkLiveBusTimer);
    window.__kkLiveBusTimer = window.setInterval(renderCountdown, 1000);
    if (!card.dataset.clickBound) {
      card.dataset.clickBound = "1";
      card.addEventListener("click", () => {
        const busTab = document.querySelector('.nav-tab[data-section="bus"]');
        if (busTab) busTab.click();
      });
    }
    if (nextBusTimer) clearInterval(nextBusTimer);
    nextBusTimer = window.setInterval(renderCountdown, 30000);
  }

  // =========================================================
  // v2.8.0: LIVE WEATHER, VILLAGE OFFICIALS & QUICK POLL
  // =========================================================
  var liveWeatherTimer = null;
  var liveWeatherInFlight = null;
  var liveWeatherLastAt = 0;
  var liveWeatherLastKey = "";
  var DEFAULT_VILLAGE_MAP_URL = "https://maps.app.goo.gl/LXjTgxPcFBAu3ACi9";
  var DEFAULT_VILLAGE_LAT = 10.0668053;
  var DEFAULT_VILLAGE_LON = 79.0934544;

  function renderCommunityFeaturesV28(data) {
    // 1. Weather & Farming Advisory Card + Welcome Open Map Button
    const waWrap = document.getElementById("homeWeatherWrap");
    const wa = data.weatherAdvisory && typeof data.weatherAdvisory === "object" ? data.weatherAdvisory : {};
    const mapHref = safeHttpUrl(wa.mapUrl, DEFAULT_VILLAGE_MAP_URL);
    const heroMapBtn = document.getElementById("heroOpenMapBtn");
    if (heroMapBtn) heroMapBtn.href = mapHref;

    if (waWrap) {
      if (wa.enabled !== false) {
        const titleEl = document.getElementById("homeWeatherSectionTitle");
        const badgeEl = document.getElementById("homeWeatherBadge");
        const tempEl = document.getElementById("homeWeatherTemp");
        const metaEl = document.getElementById("homeWeatherMeta");
        const tipEl = document.getElementById("homeWeatherTip");
        const iconEl = document.getElementById("homeWeatherIconOrb");
        const stampEl = document.getElementById("homeWeatherLiveStamp");
        const refreshBtn = document.getElementById("homeWeatherRefreshBtn");
        const mapLink = document.getElementById("homeWeatherMapLink");

        if (titleEl) titleEl.textContent = wa.title || "🌤️ Live Weather & Farming Advisory";
        if (badgeEl) badgeEl.textContent = wa.badge || "Village Update";
        if (tempEl) tempEl.textContent = wa.temp || "Loading live weather…";
        if (metaEl) {
          metaEl.textContent = wa.meta || "";
          metaEl.hidden = !wa.meta;
        }
        if (tipEl) {
          tipEl.textContent = wa.tip || "";
          tipEl.hidden = !wa.tip;
        }
        if (mapLink) mapLink.href = mapHref;
        waWrap.hidden = false;

        const lat = Number.isFinite(Number(wa.lat)) ? Number(wa.lat) : DEFAULT_VILLAGE_LAT;
        const lon = Number.isFinite(Number(wa.lon)) ? Number(wa.lon) : DEFAULT_VILLAGE_LON;

        const coordKey = `${lat},${lon}`;
        const fetchLiveWeather = async (isManual = false) => {
          if (wa.liveEnabled === false) {
            if (stampEl) stampEl.textContent = "📍 Karuppukurichi Central • Manual Mode";
            return;
          }
          if (!isManual && document.hidden) return;
          if (!isManual && liveWeatherInFlight) return liveWeatherInFlight;
          if (!isManual && liveWeatherLastKey === coordKey && Date.now() - liveWeatherLastAt < 60 * 1000) {
            return;
          }
          if (refreshBtn) refreshBtn.disabled = true;
          liveWeatherInFlight = (async () => {
            try {
              const resp = await fetch(`/api/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`, {
                cache: "no-store"
              });
              if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
              const live = await resp.json();
              if (live && typeof live.tempText === "string") {
                liveWeatherLastAt = Date.now();
                liveWeatherLastKey = coordKey;
                if (badgeEl && live.badge) badgeEl.textContent = `● LIVE • ${live.badge}`;
                if (tempEl) tempEl.textContent = live.tempText;
                if (metaEl && live.metaText) {
                  metaEl.textContent = live.metaText;
                  metaEl.hidden = false;
                }
                if (tipEl && live.tip) {
                  tipEl.textContent = live.tip;
                  tipEl.hidden = false;
                }
                if (iconEl && live.icon) iconEl.textContent = live.icon;
                if (stampEl) {
                  const nowStr = new Date().toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                    timeZone: "Asia/Kolkata"
                  });
                  stampEl.textContent = `📍 Karuppukurichi Central • Updated ${nowStr} IST`;
                }
              }
            } catch {
              if (stampEl) stampEl.textContent = "📍 Karuppukurichi Central • Cached Advisory";
            } finally {
              liveWeatherInFlight = null;
              if (refreshBtn) refreshBtn.disabled = false;
            }
          })();
          return liveWeatherInFlight;
        };

        if (refreshBtn && !refreshBtn.dataset.bound) {
          refreshBtn.dataset.bound = "1";
          refreshBtn.addEventListener("click", () => fetchLiveWeather(true));
        }

        if (wa.liveEnabled !== false) {
          fetchLiveWeather(false);
          if (liveWeatherTimer) clearInterval(liveWeatherTimer);
          liveWeatherTimer = window.setInterval(() => fetchLiveWeather(false), 10 * 60 * 1000);
        } else if (liveWeatherTimer) {
          clearInterval(liveWeatherTimer);
          liveWeatherTimer = null;
        }
      } else {
        waWrap.hidden = true;
        if (liveWeatherTimer) {
          clearInterval(liveWeatherTimer);
          liveWeatherTimer = null;
        }
      }
    }

    // 2. Village Officials & Key Contacts Directory
    const offWrap = document.getElementById("homeOfficialsWrap");
    const offGrid = document.getElementById("homeOfficialsGrid");
    if (offWrap && offGrid) {
      const officials = Array.isArray(data.officials) ? data.officials.filter((o) => o && o.name) : [];
      if (officials.length > 0) {
        offWrap.hidden = false;
        offGrid.innerHTML = officials
          .map((item) => {
            const cleanPhone = String(item.phone || "").replace(/[^0-9+]/g, "");
            return `
              <article class="glass-5 info-card official-card v28-pop-card">
                <span class="neon-pill official-role-pill">${escapeHtml(item.role || "Village Contact")}</span>
                <h3>${escapeHtml(item.name)}</h3>
                ${item.hours ? `<p class="official-hours">🕒 ${escapeHtml(item.hours)}</p>` : ""}
                ${cleanPhone ? `<a href="tel:${escapeHtml(cleanPhone)}" class="neon-btn service-call-btn">📞 ${escapeHtml(item.phone)}</a>` : ""}
              </article>`;
          })
          .join("");
      } else {
        offWrap.hidden = true;
        offGrid.innerHTML = "";
      }
    }

    // 3. Interactive Community Quick Poll (local device vote persistence)
    const pollWrap = document.getElementById("homePollWrap");
    const pollOptionsEl = document.getElementById("homePollOptions");
    if (pollWrap && pollOptionsEl) {
      const poll = data.communityPoll && typeof data.communityPoll === "object" ? data.communityPoll : null;
      const opts = Array.isArray(poll?.options) ? poll.options.map((o) => String(o || "").trim()).filter(Boolean) : [];
      if (poll && poll.enabled !== false && poll.question && opts.length >= 2) {
        const badgeEl = document.getElementById("homePollBadge");
        const qEl = document.getElementById("homePollQuestion");
        const noteEl = document.getElementById("homePollNote");
        const resetBtn = document.getElementById("homePollResetBtn");
        if (badgeEl) badgeEl.textContent = poll.badge || "Community Poll";
        if (qEl) qEl.textContent = poll.question;
        if (noteEl) noteEl.textContent = poll.note || "Your selection is saved privately on this device.";

        const voteKey = `kk_poll_vote_v28_${poll.question.slice(0, 48).replace(/\s+/g, "_")}`;
        let selectedIdx = -1;
        try {
          const saved = localStorage.getItem(voteKey);
          if (saved !== null && Number.isInteger(Number(saved))) {
            const n = Number(saved);
            if (n >= 0 && n < opts.length) selectedIdx = n;
          }
        } catch {}

        const drawOptions = () => {
          const voted = selectedIdx >= 0;
          if (resetBtn) resetBtn.hidden = !voted;
          pollOptionsEl.innerHTML = opts
            .map((label, idx) => {
              const isSelected = idx === selectedIdx;
              const fillScale = isSelected ? 1 : 0;
              return `
                <button type="button" class="poll-option-btn${isSelected ? " is-selected" : ""}" data-poll-idx="${idx}" role="radio" aria-checked="${isSelected ? "true" : "false"}">
                  <span class="poll-bar-fill" style="transform: scaleX(${fillScale});" aria-hidden="true"></span>
                  <span class="poll-opt-label">${isSelected ? "✅ " : ""}${escapeHtml(label)}</span>
                  <span class="poll-opt-tag">${isSelected ? "Voted" : "Tap"}</span>
                </button>`;
            })
            .join("");

          pollOptionsEl.querySelectorAll("[data-poll-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const idx = Number(btn.dataset.pollIdx);
              if (!Number.isInteger(idx) || idx < 0 || idx >= opts.length) return;
              selectedIdx = idx;
              try {
                localStorage.setItem(voteKey, String(idx));
              } catch {}
              drawOptions();
            });
          });
        };

        if (resetBtn) {
          resetBtn.onclick = () => {
            selectedIdx = -1;
            try {
              localStorage.removeItem(voteKey);
            } catch {}
            drawOptions();
          };
        }

        drawOptions();
        pollWrap.hidden = false;
      } else {
        pollWrap.hidden = true;
      }
    }

    // 4. Security Policy, GPL-3.0 License & Terms (both Home Screen & dedicated tab, v4.1.0)
    const secWrap = document.getElementById("homeSecurityPolicyWrap");
    const homeSecWrap = document.getElementById("homeScreenSecurityWrap");
    const secTab = document.querySelector('.nav-tab[data-section="security-policy"]');
    if (secWrap) {
      const sp = data.securityPolicy && typeof data.securityPolicy === "object" ? data.securityPolicy : {};
      if (sp.enabled === false) {
        secWrap.hidden = true;
        if (homeSecWrap) homeSecWrap.hidden = true;
        if (secTab) secTab.hidden = true;
      } else {
        secWrap.hidden = false;
        if (homeSecWrap) homeSecWrap.hidden = false;
        if (secTab && !hiddenSet.has("security-policy")) secTab.hidden = false;
        const supVer = sp.supportedVersion || "4.1.x";
        const unsupVer = sp.unsupportedVersion || "< 4.1.0";
        const badgeEl = document.getElementById("secPolicyBadge");
        const homeBadgeEl = document.getElementById("homeSecBadge");
        const supCell = document.getElementById("secSupportedVerCell");
        const unsupCell = document.getElementById("secUnsupportedVerCell");
        const homeSupCell = document.getElementById("homeSecSupCell");
        const homeUnsupCell = document.getElementById("homeSecUnsupCell");
        const ackEl = document.getElementById("secAckTime");
        const planEl = document.getElementById("secPlanTime");
        const advLink = document.getElementById("secAdvisoryLink");
        const licLink = document.getElementById("secLicenseLink");
        const termsEl = document.getElementById("secTermsSummary");
        const termsLink = document.getElementById("secTermsLink");
        const badgeText = `${sp.license || "GPL-3.0"} • Supported: ${supVer}`;
        if (badgeEl) badgeEl.textContent = badgeText;
        if (homeBadgeEl) homeBadgeEl.textContent = badgeText;
        if (supCell) supCell.textContent = supVer;
        if (unsupCell) unsupCell.textContent = unsupVer;
        if (homeSupCell) homeSupCell.textContent = supVer;
        if (homeUnsupCell) homeUnsupCell.textContent = unsupVer;
        if (ackEl) ackEl.textContent = sp.ackTimeline || "Within 48 hours";
        if (planEl) planEl.textContent = sp.planTimeline || "Within 5 business days";
        if (advLink) advLink.href = safeHttpUrl(sp.advisoryUrl, "https://github.com/Hariharasudhan008-R/kkc-village-dashboard/security/advisories/new");
        if (licLink) licLink.href = safeHttpUrl(sp.licenseUrl, "https://github.com/Hariharasudhan008-R/kkc-village-dashboard/blob/main/LICENSE");
        if (termsEl && sp.termsSummary) termsEl.textContent = sp.termsSummary;
        if (termsLink) termsLink.href = safeHttpUrl(sp.termsUrl, "https://github.com/Hariharasudhan008-R/kkc-village-dashboard/blob/main/TERMS.md");
      }
    }
  }
})();
