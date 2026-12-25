(function () {
  const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
  let idleTimer = 0;

  function isSafeUrlOrPath(value) {
    const trimmed = String(value ?? "").trim();
    if (!trimmed) return true;
    if (/^(javascript|vbscript|data|file):/i.test(trimmed)) return false;
    if (/^(images\/|videos\/|\.\/|\.\.\/)/i.test(trimmed)) return true;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (adminApp && !adminApp.hidden) {
      idleTimer = setTimeout(() => {
        window.VillageContent.signOut().then(() => {
          showAuthGate();
          authStatus.textContent = "Admin panel locked after 15 minutes of inactivity.";
        }).catch((error) => {
          showAuthGate();
          authStatus.textContent = `Session ended locally. Sign-out could not reach Supabase: ${error.message}`;
        });
      }, IDLE_TIMEOUT_MS);
    }
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadData() {
    const base = structuredClone(window.VILLAGE_DATA);
    base.adminConfig = base.adminConfig || { feedbackEmail: "" };

    const saved = localStorage.getItem("kk_weekly_data");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        // A newer bundled data file always wins over a stale local draft.
        const baseStamp = base.savedAt || base.lastUpdated || "";
        const localStamp = parsed.savedAt || "";
        if (baseStamp && localStamp && baseStamp > localStamp) {
          return base;
        }

        parsed.adminConfig = parsed.adminConfig || {};

        const merged = {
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
          buses: Array.isArray(parsed.buses) ? parsed.buses : base.buses || [],
          poovalurBuses: Array.isArray(parsed.poovalurBuses) ? parsed.poovalurBuses : base.poovalurBuses || [],
          highlights: Array.isArray(parsed.highlights) ? parsed.highlights : base.highlights || [],
          sos: Array.isArray(parsed.sos) ? parsed.sos : base.sos || [],
          events: Array.isArray(parsed.events) ? parsed.events : base.events || [],
          villageImages: Array.isArray(parsed.villageImages) ? parsed.villageImages : base.villageImages || [],
          villageVideos: Array.isArray(parsed.villageVideos) ? parsed.villageVideos : base.villageVideos || [],
          news: Array.isArray(parsed.news) ? parsed.news : base.news || [],
          services: Array.isArray(parsed.services) ? parsed.services : base.services || [],
          villageLinks: Array.isArray(parsed.villageLinks) ? parsed.villageLinks : base.villageLinks || [],
          adminConfig: {
            feedbackEmail: parsed.adminConfig?.feedbackEmail || base.adminConfig.feedbackEmail || "",
            feedbackLinkUrl: parsed.adminConfig?.feedbackLinkUrl || base.adminConfig.feedbackLinkUrl || "",
            feedbackLinkLabel: parsed.adminConfig?.feedbackLinkLabel || base.adminConfig.feedbackLinkLabel || "Open Feedback Link"
          }
        };
        return merged;
      } catch {
        return base;
      }
    }
    return base;
  }

  let data = loadData();

  const authGate = document.getElementById("adminAuthGate");
  const setupView = document.getElementById("setupView");
  const loginView = document.getElementById("loginView");
  const authStatus = document.getElementById("authStatus");
  const adminApp = document.getElementById("adminApp");
  const lockAdminBtn = document.getElementById("lockAdminBtn");
  const publishBanner = document.getElementById("publishReminderBanner");
  const statusEl = document.getElementById("adminStatus");
  const databaseStatus = document.getElementById("databaseStatus");
  const githubSyncStatus = document.getElementById("githubSyncStatus");
  const auditList = document.getElementById("adminAuditList");
  let adminSession = null;
  let remoteUpdatedAt = null;
  let lastSyncedData = {};
  let saveQueue = Promise.resolve();
  let editSequence = 0;
  let pendingSaves = 0;
  const updateChannel = typeof BroadcastChannel === "function" ? new BroadcastChannel("kk_site_updates") : null;

  function updatePublishSummary(message, isError = false) {
    const el = document.getElementById("publishSummary");
    if (el) {
      el.textContent = message || "Every change saves to Supabase and automatically syncs to GitHub.";
      el.className = isError ? "error-text" : "";
    }
  }

  function showFormError(message) {
    if (statusEl) {
      statusEl.className = "error-text";
      statusEl.textContent = message;
    }
    updatePublishSummary(message, true);
  }

  function notifyDashboardTabs(updatedAt) {
    try {
      updateChannel?.postMessage({ type: "site_content_updated", updatedAt: updatedAt || new Date().toISOString() });
    } catch {
      // Ignore BroadcastChannel errors
    }
  }

  window.addEventListener("beforeunload", (e) => {
    if (pendingSaves > 0) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  function mergeContent(base, content) {
    const parsed = content && typeof content === "object" ? content : {};
    return {
      ...base,
      ...parsed,
      images: { ...(base.images || {}), ...(parsed.images || {}) },
      water: {
        ...(base.water || {}),
        ...(parsed.water || {}),
        slots: Array.isArray(parsed.water?.slots) ? parsed.water.slots : base.water?.slots || []
      },
      location: { ...(base.location || {}), ...(parsed.location || {}) },
      postOffice: { ...(base.postOffice || {}), ...(parsed.postOffice || {}) },
      buses: Array.isArray(parsed.buses) ? parsed.buses : base.buses || [],
      poovalurBuses: Array.isArray(parsed.poovalurBuses) ? parsed.poovalurBuses : base.poovalurBuses || [],
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : base.highlights || [],
      sos: Array.isArray(parsed.sos) ? parsed.sos : base.sos || [],
      events: Array.isArray(parsed.events) ? parsed.events : base.events || [],
      villageImages: Array.isArray(parsed.villageImages) ? parsed.villageImages : base.villageImages || [],
      villageVideos: Array.isArray(parsed.villageVideos) ? parsed.villageVideos : base.villageVideos || [],
      news: Array.isArray(parsed.news) ? parsed.news : base.news || [],
      services: Array.isArray(parsed.services) ? parsed.services : base.services || [],
      villageLinks: Array.isArray(parsed.villageLinks) ? parsed.villageLinks : base.villageLinks || [],
      adminConfig: {
        feedbackEmail: parsed.adminConfig?.feedbackEmail ?? base.adminConfig?.feedbackEmail ?? "",
        feedbackLinkUrl: parsed.adminConfig?.feedbackLinkUrl ?? base.adminConfig?.feedbackLinkUrl ?? "",
        feedbackLinkLabel: parsed.adminConfig?.feedbackLinkLabel ?? base.adminConfig?.feedbackLinkLabel ?? "Open Feedback Link"
      }
    };
  }

  function getSafeContent() {
    const content = structuredClone(data);
    content.adminConfig = {
      feedbackEmail: content.adminConfig?.feedbackEmail || "",
      feedbackLinkUrl: content.adminConfig?.feedbackLinkUrl || "",
      feedbackLinkLabel: content.adminConfig?.feedbackLinkLabel || "Open Feedback Link"
    };
    return content;
  }

  function storeLocalDraft(content) {
    try {
      localStorage.setItem("kk_weekly_data", JSON.stringify(content));
      return "";
    } catch (error) {
      return error?.message || "Browser storage unavailable.";
    }
  }

  function renderAudit(entries) {
    if (!auditList) return;
    if (!entries.length) {
      auditList.innerHTML = `<p class="sub-copy">No administrative changes have been recorded yet.</p>`;
      return;
    }
    auditList.innerHTML = entries.map((entry) => `
      <div class="admin-row">
        <span>${escapeHtml(new Date(entry.updated_at).toLocaleString())} — ${escapeHtml((entry.changed_fields || []).join(", ") || "Content update")}</span>
      </div>`).join("");
  }

  async function refreshAudit() {
    if (!adminSession || !auditList) return;
    try {
      renderAudit(await window.VillageContent.getAudit(adminSession));
    } catch (error) {
      auditList.textContent = `Audit log unavailable: ${error.message}`;
    }
  }

  function stripSyncMeta(content) {
    const copy = structuredClone(content || {});
    delete copy.savedAt;
    delete copy.lastUpdated;
    return copy;
  }

  async function runGitHubSync(session) {
    if (!window.VillageContent?.syncToGitHub) return { skipped: true };
    if (githubSyncStatus) {
      githubSyncStatus.className = "muted-tag";
      githubSyncStatus.textContent = "Syncing changes to GitHub…";
    }
    try {
      const result = await window.VillageContent.syncToGitHub(session);
      if (githubSyncStatus) {
        githubSyncStatus.className = "success-text";
        githubSyncStatus.textContent =
          result.status === "unchanged"
            ? "GitHub repository is already up to date."
            : `Auto-synced to GitHub (${String(result.commitSha || "").slice(0, 7) || "committed"}).`;
      }
      return { ok: true, result };
    } catch (error) {
      if (error.code === "github_not_configured") {
        if (githubSyncStatus) {
          githubSyncStatus.className = "muted-tag";
          githubSyncStatus.textContent =
            "Instant GitHub push needs GITHUB_TOKEN in Vercel Environment Variables (scheduled GitHub sync still runs).";
        }
        return { ok: false, notConfigured: true, error };
      }
      if (githubSyncStatus) {
        githubSyncStatus.className = "error-text";
        githubSyncStatus.textContent = `GitHub auto-sync failed: ${error.message}`;
      }
      return { ok: false, error };
    }
  }

  async function persistLocal(msg, showPublishReminder = true) {
    const sequence = ++editSequence;
    data.lastUpdated = new Date().toISOString().slice(0, 10);
    data.savedAt = new Date().toISOString();
    const snapshot = getSafeContent();
    const localError = storeLocalDraft(snapshot);

    if (!adminSession) {
      showFormError(`${msg || "Changes were not saved."} Supabase admin session is not active.`);
      return false;
    }

    pendingSaves += 1;
    updatePublishSummary(`Saving ${msg || "changes"} to Supabase & GitHub…`);
    saveQueue = saveQueue.then(async () => {
      if (statusEl) {
        statusEl.className = "success-text";
        statusEl.textContent = `Saving ${msg || "changes"} to Supabase…`;
      }
      try {
        const session = await window.VillageContent.getSession();
        if (!session) throw new Error("Admin session expired. Sign in again before saving.");
        adminSession = session;
        const changedFields = [...new Set([...Object.keys(lastSyncedData), ...Object.keys(snapshot)])]
          .filter((key) => JSON.stringify(lastSyncedData[key]) !== JSON.stringify(snapshot[key]));
        const saved = await window.VillageContent.saveContent(snapshot, remoteUpdatedAt, changedFields, session);
        remoteUpdatedAt = saved.updated_at;
        snapshot.savedAt = saved.updated_at;
        if (sequence === editSequence) data.savedAt = saved.updated_at;
        lastSyncedData = structuredClone(snapshot);
        // Keep a newer local edit intact while earlier saves finish.
        const draftError = sequence === editSequence ? storeLocalDraft(snapshot) : "";
        notifyDashboardTabs(saved.updated_at);
        if (databaseStatus) databaseStatus.textContent = `Last saved to Supabase: ${new Date(saved.updated_at).toLocaleString()}`;
        if (publishBanner) publishBanner.hidden = true;

        const ghSync = await runGitHubSync(session);
        const ghSummary = ghSync.ok
          ? ghSync.result?.status === "unchanged"
            ? "GitHub already up to date."
            : "Auto-synced to GitHub!"
          : ghSync.notConfigured
            ? "Saved to Supabase (add GITHUB_TOKEN in Vercel for instant GitHub commit)."
            : `Saved to Supabase (GitHub sync failed: ${ghSync.error?.message || "error"}).`;

        if (statusEl) {
          statusEl.className = draftError || localError ? "error-text" : "success-text";
          statusEl.textContent = `${msg || "Changes saved."} ${draftError || localError ? `Database saved, but local draft storage failed: ${draftError || localError}` : ghSummary}`;
        }
        updatePublishSummary(`${msg || "Changes saved."} ${ghSummary}`);
        await refreshAudit();
        return true;
      } catch (error) {
        const conflict = error.code === "40001" || /changed on the server/i.test(error.message);
        const message = conflict
          ? "The database has a newer edit. Your local draft is preserved; reload the latest database content before continuing."
          : `Database save failed: ${error.message}. Your local draft is preserved.`;
        showFormError(`${msg || "Changes not published."} ${message}`);
        if (publishBanner && showPublishReminder) {
          publishBanner.hidden = false;
          document.getElementById("publishReminderText").textContent = message;
        }
        return false;
      } finally {
        pendingSaves = Math.max(0, pendingSaves - 1);
      }
    });
    return saveQueue;
  }

  async function loadRemoteContent(session, keepNewerDraft = true) {
    const row = await window.VillageContent.getContent(session);
    if (!row) throw new Error("The shared site content record is missing.");
    remoteUpdatedAt = row.updated_at;
    const remoteContent = row.content || {};
    let remoteData = mergeContent(window.VILLAGE_DATA, remoteContent);
    let draftIsNewer = false;
    if (keepNewerDraft) {
      try {
        const draft = JSON.parse(localStorage.getItem("kk_weekly_data") || "null");
        const draftTime = Date.parse(draft?.savedAt || "");
        const remoteTime = Date.parse(row.updated_at || "");
        if (Number.isFinite(draftTime) && Number.isFinite(remoteTime) && draftTime > remoteTime) {
          const mergedDraft = mergeContent(remoteData, draft);
          draftIsNewer = JSON.stringify(stripSyncMeta(mergedDraft)) !== JSON.stringify(stripSyncMeta(remoteData));
          if (draftIsNewer) remoteData = mergedDraft;
        }
      } catch {
        draftIsNewer = false;
      }
    }
    data = remoteData;
    data.adminConfig = {
      feedbackEmail: data.adminConfig?.feedbackEmail || "",
      feedbackLinkUrl: data.adminConfig?.feedbackLinkUrl || "",
      feedbackLinkLabel: data.adminConfig?.feedbackLinkLabel || "Open Feedback Link"
    };
    lastSyncedData = structuredClone(mergeContent(window.VILLAGE_DATA, remoteContent));
    if (!draftIsNewer) {
      storeLocalDraft({ ...mergeContent(window.VILLAGE_DATA, remoteContent), savedAt: row.updated_at });
    }
    if (databaseStatus) {
      databaseStatus.textContent = draftIsNewer
        ? "A newer unsynced local draft was recovered. Save any edit to publish it, or reload latest database content to discard it."
        : `Connected to Supabase. Last published: ${new Date(row.updated_at).toLocaleString()}`;
    }
    return draftIsNewer;
  }

  function showAuthGate() {
    adminSession = null;
    updatePublishSummary();
    clearTimeout(idleTimer);
    adminApp.hidden = true;
    lockAdminBtn.hidden = true;
    authGate.hidden = false;
    setupView.hidden = false;
    loginView.hidden = false;
  }

  function unlockAdminWorkspace() {
    authGate.hidden = true;
    adminApp.hidden = false;
    lockAdminBtn.hidden = false;
    populateFields();
    if (publishBanner) publishBanner.hidden = true;
    resetIdleTimer();
    refreshAudit();
  }

  async function checkExistingSession() {
    try {
      await window.VillageContent.getConfig();
      const session = await window.VillageContent.getSession();
      if (!session) {
        showAuthGate();
        return;
      }
      if (!(await window.VillageContent.isAdmin(session))) {
        await window.VillageContent.signOut();
        showAuthGate();
        authStatus.textContent = "This Supabase account is not authorized to manage the site.";
        return;
      }
      adminSession = session;
      const recoveredDraft = await loadRemoteContent(session);
      unlockAdminWorkspace();
      if (recoveredDraft) {
        updatePublishSummary("A local draft is newer than the database. Reload the latest database content before saving.");
      }
    } catch (error) {
      showAuthGate();
      authStatus.textContent = `Supabase connection failed: ${error.message}`;
    }
  }

  document.getElementById("adminLoginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const pwd = document.getElementById("loginPassword").value;
    const loginBtn = document.getElementById("loginSubmitBtn");
    if (loginBtn) loginBtn.disabled = true;
    authStatus.textContent = "Signing in…";
    try {
      const session = await window.VillageContent.signIn(email, pwd);
      if (!(await window.VillageContent.isAdmin(session))) {
        await window.VillageContent.signOut();
        authStatus.textContent = "This Supabase account is not authorized to manage the site.";
        return;
      }
      adminSession = session;
      authStatus.textContent = "";
      e.target.reset();
      await loadRemoteContent(session);
      unlockAdminWorkspace();
    } catch (error) {
      authStatus.textContent = `Sign-in failed: ${error.message}`;
      document.getElementById("loginPassword").value = "";
    } finally {
      if (loginBtn) loginBtn.disabled = false;
    }
  });

  lockAdminBtn.addEventListener("click", () => {
    clearTimeout(idleTimer);
    const signOut = window.VillageContent.signOut();
    showAuthGate();
    authStatus.textContent = "You are signed out.";
    signOut.catch((error) => {
      authStatus.textContent = `Sign-out failed: ${error.message}`;
    });
  });

  ["pointerdown", "keydown", "input", "scroll"].forEach((evt) => {
    document.addEventListener(evt, resetIdleTimer, { passive: true });
  });

  function populateFields() {
    document.getElementById("adminAnnouncement").value = data.announcement || "";
    document.getElementById("adminQuickNotice").value = data.quickNotice || "";
    document.getElementById("adminContactPhone").value = data.contactPhone || "";
    document.getElementById("adminRoadImg").value = data.images?.roadBoard || "images/road-board.png";
    document.getElementById("adminBusImg").value = data.images?.busStand || "images/bus-stand.png";
    document.getElementById("adminBusNote").value = data.busStandNote || "";
    document.getElementById("adminBusMapUrl").value = data.busMapUrl || "";
    document.getElementById("adminPoovalurBusImg").value =
      data.images?.poovalurBusStand || "images/poovalur-bus-stand.jpg";
    document.getElementById("adminPoovalurBusNote").value = data.poovalurBusStandNote || "";
    document.getElementById("adminPoovalurBusMapUrl").value = data.poovalurBusMapUrl || "";
    document.getElementById("adminVillageImg").value = data.images?.villageAddress || "images/village-address.jpg";
    document.getElementById("adminPostImg").value = data.images?.postOffice || "images/post-office.jpg";

    document.getElementById("waterNoticeInput").value = data.water?.notice || "";
    document.getElementById("waterMorningInput").value = data.water?.slots?.[0]?.time || "";
    document.getElementById("waterEveningInput").value = data.water?.slots?.[1]?.time || "";

    document.getElementById("adminFeedbackEmail").value = data.adminConfig?.feedbackEmail || "";
    document.getElementById("adminFeedbackLinkUrl").value = data.adminConfig?.feedbackLinkUrl || "";
    document.getElementById("adminFeedbackLinkLabel").value = data.adminConfig?.feedbackLinkLabel || "Open Feedback Link";

    document.getElementById("locVillageInput").value = data.location?.village || "";
    document.getElementById("locMapUrlInput").value = data.location?.locationUrl || "";
    document.getElementById("locPostInput").value = data.location?.post || "";
    document.getElementById("locTalukInput").value = data.location?.taluk || "";
    document.getElementById("locDistrictInput").value = data.location?.district || "";
    document.getElementById("locStateInput").value = data.location?.state || "";

    document.getElementById("postNameInput").value = data.postOffice?.name || "";
    document.getElementById("postServingInput").value = data.postOffice?.serving || "";
    document.getElementById("postHoursInput").value = data.postOffice?.hours || "";
    document.getElementById("postMapUrlInput").value = data.postOffice?.locationUrl || "";

    renderBusList();
    renderPoovalurBusList();
    renderEventList();
    renderVillageImageList();
    renderVillageVideoList();
    renderHighlightList();
    renderSosList();
    renderNewsList();
    renderServiceList();
    renderVillageLinkList();
    renderLocalFeedbacks();
  }

  function renderBusList() {
    const container = document.getElementById("adminBusList");
    const buses = data.buses || [];
    container.innerHTML = buses
      .map(
        (b, idx) => `
        <div class="admin-row">
          <span><strong>${escapeHtml(b.time)}</strong> • ${escapeHtml(b.route)} (${escapeHtml(b.type)})</span>
          <button class="delete-btn" data-index="${idx}" type="button">Delete</button>
        </div>`
      )
      .join("");

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        data.buses.splice(Number(btn.dataset.index), 1);
        persistLocal("Bus timing deleted.");
        renderBusList();
      });
    });
  }

  function renderPoovalurBusList() {
    const container = document.getElementById("adminPoovalurBusList");
    if (!container) return;
    const buses = data.poovalurBuses || [];
    if (!buses.length) {
      container.innerHTML = `<p class="sub-copy">No Poovalur bus timings added yet.</p>`;
      return;
    }
    container.innerHTML = buses
      .map(
        (b, idx) => `
        <div class="admin-row">
          <span><strong>${escapeHtml(b.time)}</strong> • ${escapeHtml(b.route)} (${escapeHtml(b.type)})</span>
          <button class="delete-btn" data-index="${idx}" type="button">Delete</button>
        </div>`
      )
      .join("");

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        data.poovalurBuses.splice(Number(btn.dataset.index), 1);
        persistLocal("Poovalur bus timing deleted.");
        renderPoovalurBusList();
      });
    });
  }

  function renderEventList() {
    const container = document.getElementById("adminEventList");
    const events = data.events || [];
    if (!events.length) {
      container.innerHTML = `<p class="sub-copy">No events added yet (Dashboard shows "Coming Soon").</p>`;
      return;
    }
    container.innerHTML = events
      .map(
        (ev, idx) => `
        <div class="admin-row">
          <span><strong>${escapeHtml(ev.title)}</strong>${ev.date ? ` • ${escapeHtml(ev.date)}` : ""}${ev.place ? ` (${escapeHtml(ev.place)})` : ""}</span>
          <button class="delete-btn" data-index="${idx}" type="button">Delete</button>
        </div>`
      )
      .join("");

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        data.events.splice(Number(btn.dataset.index), 1);
        persistLocal("Event deleted.");
        renderEventList();
      });
    });
  }

  function renderVillageImageList() {
    const container = document.getElementById("adminVillageImageList");
    const items = data.villageImages || [];
    if (!items.length) {
      container.innerHTML = `<p class="sub-copy">No village images added yet (Dashboard shows "Coming Soon").</p>`;
      return;
    }
    container.innerHTML = items
      .map(
        (item, idx) => `
        <div class="admin-row">
          <span><strong>${escapeHtml(item.title)}</strong> • ${escapeHtml(item.url)}</span>
          <button class="delete-btn" data-index="${idx}" type="button">Delete</button>
        </div>`
      )
      .join("");

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        data.villageImages.splice(Number(btn.dataset.index), 1);
        persistLocal("Village image deleted.");
        renderVillageImageList();
      });
    });
  }

  function renderVillageVideoList() {
    const container = document.getElementById("adminVillageVideoList");
    const items = data.villageVideos || [];
    if (!items.length) {
      container.innerHTML = `<p class="sub-copy">No village videos added yet (Dashboard shows "Coming Soon").</p>`;
      return;
    }
    container.innerHTML = items
      .map(
        (item, idx) => `
        <div class="admin-row">
          <span><strong>${escapeHtml(item.title)}</strong> • ${escapeHtml(item.url)}</span>
          <button class="delete-btn" data-index="${idx}" type="button">Delete</button>
        </div>`
      )
      .join("");

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        data.villageVideos.splice(Number(btn.dataset.index), 1);
        persistLocal("Village video deleted.");
        renderVillageVideoList();
      });
    });
  }

  function renderHighlightList() {
    const container = document.getElementById("adminHighlightList");
    const items = data.highlights || [];
    if (!items.length) {
      container.innerHTML = `<p class="sub-copy">No highlights added yet.</p>`;
      return;
    }
    container.innerHTML = items
      .map(
        (item, idx) => `
        <div class="admin-row">
          <span><strong>${escapeHtml(item.title)}</strong> • ${escapeHtml(item.desc)}</span>
          <button class="delete-btn" data-index="${idx}" type="button">Delete</button>
        </div>`
      )
      .join("");

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        data.highlights.splice(Number(btn.dataset.index), 1);
        persistLocal("Highlight deleted.");
        renderHighlightList();
      });
    });
  }

  function renderSosList() {
    const container = document.getElementById("adminSosList");
    const items = data.sos || [];
    if (!items.length) {
      container.innerHTML = `<p class="sub-copy">No emergency helplines added yet.</p>`;
      return;
    }
    container.innerHTML = items
      .map(
        (item, idx) => `
        <div class="admin-row">
          <span><strong>${escapeHtml(item.label)}</strong> • ${escapeHtml(item.number)}</span>
          <button class="delete-btn" data-index="${idx}" type="button">Delete</button>
        </div>`
      )
      .join("");

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        data.sos.splice(Number(btn.dataset.index), 1);
        persistLocal("Helpline deleted.");
        renderSosList();
      });
    });
  }

  function renderLocalFeedbacks() {
    const container = document.getElementById("adminFeedbackList");
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem("kk_feedbacks") || "[]");
    } catch {
      list = [];
    }

    if (!list.length) {
      container.innerHTML = `<p class="sub-copy">No local feedback copies on this browser yet.</p>`;
      return;
    }

    container.innerHTML = list
      .slice()
      .reverse()
      .map(
        (item) => `
        <div class="admin-row">
          <div>
            <strong>${escapeHtml(item.name)}</strong>${item.phone ? ` (${escapeHtml(item.phone)})` : ""}${item.rating ? ` • ⭐ ${escapeHtml(item.rating)}/5` : ""}<br />
            <span>${escapeHtml(item.message)}</span><br />
            <small class="muted-tag">${escapeHtml(item.date)}</small>
          </div>
        </div>`
      )
      .join("");
  }

  document.getElementById("clearFeedbacksBtn").addEventListener("click", () => {
    localStorage.removeItem("kk_feedbacks");
    renderLocalFeedbacks();
    if (statusEl) {
      statusEl.className = "success-text";
      statusEl.textContent = "Local feedback copies cleared from this browser.";
    }
  });

  document.getElementById("generalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const roadImg = document.getElementById("adminRoadImg").value.trim() || "images/road-board.png";
    const busImg = document.getElementById("adminBusImg").value.trim() || "images/bus-stand.png";
    const poovalurBusImg =
      document.getElementById("adminPoovalurBusImg").value.trim() || "images/poovalur-bus-stand.jpg";
    const villageImg = document.getElementById("adminVillageImg").value.trim() || "images/village-address.jpg";
    const postImg = document.getElementById("adminPostImg").value.trim() || "images/post-office.jpg";
    const busMapUrl = document.getElementById("adminBusMapUrl").value.trim();
    const poovalurBusMapUrl = document.getElementById("adminPoovalurBusMapUrl").value.trim();
    if (![roadImg, busImg, poovalurBusImg, villageImg, postImg, busMapUrl, poovalurBusMapUrl].every(isSafeUrlOrPath)) {
      showFormError("Invalid photo path or URL. Use relative paths (images/...) or https:// links only.");
      return;
    }
    data.announcement = document.getElementById("adminAnnouncement").value.trim();
    data.quickNotice = document.getElementById("adminQuickNotice").value.trim();
    data.contactPhone = document.getElementById("adminContactPhone").value.trim();
    data.images = {
      ...(data.images || {}),
      roadBoard: roadImg,
      busStand: busImg,
      poovalurBusStand: poovalurBusImg,
      villageAddress: villageImg,
      postOffice: postImg
    };
    data.busStandNote = document.getElementById("adminBusNote").value.trim();
    data.busMapUrl = busMapUrl;
    data.poovalurBusStandNote = document.getElementById("adminPoovalurBusNote").value.trim();
    data.poovalurBusMapUrl = poovalurBusMapUrl;
    persistLocal("General details & photo paths saved!");
  });

  document.getElementById("busAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.buses = data.buses || [];
    data.buses.push({
      time: document.getElementById("busTimeInput").value.trim(),
      route: document.getElementById("busRouteInput").value.trim(),
      type: document.getElementById("busTypeInput").value.trim(),
      note: document.getElementById("busNoteInput").value.trim() || "Daily"
    });
    persistLocal("New bus timing added!");
    renderBusList();
    e.target.reset();
    document.getElementById("busNoteInput").value = "Daily";
  });

  document.getElementById("poovalurBusAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.poovalurBuses = data.poovalurBuses || [];
    data.poovalurBuses.push({
      time: document.getElementById("poovalurBusTimeInput").value.trim(),
      route: document.getElementById("poovalurBusRouteInput").value.trim(),
      type: document.getElementById("poovalurBusTypeInput").value.trim(),
      note: document.getElementById("poovalurBusNoteInput").value.trim() || "Daily"
    });
    persistLocal("New Poovalur bus timing added!");
    renderPoovalurBusList();
    e.target.reset();
    document.getElementById("poovalurBusNoteInput").value = "Daily";
  });

  document.getElementById("waterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.water = data.water || { notice: "", slots: [] };
    data.water.notice = document.getElementById("waterNoticeInput").value.trim();
    const morningTime = document.getElementById("waterMorningInput").value.trim();
    const eveningTime = document.getElementById("waterEveningInput").value.trim();
    if (eveningTime) {
      data.water.slots = [
        { title: "Morning Supply", time: morningTime, area: "All Village Streets" },
        { title: "Evening Supply", time: eveningTime, area: "All Village Streets" }
      ];
    } else {
      data.water.slots = [
        { title: data.water.slots?.[0]?.title || "Water Supply", time: morningTime, area: data.water.slots?.[0]?.area || "All Village Streets" }
      ];
    }
    persistLocal("Water supply timings saved!");
  });

  document.getElementById("eventAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.events = data.events || [];
    data.events.push({
      title: document.getElementById("eventTitleInput").value.trim(),
      date: document.getElementById("eventDateInput").value.trim(),
      place: document.getElementById("eventPlaceInput").value.trim(),
      desc: document.getElementById("eventDescInput").value.trim()
    });
    persistLocal("New event added!");
    renderEventList();
    e.target.reset();
  });

  document.getElementById("villageImageAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const imgUrl = document.getElementById("villageImgUrlInput").value.trim();
    if (!isSafeUrlOrPath(imgUrl)) {
      showFormError("Invalid image path or URL. Use images/... or https:// links only.");
      return;
    }
    data.villageImages = data.villageImages || [];
    data.villageImages.push({
      title: document.getElementById("villageImgTitleInput").value.trim(),
      url: imgUrl,
      caption: document.getElementById("villageImgCaptionInput").value.trim()
    });
    persistLocal("New village image added!");
    renderVillageImageList();
    e.target.reset();
  });

  document.getElementById("villageVideoAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const vidUrl = document.getElementById("villageVidUrlInput").value.trim();
    if (!isSafeUrlOrPath(vidUrl)) {
      showFormError("Invalid video link or path. Use videos/... or https:// YouTube links only.");
      return;
    }
    data.villageVideos = data.villageVideos || [];
    data.villageVideos.push({
      title: document.getElementById("villageVidTitleInput").value.trim(),
      url: vidUrl,
      desc: document.getElementById("villageVidDescInput").value.trim()
    });
    persistLocal("New village video added!");
    renderVillageVideoList();
    e.target.reset();
  });

  document.getElementById("highlightAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.highlights = data.highlights || [];
    data.highlights.push({
      title: document.getElementById("highlightTitleInput").value.trim(),
      desc: document.getElementById("highlightDescInput").value.trim()
    });
    persistLocal("New village highlight added!");
    renderHighlightList();
    e.target.reset();
  });

  document.getElementById("locationForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const locMapUrl = document.getElementById("locMapUrlInput").value.trim();
    const postMapUrl = document.getElementById("postMapUrlInput").value.trim();
    if (![locMapUrl, postMapUrl].every(isSafeUrlOrPath)) {
      showFormError("Invalid map URL. Use https:// links only.");
      return;
    }
    data.location = {
      village: document.getElementById("locVillageInput").value.trim(),
      locationUrl: locMapUrl,
      post: document.getElementById("locPostInput").value.trim(),
      taluk: document.getElementById("locTalukInput").value.trim(),
      district: document.getElementById("locDistrictInput").value.trim(),
      state: document.getElementById("locStateInput").value.trim()
    };
    data.postOffice = {
      name: document.getElementById("postNameInput").value.trim(),
      serving: document.getElementById("postServingInput").value.trim(),
      hours: document.getElementById("postHoursInput").value.trim(),
      locationUrl: postMapUrl
    };
    persistLocal("Location & Post Office details saved!");
  });

  let editingNewsIndex = null;
  let editingServiceIndex = null;
  let editingVillageLinkIndex = null;

  function renderNewsList() {
    const container = document.getElementById("adminNewsList");
    if (!container) return;
    const items = data.news || [];
    if (!items.length) {
      container.innerHTML = `<p class="sub-copy">No news or alerts added yet (Dashboard shows "Coming Soon").</p>`;
      return;
    }
    container.innerHTML = items
      .map(
        (item, idx) => `
        <div class="admin-row">
          <span><strong>${escapeHtml(item.title)}</strong>${item.category ? ` [${escapeHtml(item.category)}]` : ""}${item.date ? ` • ${escapeHtml(item.date)}` : ""}</span>
          <div class="row-actions">
            <button class="edit-btn" data-index="${idx}" type="button">Edit</button>
            <button class="delete-btn" data-index="${idx}" type="button">Delete</button>
          </div>
        </div>`
      )
      .join("");

    container.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        const item = data.news[idx];
        if (!item) return;
        editingNewsIndex = idx;
        document.getElementById("newsTitleInput").value = item.title || "";
        document.getElementById("newsCategoryInput").value = item.category || "Notice";
        document.getElementById("newsDateInput").value = item.date || "";
        document.getElementById("newsDescInput").value = item.desc || "";
        document.getElementById("newsSubmitBtn").textContent = "Update News / Alert";
        document.getElementById("newsCancelEditBtn").hidden = false;
      });
    });

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        data.news.splice(idx, 1);
        if (editingNewsIndex === idx) resetNewsForm();
        persistLocal("News / alert deleted.");
        renderNewsList();
      });
    });
  }

  function resetNewsForm() {
    editingNewsIndex = null;
    const form = document.getElementById("newsAddForm");
    if (form) form.reset();
    document.getElementById("newsCategoryInput").value = "Notice";
    document.getElementById("newsSubmitBtn").textContent = "Add News / Alert";
    document.getElementById("newsCancelEditBtn").hidden = true;
  }

  function renderServiceList() {
    const container = document.getElementById("adminServiceList");
    if (!container) return;
    const items = data.services || [];
    if (!items.length) {
      container.innerHTML = `<p class="sub-copy">No shops or services added yet (Dashboard shows "Coming Soon").</p>`;
      return;
    }
    container.innerHTML = items
      .map(
        (item, idx) => `
        <div class="admin-row">
          <span><strong>${escapeHtml(item.name)}</strong>${item.category ? ` (${escapeHtml(item.category)})` : ""}${item.phone ? ` • ${escapeHtml(item.phone)}` : ""}</span>
          <div class="row-actions">
            <button class="edit-btn" data-index="${idx}" type="button">Edit</button>
            <button class="delete-btn" data-index="${idx}" type="button">Delete</button>
          </div>
        </div>`
      )
      .join("");

    container.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        const item = data.services[idx];
        if (!item) return;
        editingServiceIndex = idx;
        document.getElementById("serviceNameInput").value = item.name || "";
        document.getElementById("serviceCategoryInput").value = item.category || "";
        document.getElementById("servicePhoneInput").value = item.phone || "";
        document.getElementById("serviceHoursInput").value = item.hours || "";
        document.getElementById("serviceNoteInput").value = item.note || "";
        document.getElementById("serviceSubmitBtn").textContent = "Update Shop / Service";
        document.getElementById("serviceCancelEditBtn").hidden = false;
      });
    });

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        data.services.splice(idx, 1);
        if (editingServiceIndex === idx) resetServiceForm();
        persistLocal("Shop / service deleted.");
        renderServiceList();
      });
    });
  }

  function resetServiceForm() {
    editingServiceIndex = null;
    const form = document.getElementById("serviceAddForm");
    if (form) form.reset();
    document.getElementById("serviceSubmitBtn").textContent = "Add Shop / Service";
    document.getElementById("serviceCancelEditBtn").hidden = true;
  }

  function renderVillageLinkList() {
    const container = document.getElementById("adminVillageLinkList");
    if (!container) return;
    const items = data.villageLinks || [];
    if (!items.length) {
      container.innerHTML = `<p class="sub-copy">No useful village links added yet.</p>`;
      return;
    }
    container.innerHTML = items
      .map(
        (item, idx) => `
        <div class="admin-row">
          <span><strong>${escapeHtml(item.title)}</strong> • ${escapeHtml(item.url)}</span>
          <div class="row-actions">
            <button class="edit-btn" data-index="${idx}" type="button">Edit</button>
            <button class="delete-btn" data-index="${idx}" type="button">Delete</button>
          </div>
        </div>`
      )
      .join("");

    container.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        const item = data.villageLinks[idx];
        if (!item) return;
        editingVillageLinkIndex = idx;
        document.getElementById("villageLinkTitleInput").value = item.title || "";
        document.getElementById("villageLinkUrlInput").value = item.url || "";
        document.getElementById("villageLinkDescInput").value = item.desc || "";
        document.getElementById("villageLinkSubmitBtn").textContent = "Update Village Link";
        document.getElementById("villageLinkCancelEditBtn").hidden = false;
      });
    });

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        data.villageLinks.splice(idx, 1);
        if (editingVillageLinkIndex === idx) resetVillageLinkForm();
        persistLocal("Village link deleted.");
        renderVillageLinkList();
      });
    });
  }

  function resetVillageLinkForm() {
    editingVillageLinkIndex = null;
    const form = document.getElementById("villageLinkAddForm");
    if (form) form.reset();
    document.getElementById("villageLinkSubmitBtn").textContent = "Add Village Link";
    document.getElementById("villageLinkCancelEditBtn").hidden = true;
  }

  document.getElementById("sosAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.sos = data.sos || [];
    data.sos.push({
      label: document.getElementById("sosLabelInput").value.trim(),
      number: document.getElementById("sosNumberInput").value.trim()
    });
    persistLocal("Emergency helpline added!");
    renderSosList();
    e.target.reset();
  });

  document.getElementById("newsAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.news = data.news || [];
    const entry = {
      title: document.getElementById("newsTitleInput").value.trim(),
      category: document.getElementById("newsCategoryInput").value.trim() || "Notice",
      date: document.getElementById("newsDateInput").value.trim(),
      desc: document.getElementById("newsDescInput").value.trim()
    };
    if (editingNewsIndex !== null && data.news[editingNewsIndex]) {
      data.news[editingNewsIndex] = entry;
      persistLocal("News / alert updated!");
    } else {
      data.news.push(entry);
      persistLocal("New news / alert added!");
    }
    resetNewsForm();
    renderNewsList();
  });

  document.getElementById("newsCancelEditBtn").addEventListener("click", resetNewsForm);

  document.getElementById("serviceAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.services = data.services || [];
    const entry = {
      name: document.getElementById("serviceNameInput").value.trim(),
      category: document.getElementById("serviceCategoryInput").value.trim(),
      phone: document.getElementById("servicePhoneInput").value.trim(),
      hours: document.getElementById("serviceHoursInput").value.trim(),
      note: document.getElementById("serviceNoteInput").value.trim()
    };
    if (editingServiceIndex !== null && data.services[editingServiceIndex]) {
      data.services[editingServiceIndex] = entry;
      persistLocal("Shop / service updated!");
    } else {
      data.services.push(entry);
      persistLocal("New shop / service added!");
    }
    resetServiceForm();
    renderServiceList();
  });

  document.getElementById("serviceCancelEditBtn").addEventListener("click", resetServiceForm);

  document.getElementById("villageLinkAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const linkUrl = document.getElementById("villageLinkUrlInput").value.trim();
    if (!isSafeUrlOrPath(linkUrl)) {
      showFormError("Invalid link URL. Use https:// links only.");
      return;
    }
    data.villageLinks = data.villageLinks || [];
    const entry = {
      title: document.getElementById("villageLinkTitleInput").value.trim(),
      url: linkUrl,
      desc: document.getElementById("villageLinkDescInput").value.trim()
    };
    if (editingVillageLinkIndex !== null && data.villageLinks[editingVillageLinkIndex]) {
      data.villageLinks[editingVillageLinkIndex] = entry;
      persistLocal("Village link updated!");
    } else {
      data.villageLinks.push(entry);
      persistLocal("New village link added!");
    }
    resetVillageLinkForm();
    renderVillageLinkList();
  });

  document.getElementById("villageLinkCancelEditBtn").addEventListener("click", resetVillageLinkForm);

  document.getElementById("feedbackEmailForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("adminFeedbackEmail").value.trim();
    const feedbackLinkUrl = document.getElementById("adminFeedbackLinkUrl").value.trim();
    const feedbackLinkLabel = document.getElementById("adminFeedbackLinkLabel").value.trim() || "Open Feedback Link";
    if (!isSafeUrlOrPath(feedbackLinkUrl)) {
      showFormError("Invalid feedback link URL. Use https:// links only.");
      return;
    }
    data.adminConfig = data.adminConfig || {};
    data.adminConfig.feedbackEmail = email;
    data.adminConfig.feedbackLinkUrl = feedbackLinkUrl;
    data.adminConfig.feedbackLinkLabel = feedbackLinkLabel;
    persistLocal(`Feedback settings saved (${email}).`);
  });

  document.getElementById("passwordChangeForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const currentPwd = document.getElementById("currentPasswordInput").value;
    const newPwd = document.getElementById("newPasswordInput").value;
    const confirmPwd = document.getElementById("confirmNewPasswordInput").value;

    if (newPwd.length < 8) {
      showFormError("New password must be at least 8 characters.");
      return;
    }
    if (newPwd !== confirmPwd) {
      showFormError("New passwords do not match.");
      return;
    }

    try {
      adminSession = await window.VillageContent.signIn(adminSession.user.email, currentPwd);
      await window.VillageContent.changePassword(newPwd, adminSession);
      e.target.reset();
      statusEl.className = "success-text";
      statusEl.textContent = "Supabase admin password updated.";
    } catch (error) {
      statusEl.className = "error-text";
      statusEl.textContent = `Password update failed: ${error.message}`;
    }
  });

  document.getElementById("downloadBackupBtn").addEventListener("click", () => {
    const backup = new Blob([JSON.stringify(getSafeContent(), null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(backup);
    link.download = `kkc-site-content-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  });

  document.getElementById("syncGithubBtn").addEventListener("click", async () => {
    const btn = document.getElementById("syncGithubBtn");
    if (btn) btn.disabled = true;
    try {
      const session = await window.VillageContent.getSession();
      if (!session || !(await window.VillageContent.isAdmin(session))) {
        await window.VillageContent.signOut();
        showAuthGate();
        authStatus.textContent = "Your admin session expired. Sign in again.";
        return;
      }
      adminSession = session;
      const ghSync = await runGitHubSync(session);
      if (ghSync.ok) {
        const msg =
          ghSync.result?.status === "unchanged"
            ? "GitHub repository is already up to date with Supabase."
            : "Synced latest Supabase content to GitHub!";
        updatePublishSummary(msg);
        if (statusEl) {
          statusEl.className = "success-text";
          statusEl.textContent = msg;
        }
      } else if (ghSync.notConfigured) {
        updatePublishSummary("Add GITHUB_TOKEN in Vercel Environment Variables to enable direct GitHub push.", true);
      } else {
        showFormError(`GitHub sync failed: ${ghSync.error?.message || "Unknown error"}`);
      }
    } catch (error) {
      showFormError(`GitHub sync failed: ${error.message}`);
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  document.getElementById("reloadRemoteBtn").addEventListener("click", async () => {
    try {
      const session = await window.VillageContent.getSession();
      if (!session || !(await window.VillageContent.isAdmin(session))) {
        await window.VillageContent.signOut();
        showAuthGate();
        authStatus.textContent = "Your admin session expired. Sign in again.";
        return;
      }
      adminSession = session;
      await loadRemoteContent(session, false);
      storeLocalDraft({ ...getSafeContent(), savedAt: remoteUpdatedAt });
      populateFields();
      if (publishBanner) publishBanner.hidden = true;
      updatePublishSummary("Latest database content loaded. Any unsaved local edits were discarded.");
      if (statusEl) {
        statusEl.className = "success-text";
        statusEl.textContent = "Loaded the latest content from Supabase.";
      }
    } catch (error) {
      if (statusEl) {
        statusEl.className = "error-text";
        statusEl.textContent = `Could not reload database content: ${error.message}`;
      }
    }
  });

  // Disable copy, cut, right-click, drag, and text selection in the Admin Panel
  // (Paste remains allowed inside inputs so the admin can paste map/video URLs.)
  (function initAdminCopyProtect() {
    const blockEvent = (e) => {
      e.preventDefault();
      return false;
    };

    ["copy", "cut", "contextmenu", "dragstart"].forEach((evt) => {
      document.addEventListener(evt, blockEvent, true);
    });

    document.addEventListener(
      "selectstart",
      (e) => {
        const tag = e.target?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
      },
      true
    );

    document.addEventListener(
      "keydown",
      (e) => {
        const mod = e.ctrlKey || e.metaKey;
        if (!mod) return;
        const key = String(e.key || "").toLowerCase();
        if (key === "c" || key === "x" || key === "u" || key === "s" || key === "p") {
          e.preventDefault();
          return false;
        }
        if (key === "a") {
          const tag = e.target?.tagName;
          if (tag !== "INPUT" && tag !== "TEXTAREA") {
            e.preventDefault();
            return false;
          }
        }
      },
      true
    );
  })();

  checkExistingSession();
  resetIdleTimer();
})();
