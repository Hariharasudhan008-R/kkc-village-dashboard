(function () {
  const IDLE_TIMEOUT_MS = 60 * 60 * 1000;
  const LAST_ACTIVE_KEY = "kk_admin_last_active";
  let idleTimer = 0;
  let countdownInterval = 0;
  let isLockingOut = false;

  function isSafeUrlOrPath(value) {
    const trimmed = String(value ?? "").trim();
    if (!trimmed) return true;
    if (/^(javascript|vbscript|file):/i.test(trimmed)) return false;
    if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) {
      return true;
    }
    if (/^data:video\/(mp4|webm|ogg);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) {
      return true;
    }
    if (/^data:audio\/(mpeg|mp3|wav|x-wav|ogg|webm|mp4|m4a|x-m4a|aac);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) {
      return true;
    }
    if (/^data:/i.test(trimmed)) return false;
    if (/^(images\/|videos\/|\.\/|\.\.\/)/i.test(trimmed)) return true;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  function updateTimeoutPill() {
    const pill = document.getElementById("sessionTimeoutPill");
    if (!pill) return;
    if (!adminApp || adminApp.hidden) {
      pill.hidden = true;
      return;
    }
    const lastActive = Number(sessionStorage.getItem(LAST_ACTIVE_KEY) || Date.now());
    const remainingMs = Math.max(0, IDLE_TIMEOUT_MS - (Date.now() - lastActive));
    const totalSecs = Math.ceil(remainingMs / 1000);
    const mins = String(Math.floor(totalSecs / 60)).padStart(2, "0");
    const secs = String(totalSecs % 60).padStart(2, "0");
    pill.textContent = `🔒 Auto-lock: ${mins}:${secs}`;
    pill.classList.toggle("timeout-pill-warn", remainingMs <= 60000);
    pill.hidden = false;
  }

  function autoLockAdmin(reason = "Admin panel locked automatically after 1 hour of inactivity.") {
    if (isLockingOut) return;
    isLockingOut = true;
    clearTimeout(idleTimer);
    clearInterval(countdownInterval);
    sessionStorage.removeItem(LAST_ACTIVE_KEY);
    window.VillageContent.signOut()
      .then(() => {
        showAuthGate();
        authStatus.textContent = reason;
      })
      .catch((error) => {
        showAuthGate();
        authStatus.textContent = `Session locked locally after timeout. Sign-out warning: ${error.message}`;
      })
      .finally(() => {
        isLockingOut = false;
      });
  }

  function checkIdleExpiry() {
    if (!adminApp || adminApp.hidden) return false;
    const raw = Number(sessionStorage.getItem(LAST_ACTIVE_KEY) || 0);
    if (raw && Date.now() - raw >= IDLE_TIMEOUT_MS) {
      autoLockAdmin();
      return true;
    }
    updateTimeoutPill();
    return false;
  }

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (adminApp && !adminApp.hidden) {
      sessionStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
      updateTimeoutPill();
      idleTimer = setTimeout(() => {
        autoLockAdmin();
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

  function cleanText(value) {
    return String(value ?? "")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .trim();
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
          talukOffice: {
            ...(base.talukOffice || {}),
            ...(parsed.talukOffice && typeof parsed.talukOffice === "object" ? parsed.talukOffice : {})
          },
          buses: Array.isArray(parsed.buses) ? parsed.buses : base.buses || [],
          poovalurBuses: Array.isArray(parsed.poovalurBuses) ? parsed.poovalurBuses : base.poovalurBuses || [],
          highlights: Array.isArray(parsed.highlights) ? parsed.highlights : base.highlights || [],
          sos: Array.isArray(parsed.sos) ? parsed.sos : base.sos || [],
          events: Array.isArray(parsed.events) ? parsed.events : base.events || [],
          villageImages: Array.isArray(parsed.villageImages) ? parsed.villageImages : base.villageImages || [],
          villageVideos: Array.isArray(parsed.villageVideos) ? parsed.villageVideos : base.villageVideos || [],
          voiceNotes: Array.isArray(parsed.voiceNotes) ? parsed.voiceNotes : base.voiceNotes || [],
          customVideoStyles: Array.isArray(parsed.customVideoStyles) ? parsed.customVideoStyles : base.customVideoStyles || [],
          videoStyleOverrides: parsed.videoStyleOverrides && typeof parsed.videoStyleOverrides === "object" ? parsed.videoStyleOverrides : base.videoStyleOverrides || {},
          stylePresets: Array.isArray(parsed.stylePresets) ? parsed.stylePresets : base.stylePresets || [],
          news: Array.isArray(parsed.news) ? parsed.news : base.news || [],
          services: Array.isArray(parsed.services) ? parsed.services : base.services || [],
          villageLinks: Array.isArray(parsed.villageLinks) ? parsed.villageLinks : base.villageLinks || [],
          appVersion: parsed.appVersion || base.appVersion || "4.0.0",
          securityPolicy: {
            ...(base.securityPolicy || {}),
            ...(parsed.securityPolicy && typeof parsed.securityPolicy === "object" ? parsed.securityPolicy : {})
          },
          weatherAdvisory: {
            ...(base.weatherAdvisory || {}),
            ...(parsed.weatherAdvisory && typeof parsed.weatherAdvisory === "object" ? parsed.weatherAdvisory : {})
          },
          officials: Array.isArray(parsed.officials) ? parsed.officials : base.officials || [],
          communityPoll: {
            ...(base.communityPoll || {}),
            ...(parsed.communityPoll && typeof parsed.communityPoll === "object" ? parsed.communityPoll : {}),
            options: Array.isArray(parsed.communityPoll?.options) ? parsed.communityPoll.options : base.communityPoll?.options || []
          },
          uiText: {
            ...(base.uiText || {}),
            ...(parsed.uiText && typeof parsed.uiText === "object" ? parsed.uiText : {})
          },
          controls: {
            ...(base.controls || {}),
            ...(parsed.controls && typeof parsed.controls === "object" ? parsed.controls : {})
          },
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
      el.className = isError ? "admin-command-summary error-text" : "admin-command-summary";
    }
  }

  let hasUnsavedChanges = false;

  function setUnsavedState(isDirty) {
    hasUnsavedChanges = Boolean(isDirty);
    const badge = document.getElementById("adminUnsavedBadge");
    if (!badge) return;
    badge.classList.toggle("is-dirty", hasUnsavedChanges);
    badge.classList.toggle("is-clean", !hasUnsavedChanges);
    badge.textContent = hasUnsavedChanges ? "● Unsaved Changes" : "✓ All Changes Synced";
  }

  window.addEventListener("beforeunload", (e) => {
    if (!hasUnsavedChanges || !adminSession) return;
    e.preventDefault();
    e.returnValue = "You have unsaved changes in Admin Studio. Are you sure you want to leave?";
  });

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
      talukOffice: {
        ...(base.talukOffice || {}),
        ...(parsed.talukOffice && typeof parsed.talukOffice === "object" ? parsed.talukOffice : {})
      },
      buses: Array.isArray(parsed.buses) ? parsed.buses : base.buses || [],
      poovalurBuses: Array.isArray(parsed.poovalurBuses) ? parsed.poovalurBuses : base.poovalurBuses || [],
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : base.highlights || [],
      sos: Array.isArray(parsed.sos) ? parsed.sos : base.sos || [],
      events: Array.isArray(parsed.events) ? parsed.events : base.events || [],
      villageImages: Array.isArray(parsed.villageImages) ? parsed.villageImages : base.villageImages || [],
      villageVideos: Array.isArray(parsed.villageVideos) ? parsed.villageVideos : base.villageVideos || [],
      voiceNotes: Array.isArray(parsed.voiceNotes) ? parsed.voiceNotes : base.voiceNotes || [],
      customVideoStyles: Array.isArray(parsed.customVideoStyles) ? parsed.customVideoStyles : base.customVideoStyles || [],
      videoStyleOverrides: parsed.videoStyleOverrides && typeof parsed.videoStyleOverrides === "object" ? parsed.videoStyleOverrides : base.videoStyleOverrides || {},
      stylePresets: Array.isArray(parsed.stylePresets) ? parsed.stylePresets : base.stylePresets || [],
      news: Array.isArray(parsed.news) ? parsed.news : base.news || [],
      services: Array.isArray(parsed.services) ? parsed.services : base.services || [],
      villageLinks: Array.isArray(parsed.villageLinks) ? parsed.villageLinks : base.villageLinks || [],
      appVersion: parsed.appVersion || base.appVersion || "4.0.0",
      securityPolicy: {
        ...(base.securityPolicy || {}),
        ...(parsed.securityPolicy && typeof parsed.securityPolicy === "object" ? parsed.securityPolicy : {})
      },
      weatherAdvisory: {
        ...(base.weatherAdvisory || {}),
        ...(parsed.weatherAdvisory && typeof parsed.weatherAdvisory === "object" ? parsed.weatherAdvisory : {})
      },
      officials: Array.isArray(parsed.officials) ? parsed.officials : base.officials || [],
      communityPoll: {
        ...(base.communityPoll || {}),
        ...(parsed.communityPoll && typeof parsed.communityPoll === "object" ? parsed.communityPoll : {}),
        options: Array.isArray(parsed.communityPoll?.options) ? parsed.communityPoll.options : base.communityPoll?.options || []
      },
      uiText: {
        ...(base.uiText || {}),
        ...(parsed.uiText && typeof parsed.uiText === "object" ? parsed.uiText : {})
      },
      controls: {
        ...(base.controls || {}),
        ...(parsed.controls && typeof parsed.controls === "object" ? parsed.controls : {})
      },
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

  let ghSyncTimer = null;
  let ghSyncInFlight = false;
  let ghSyncQueued = false;

  function scheduleGitHubSync(session) {
    if (!window.VillageContent?.syncToGitHub) return;
    if (githubSyncStatus) {
      githubSyncStatus.className = "muted-tag";
      githubSyncStatus.textContent = "Queued GitHub sync…";
    }
    if (ghSyncTimer) clearTimeout(ghSyncTimer);
    ghSyncTimer = setTimeout(async () => {
      ghSyncTimer = null;
      if (ghSyncInFlight) {
        ghSyncQueued = true;
        return;
      }
      ghSyncInFlight = true;
      try {
        const activeSession = (await window.VillageContent.getSession().catch(() => null)) || session || adminSession;
        if (activeSession) await runGitHubSync(activeSession);
      } finally {
        ghSyncInFlight = false;
        if (ghSyncQueued) {
          ghSyncQueued = false;
          scheduleGitHubSync(adminSession);
        }
      }
    }, 900);
  }

  async function persistLocal(msg, showPublishReminder = true) {
    if (typeof renderAdminStats === "function") renderAdminStats();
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

        // Non-blocking debounced GitHub sync so rapid Admin edits never stall saveQueue!
        scheduleGitHubSync(session);
        const ghSummary = "GitHub sync queued in background.";

        if (statusEl) {
          statusEl.className = draftError || localError ? "error-text" : "success-text";
          statusEl.textContent = `${msg || "Changes saved."} ${draftError || localError ? `Database saved, but local draft storage failed: ${draftError || localError}` : ghSummary}`;
        }
        updatePublishSummary(`${msg || "Changes saved."} ${ghSummary}`);
        setUnsavedState(false);
        refreshAudit().catch(() => {});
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
    if (typeof stopVoiceRecorderStream === "function") stopVoiceRecorderStream();
    adminSession = null;
    updatePublishSummary();
    clearTimeout(idleTimer);
    clearInterval(countdownInterval);
    sessionStorage.removeItem(LAST_ACTIVE_KEY);
    const pill = document.getElementById("sessionTimeoutPill");
    if (pill) pill.hidden = true;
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
    syncMfaSettingsUI();
    if (publishBanner) publishBanner.hidden = true;
    resetIdleTimer();
    clearInterval(countdownInterval);
    countdownInterval = window.setInterval(checkIdleExpiry, 1000);
    if (typeof window.__positionAdminPill === "function") {
      requestAnimationFrame(() => window.__positionAdminPill());
    }
    refreshAudit();
  }

  async function checkExistingSession() {
    try {
      await window.VillageContent.getConfig();
      const rawLastActive = Number(sessionStorage.getItem(LAST_ACTIVE_KEY) || 0);
      if (rawLastActive && Date.now() - rawLastActive >= IDLE_TIMEOUT_MS) {
        await window.VillageContent.signOut().catch(() => {});
        showAuthGate();
        authStatus.textContent = "Previous admin session expired after 1 hour of inactivity.";
        return;
      }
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

  // Login Security Controls: Password Show/Hide + Caps Lock + 60s Brute-Force Cooldown
  const LOGIN_FAIL_KEY = "kk_admin_login_fail_state";
  const MAX_LOGIN_FAILS = 5;
  const LOGIN_COOLDOWN_MS = 60 * 1000;
  let loginCooldownTimer = null;

  function readLoginFailState() {
    try {
      const raw = sessionStorage.getItem(LOGIN_FAIL_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object"
        ? { count: Number(parsed.count) || 0, lockUntil: Number(parsed.lockUntil) || 0 }
        : { count: 0, lockUntil: 0 };
    } catch {
      return { count: 0, lockUntil: 0 };
    }
  }

  function writeLoginFailState(state) {
    try { sessionStorage.setItem(LOGIN_FAIL_KEY, JSON.stringify(state)); } catch {}
  }

  function clearLoginFailState() {
    try { sessionStorage.removeItem(LOGIN_FAIL_KEY); } catch {}
  }

  function syncLoginCooldownUI() {
    const loginBtn = document.getElementById("loginSubmitBtn");
    const hintEl = document.getElementById("loginLockoutHint");
    const state = readLoginFailState();
    const remainMs = state.lockUntil - Date.now();
    if (remainMs > 0) {
      const secs = Math.ceil(remainMs / 1000);
      if (loginBtn) {
        loginBtn.disabled = true;
        loginBtn.textContent = `Cooldown (${secs}s)…`;
      }
      if (hintEl) {
        hintEl.hidden = false;
        hintEl.textContent = `🛡️ Too many failed attempts. Please wait ${secs}s before trying again.`;
      }
      if (!loginCooldownTimer) {
        loginCooldownTimer = setInterval(syncLoginCooldownUI, 1000);
      }
      return true;
    }
    if (loginCooldownTimer) {
      clearInterval(loginCooldownTimer);
      loginCooldownTimer = null;
    }
    if (state.lockUntil > 0) {
      writeLoginFailState({ count: 0, lockUntil: 0 });
    }
    if (loginBtn) {
      loginBtn.disabled = false;
      loginBtn.textContent = "Unlock Admin Studio →";
    }
    if (hintEl) {
      const updated = readLoginFailState();
      if (updated.count >= 2 && updated.count < MAX_LOGIN_FAILS) {
        hintEl.hidden = false;
        hintEl.textContent = `Attempts remaining before 60s cooldown: ${MAX_LOGIN_FAILS - updated.count}`;
      } else {
        hintEl.hidden = true;
        hintEl.textContent = "";
      }
    }
    return false;
  }

  // Offline Canvas Security CAPTCHA Generator
  let currentCaptchaCode = "";
  function generateCaptcha() {
    const canvas = document.getElementById("captchaCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    currentCaptchaCode = code;

    const w = canvas.width;
    const h = canvas.height;
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#0b1428");
    bg.addColorStop(1, "#182447");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle noise lines
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = i % 2 === 0 ? "rgba(34,243,232,0.28)" : "rgba(168,85,247,0.28)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(Math.random() * w * 0.3, Math.random() * h);
      ctx.bezierCurveTo(w * 0.35, Math.random() * h, w * 0.65, Math.random() * h, w, Math.random() * h);
      ctx.stroke();
    }
    // Noise dots
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = "rgba(226,232,240,0.28)";
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1 + Math.random(), 0, Math.PI * 2);
      ctx.fill();
    }
    // Crisp rotated characters
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    const colors = ["#e0f2fe", "#a5f3fc", "#f0abfc", "#fde68a", "#bbf7d0"];
    for (let i = 0; i < code.length; i++) {
      ctx.save();
      const x = 22 + i * 31;
      const y = h / 2 + (Math.random() - 0.5) * 8;
      ctx.translate(x, y);
      ctx.rotate((Math.random() - 0.5) * 0.42);
      ctx.font = "800 22px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillText(code[i], 0, 0);
      ctx.restore();
    }
  }

  (function initLoginUxControls() {
    const emailInput = document.getElementById("loginEmail");
    const pwdInput = document.getElementById("loginPassword");
    const authCodeInput = document.getElementById("loginAuthCode");
    const captchaInput = document.getElementById("captchaAnswerInput");
    const captchaRefreshBtn = document.getElementById("captchaRefreshBtn");
    const loginForm = document.getElementById("adminLoginForm");
    const toggleBtn = document.getElementById("toggleLoginPasswordBtn");
    const capsHint = document.getElementById("capsLockHint");

    generateCaptcha();
    if (captchaRefreshBtn) {
      captchaRefreshBtn.addEventListener("click", () => {
        generateCaptcha();
        if (captchaInput) {
          captchaInput.value = "";
          captchaInput.focus();
        }
      });
    }

    if (pwdInput && toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const isHidden = pwdInput.type === "password";
        pwdInput.type = isHidden ? "text" : "password";
        toggleBtn.textContent = isHidden ? "Hide" : "Show";
        toggleBtn.setAttribute("aria-pressed", String(isHidden));
        toggleBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
        pwdInput.focus();
      });
    }

    if (pwdInput && capsHint) {
      const checkCaps = (e) => {
        if (typeof e.getModifierState === "function") {
          capsHint.hidden = !e.getModifierState("CapsLock");
        }
      };
      pwdInput.addEventListener("keydown", checkCaps);
      pwdInput.addEventListener("keyup", checkCaps);
      pwdInput.addEventListener("blur", () => { capsHint.hidden = true; });
    }

    // Smooth Enter-key progression across login inputs (submits automatically when ready!)
    const orderedInputs = [emailInput, pwdInput, authCodeInput, captchaInput].filter(Boolean);
    orderedInputs.forEach((inp) => {
      inp.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        if (!emailInput?.value.trim()) { emailInput?.focus(); return; }
        if (!pwdInput?.value) { pwdInput?.focus(); return; }
        if (!captchaInput?.value.trim()) { captchaInput?.focus(); return; }
        if (loginForm) {
          if (typeof loginForm.requestSubmit === "function") loginForm.requestSubmit();
          else loginForm.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
        }
      });
    });

    syncLoginCooldownUI();
  })();

  document.getElementById("adminLoginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (syncLoginCooldownUI()) return;

    const honeypot = document.getElementById("loginUsername")?.value || "";
    if (honeypot.trim()) {
      authStatus.textContent = "Request blocked.";
      return;
    }

    const captchaInput = document.getElementById("captchaAnswerInput");
    const captchaVal = (captchaInput?.value || "").trim().toUpperCase();
    if (!currentCaptchaCode || captchaVal !== currentCaptchaCode) {
      const prev = readLoginFailState();
      const nextCount = prev.count + 1;
      writeLoginFailState({
        count: nextCount,
        lockUntil: nextCount >= MAX_LOGIN_FAILS ? Date.now() + LOGIN_COOLDOWN_MS : 0
      });
      authStatus.textContent = "CAPTCHA mismatch. Please solve the new CAPTCHA and press Enter.";
      generateCaptcha();
      if (captchaInput) {
        captchaInput.value = "";
        captchaInput.focus();
      }
      syncLoginCooldownUI();
      return;
    }

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const pwdInput = document.getElementById("loginPassword");
    const authCodeInput = document.getElementById("loginAuthCode");
    const inlineCode = (authCodeInput?.value || "").replace(/\D/g, "");
    const pwd = pwdInput.value;
    const loginBtn = document.getElementById("loginSubmitBtn");
    if (loginBtn) loginBtn.disabled = true;
    authStatus.textContent = "Signing in…";
    try {
      const session = await window.VillageContent.signIn(email, pwd);
      if (!(await window.VillageContent.isAdmin(session))) {
        await window.VillageContent.signOut();
        const prev = readLoginFailState();
        const nextCount = prev.count + 1;
        writeLoginFailState({
          count: nextCount,
          lockUntil: nextCount >= MAX_LOGIN_FAILS ? Date.now() + LOGIN_COOLDOWN_MS : 0
        });
        generateCaptcha();
        if (captchaInput) captchaInput.value = "";
        authStatus.textContent = "This Supabase account is not authorized to manage the site.";
        return;
      }

      // Check if Google Authenticator (TOTP MFA) is enabled on this Supabase account
      let verifiedFactors = [];
      try {
        const factors = await window.VillageContent.listTotpFactors(session);
        verifiedFactors = factors.filter((f) => f.status === "verified");
      } catch {}

      let finalSession = session;
      if (verifiedFactors.length > 0) {
        if (inlineCode.length === 6) {
          try {
            finalSession = await window.VillageContent.verifyTotpFactor(session, verifiedFactors[0].id, inlineCode);
          } catch (mfaErr) {
            await window.VillageContent.signOut().catch(() => {});
            const prev = readLoginFailState();
            const nextCount = prev.count + 1;
            writeLoginFailState({
              count: nextCount,
              lockUntil: nextCount >= MAX_LOGIN_FAILS ? Date.now() + LOGIN_COOLDOWN_MS : 0
            });
            generateCaptcha();
            if (captchaInput) captchaInput.value = "";
            if (authCodeInput) { authCodeInput.value = ""; authCodeInput.focus(); }
            authStatus.textContent = `Invalid Authenticator code: ${mfaErr.message}`;
            return;
          }
        } else {
          pendingMfaSession = session;
          pendingMfaFactorId = verifiedFactors[0].id;
          document.getElementById("loginView").hidden = true;
          const mfaView = document.getElementById("mfaVerifyView");
          if (mfaView) mfaView.hidden = false;
          authStatus.textContent = "Enter your 6-digit Google Authenticator code to finish unlocking.";
          document.getElementById("mfaCodeInput")?.focus();
          return;
        }
      }

      clearLoginFailState();
      // Ask Chrome / Google Password Manager to save credentials on this device
      try {
        if (window.PasswordCredential && navigator.credentials?.store) {
          const cred = new window.PasswordCredential({ id: email, password: pwd, name: email });
          await navigator.credentials.store(cred).catch(() => {});
        }
      } catch {}

      if (pwdInput) pwdInput.type = "password";
      const toggleBtn = document.getElementById("toggleLoginPasswordBtn");
      if (toggleBtn) {
        toggleBtn.textContent = "Show";
        toggleBtn.setAttribute("aria-pressed", "false");
      }

      adminSession = finalSession;
      authStatus.textContent = "";
      e.target.reset();
      generateCaptcha();
      await loadRemoteContent(finalSession);
      unlockAdminWorkspace();
      syncMfaSettingsUI();
    } catch (error) {
      const prev = readLoginFailState();
      const nextCount = prev.count + 1;
      writeLoginFailState({
        count: nextCount,
        lockUntil: nextCount >= MAX_LOGIN_FAILS ? Date.now() + LOGIN_COOLDOWN_MS : 0
      });
      generateCaptcha();
      if (captchaInput) captchaInput.value = "";
      authStatus.textContent = `Sign-in failed: ${error.message}`;
      if (pwdInput) pwdInput.value = "";
    } finally {
      syncLoginCooldownUI();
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

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkIdleExpiry();
  });
  window.addEventListener("focus", checkIdleExpiry);

  const UI_TEXT_CATALOG = [
    ["pageTitle", "Browser Tab Title", "Kkc village dashboard"],
    ["villageTitle", "Header Village Title", "Karuppukurichi"],
    ["villageSub", "Header Subtitle", "Poovalur Post • Avudaiyarkovil • Pudukkottai"],
    ["adminPanel", "Admin Button Text", "Admin"],
    ["navHome", "Nav Tab: Home", "Home"],
    ["navBus", "Nav Tab: Bus Timings", "Bus Timings"],
    ["navWater", "Nav Tab: Water Supply", "Water Supply"],
    ["navLocation", "Nav Tab: Location & Post", "Location & Post"],
    ["navFeedback", "Nav Tab: Doubts & Feedback", "Doubts & Feedback"],
    ["navVillageImages", "Nav Tab: Village Images", "Village Images"],
    ["navVillageVideos", "Nav Tab: Village Videos", "Village Videos"],
    ["navEvents", "Nav Tab: Events", "Events"],
    ["navNews", "Nav Tab: News & Alerts", "News & Alerts"],
    ["navServices", "Nav Tab: Shops & Services", "Shops & Services"],
    ["roadBoardTag", "Road Board Photo Tag", "Village Road Board"],
    ["updatedLabel", "Hero Updated Prefix", "Updated"],
    ["heroHeading", "Hero Welcome Heading", "Welcome to Karuppukurichi"],
    ["heroDesc", "Hero Welcome Description", "Check daily bus timings, drinking water supply schedules, post office location, and village updates anytime."],
    ["postName", "Hero Stat 1 Value", "Poovalur"],
    ["postLabel", "Hero Stat 1 Label", "Post Office"],
    ["talukName", "Hero Stat 2 Value", "Avudaiyarkovil"],
    ["talukLabel", "Hero Stat 2 Label", "Taluk"],
    ["districtName", "Hero Stat 3 Value", "Pudukkottai"],
    ["districtLabel", "Hero Stat 3 Label", "District"],
    ["shareAppBtn", "Share Button Text", "📤 Share Dashboard"],
    ["quickAccessTitle", "Quick Access Heading", "Quick Village Access"],
    ["highlightsTitle", "Highlights Heading", "Village Highlights"],
    ["usefulLinksTitle", "Useful Links Heading", "Useful Village Links"],
    ["openLinkBtn", "Useful Link Button", "Open Link ↗"],
    ["busStopPill", "Bus Stop Pill Badge", "Main Road Bus Stop"],
    ["busStandTag", "Bus Stand Photo Tag", "Karuppukurichi Bus Stand"],
    ["busStandTitle", "Karuppukurichi Bus Stand Title", "Karuppukurichi Bus Stand"],
    ["busStandDesc", "Karuppukurichi Bus Stand Description", "Located at the Karuppukurichi main road entrance. All daily town and mofussil buses stop here."],
    ["kkcBusTableTitle", "Karuppukurichi Schedule Heading", "Karuppukurichi Daily Bus Schedule"],
    ["poovalurBusStandTag", "Poovalur Bus Photo Tag", "Poovalur Bus Stand"],
    ["poovalurBusStandTitle", "Poovalur Bus Stand Title", "Poovalur Bus Stand"],
    ["poovalurBusStandDesc", "Poovalur Bus Stand Description", "Located at Poovalur near Karuppukurichi. Daily town and mofussil buses stop here."],
    ["poovalurBusTableTitle", "Poovalur Schedule Heading", "Poovalur Daily Bus Schedule"],
    ["viewOnMap", "Bus Stand Map Button", "Open Bus Stand in Maps"],
    ["busesCountLabel", "Bus Count Word", "Buses"],
    ["colTime", "Table Column: Time", "Time"],
    ["colRoute", "Table Column: Route", "Route"],
    ["colBusType", "Table Column: Bus Type", "Bus Type"],
    ["colStatus", "Table Column: Note", "Note"],
    ["noBusesText", "Empty Bus List Message", "No bus timings added yet."],
    ["waterTitle", "Water Supply Heading", "Water Supply Timings"],
    ["villageAddrTitle", "Village Address Heading", "Village Address"],
    ["postOfficeTitle", "Post Office Heading", "Post Office Details"],
    ["postOfficeTag", "Post Office Photo Tag", "Poovalur Post Office"],
    ["labelVillage", "Label: Village", "Village"],
    ["labelPost", "Label: Post", "Post"],
    ["labelTaluk", "Label: Taluk", "Taluk"],
    ["labelDistrict", "Label: District", "District"],
    ["labelState", "Label: State", "State"],
    ["labelOffice", "Label: Office", "Office"],
    ["labelArea", "Label: Area", "Area"],
    ["labelHours", "Label: Hours", "Hours"],
    ["openVillageMap", "Village Maps Button", "Open Village in Maps"],
    ["openPostMap", "Post Office Maps Button", "Open Post Office in Maps"],
    ["sosTitle", "Emergency Helplines Title", "Emergency Helplines"],
    ["feedbackTitle", "Feedback Title", "Doubts & Village Feedback"],
    ["feedbackSub", "Feedback Subtitle", "Send bus timing updates, water alerts, or questions directly."],
    ["fbNamePlaceholder", "Feedback Name Placeholder", "Your Name"],
    ["fbPhonePlaceholder", "Feedback Phone Placeholder", "Phone Number (Optional)"],
    ["fbMsgPlaceholder", "Feedback Message Placeholder", "Type your doubt or feedback..."],
    ["fbRatingLabel", "Feedback Rating Question", "How would you rate this app? (Optional)"],
    ["fbRatingHint", "Feedback Rating Hint", "Tap a star to rate"],
    ["sendBtn", "Send Feedback Button", "Send Message"],
    ["fbDirectLinkLabel", "Direct Feedback Share Button", "🔗 Direct Feedback Link (#feedback)"],
    ["comingSoonBadge", "Coming Soon Badge", "Coming Soon"],
    ["comingSoonTitle", "Coming Soon Heading", "Coming Soon"],
    ["comingSoonNote", "Coming Soon General Note", "This section will be updated in future features."],
    ["villageImagesTitle", "Village Images Heading", "Village Images"],
    ["villageImagesDesc", "Village Images Subtitle", "A dedicated gallery for Karuppukurichi village photos, festivals, and landmarks will be updated here soon."],
    ["villageVideosTitle", "Village Videos Heading", "Village Videos"],
    ["villageVideosDesc", "Village Videos Subtitle", "A dedicated section for Karuppukurichi village videos, events, and highlights will be updated here soon."],
    ["eventsTitle", "Events Heading", "Events"],
    ["eventsDesc", "Events Subtitle", "Village festivals, temple functions, Gram Sabha meetings, and upcoming events will be updated here soon."],
    ["eventsComingSoonNote", "Events Coming Soon Note", "Any events will be updated soon."],
    ["newsTitle", "News & Alerts Heading", "News & Alerts"],
    ["newsDesc", "News & Alerts Subtitle", "Important village announcements, power cut notices, Panchayat alerts, and daily updates will appear here."],
    ["newsComingSoonNote", "News Coming Soon Note", "Village notices and alerts will be updated here soon."],
    ["servicesTitle", "Shops & Services Heading", "Shops & Services"],
    ["servicesDesc", "Shops & Services Subtitle", "Local shops, ration store, school, hospital, electrician, plumber, and essential village contacts will be listed here."],
    ["servicesComingSoonNote", "Services Coming Soon Note", "Local shops and village services will be updated here soon."],
    ["callNowBtn", "Service Call Button Word", "Call"]
  ];

  let editingBusIndex = null;
  let editingPoovalurBusIndex = null;
  let editingEventIndex = null;
  let editingVillageImageIndex = null;
  let editingVillageVideoIndex = null;
  let editingHighlightIndex = null;
  let editingSosIndex = null;

  function autoResizeBox(el) {
    if (!el || el.tagName !== "TEXTAREA") return;
    el.style.height = "auto";
    el.style.height = `${Math.max(44, el.scrollHeight + 2)}px`;
  }

  function resizeAllBoxes(scope = document) {
    requestAnimationFrame(() => {
      scope.querySelectorAll("textarea.auto-grow").forEach(autoResizeBox);
    });
  }

  document.addEventListener("input", (e) => {
    if (e.target && e.target.matches?.("textarea.auto-grow")) {
      autoResizeBox(e.target);
    }
  });

  function renderUiTextEditor(filterText = "") {
    const container = document.getElementById("uiTextFieldsContainer");
    if (!container) return;
    const overrides = data.uiText && typeof data.uiText === "object" ? data.uiText : {};
    const q = filterText.trim().toLowerCase();

    const filtered = UI_TEXT_CATALOG.filter(([key, label, defVal]) => {
      if (!q) return true;
      const currentVal = String(overrides[key] || "");
      return (
        key.toLowerCase().includes(q) ||
        label.toLowerCase().includes(q) ||
        defVal.toLowerCase().includes(q) ||
        currentVal.toLowerCase().includes(q)
      );
    });

    if (!filtered.length) {
      container.innerHTML = `<p class="sub-copy">No matching website words found.</p>`;
      return;
    }

    container.innerHTML = filtered
      .map(([key, label, defVal]) => {
        const val = overrides[key] || "";
        const isLong = defVal.length > 42 || val.length > 42;
        return `
          <div class="ui-text-item ${isLong ? "is-wide" : ""}">
            <label for="uiKey_${escapeHtml(key)}">${escapeHtml(label)}</label>
            <textarea id="uiKey_${escapeHtml(key)}" data-ui-key="${escapeHtml(key)}" class="auto-grow" rows="1" placeholder="${escapeHtml(defVal)}">${escapeHtml(val)}</textarea>
            <span class="ui-text-default">Default: ${escapeHtml(defVal)}</span>
          </div>`;
      })
      .join("");

    resizeAllBoxes(container);
  }

  function populateUiTextFields() {
    const searchVal = document.getElementById("uiTextSearchInput")?.value || "";
    renderUiTextEditor(searchVal);
  }

  function updatePreviewElement(imgEl, src, fallbackSrc = "") {
    if (!imgEl) return;
    const chosen = isSafeUrlOrPath(src) && src ? src : fallbackSrc;
    if (chosen) {
      imgEl.src = chosen;
      imgEl.hidden = false;
    } else {
      imgEl.hidden = true;
    }
  }

  function renderAdminStats() {
    const bar = document.getElementById("adminStatsBar");
    if (!bar) return;
    let fbCount = 0;
    try {
      const fbList = JSON.parse(localStorage.getItem("kk_feedbacks") || "[]");
      fbCount = Array.isArray(fbList) ? fbList.length : 0;
    } catch {}
    const stats = [
      ["🚌", (data.buses?.length || 0) + (data.poovalurBuses?.length || 0), "Bus Timings"],
      ["📷", data.villageImages?.length || 0, "Gallery Photos"],
      ["🎬", data.villageVideos?.length || 0, "Gallery Videos"],
      ["🎙️", data.voiceNotes?.length || 0, "Voice Notes"],
      ["📅", data.events?.length || 0, "Events"],
      ["📢", data.news?.length || 0, "News & Alerts"],
      ["🏪", data.services?.length || 0, "Shops & Services"],
      ["🔗", data.villageLinks?.length || 0, "Useful Links"],
      ["👥", data.officials?.length || 0, "Officials"],
      ["💬", fbCount, "Local Feedback"]
    ];
    bar.innerHTML = stats
      .map(
        ([icon, count, label]) => `
        <div class="admin-kpi-item">
          <span class="admin-kpi-icon" aria-hidden="true">${icon}</span>
          <div>
            <strong>${escapeHtml(count)}</strong>
            <span>${escapeHtml(label)}</span>
          </div>
        </div>`
      )
      .join("");
  }

  function initAdminThemeSelector() {
    const THEME_KEY = "kk_admin_color_mode";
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
    const themeSelect = document.getElementById("adminThemeModeSelect");
    if (!themeSelect) return;

    function applyAdminTheme(mode) {
      const valid = ALLOWED_THEMES.includes(mode) ? mode : "default";
      document.body.classList.remove(...THEME_CLASSES);
      if (valid !== "default") {
        document.body.classList.add(`theme-${valid}`);
      }
      themeSelect.value = valid;
    }

    let savedMode = "default";
    try {
      const stored = localStorage.getItem(THEME_KEY) || "default";
      if (ALLOWED_THEMES.includes(stored)) savedMode = stored;
    } catch {}
    applyAdminTheme(savedMode);

    themeSelect.addEventListener("change", (e) => {
      const next = e.target.value;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
      applyAdminTheme(next);
    });
  }

  function initAdminFilterTabs() {
    const filterBar = document.getElementById("adminFilterBar");
    const pill = document.getElementById("adminNavLiquidPill");
    if (!filterBar) return;
    const tabs = Array.from(filterBar.querySelectorAll("[data-admin-filter]"));
    const sections = Array.from(document.querySelectorAll("#adminApp section[data-admin-cat]"));

    function isVerticalAdminNav() {
      return document.body.classList.contains("layout-vertical") && window.innerWidth >= 960;
    }

    function movePillTo(pos, size) {
      if (!pill) return;
      if (isVerticalAdminNav()) {
        const scaleY = Math.max(size, 20) / 40;
        pill.style.transform = `translate3d(0, ${pos}px, 0) scaleY(${scaleY})`;
      } else {
        const scaleX = Math.max(size, 20) / 100;
        pill.style.transform = `translate3d(${pos}px, 0, 0) scaleX(${scaleX})`;
      }
      pill.classList.add("ready");
    }

    function movePillToTab(tab) {
      if (!pill || !tab) return;
      if (isVerticalAdminNav()) {
        movePillTo(tab.offsetTop, tab.offsetHeight);
      } else {
        movePillTo(tab.offsetLeft, tab.offsetWidth);
      }
    }

    window.__positionAdminPill = () => {
      const activeTab = filterBar.querySelector(".admin-filter-tab.active") || tabs[0];
      movePillToTab(activeTab);
    };

    function spawnRipple(tab, event) {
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

    function applyFilter(cat, event, scrollTab = true) {
      const activeTab = tabs.find((t) => t.dataset.adminFilter === cat) || tabs[0];
      tabs.forEach((t) => t.classList.toggle("active", t === activeTab));
      movePillToTab(activeTab);
      if (activeTab && event) spawnRipple(activeTab, event);
      if (activeTab && scrollTab) {
        activeTab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
      let shownIdx = 0;
      sections.forEach((sec) => {
        const shouldHide = cat !== "all" && sec.dataset.adminCat !== cat;
        sec.hidden = shouldHide;
        if (!shouldHide) {
          sec.classList.remove("admin-panel-reveal");
          sec.style.animationDelay = `${Math.min(shownIdx * 0.035, 0.24).toFixed(3)}s`;
          void sec.offsetWidth;
          sec.classList.add("admin-panel-reveal");
          shownIdx += 1;
        }
      });
      resizeAllBoxes(document.getElementById("adminApp"));
    }

    let suppressClickAfterDrag = false;
    filterBar.addEventListener("click", (e) => {
      if (suppressClickAfterDrag) {
        suppressClickAfterDrag = false;
        return;
      }
      const btn = e.target.closest("[data-admin-filter]");
      if (!btn) return;
      applyFilter(btn.dataset.adminFilter || "all", e, true);
    });

    // Smooth 60fps draggable liquid glass pill (mouse + touch, Horizontal & Vertical)
    if (pill) {
      let isPointerDown = false;
      let isDragging = false;
      let startPos = 0;
      let lastClientX = 0;
      let lastClientY = 0;
      let dragRaf = 0;

      function getNearestTab(clientX, clientY) {
        const rect = filterBar.getBoundingClientRect();
        const vertical = isVerticalAdminNav();
        const pointerContent = vertical
          ? clientY - rect.top + filterBar.scrollTop
          : clientX - rect.left + filterBar.scrollLeft;
        let nearest = tabs[0];
        let bestDist = Infinity;
        for (const tab of tabs) {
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

      function updateDrag() {
        dragRaf = 0;
        if (!isDragging) return;
        const { nearest, pointerContent, vertical } = getNearestTab(lastClientX, lastClientY);
        if (!nearest) return;
        if (vertical) {
          const h = nearest.offsetHeight;
          const minY = 12;
          const maxY = Math.max(minY, filterBar.scrollHeight - h - 12);
          movePillTo(Math.min(maxY, Math.max(minY, pointerContent - h / 2)), h);
        } else {
          const w = nearest.offsetWidth;
          const minX = 8;
          const maxX = Math.max(minX, filterBar.scrollWidth - w - 8);
          movePillTo(Math.min(maxX, Math.max(minX, pointerContent - w / 2)), w);
        }
      }

      filterBar.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        const onActive = Boolean(e.target.closest(".admin-filter-tab.active"));
        if (e.pointerType === "touch" && !onActive) return;
        isPointerDown = true;
        isDragging = false;
        startPos = isVerticalAdminNav() ? e.clientY : e.clientX;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
      });

      filterBar.addEventListener("pointermove", (e) => {
        if (!isPointerDown) return;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        const currentPos = isVerticalAdminNav() ? e.clientY : e.clientX;
        if (!isDragging && Math.abs(currentPos - startPos) > 7) {
          isDragging = true;
          pill.classList.add("dragging");
          try { filterBar.setPointerCapture(e.pointerId); } catch {}
        }
        if (isDragging && !dragRaf) {
          dragRaf = requestAnimationFrame(updateDrag);
        }
      });

      function endDrag(e) {
        if (!isPointerDown) return;
        isPointerDown = false;
        if (isDragging) {
          isDragging = false;
          suppressClickAfterDrag = true;
          pill.classList.remove("dragging");
          const { nearest } = getNearestTab(e.clientX, e.clientY);
          if (nearest) applyFilter(nearest.dataset.adminFilter || "all", e, true);
          setTimeout(() => { suppressClickAfterDrag = false; }, 60);
        }
      }

      filterBar.addEventListener("pointerup", endDrag);
      filterBar.addEventListener("pointercancel", endDrag);
    }

    window.addEventListener("resize", () => window.__positionAdminPill?.(), { passive: true });
    requestAnimationFrame(() => window.__positionAdminPill?.());
  }

  const DEFAULT_CONTROLS = {
    festivalMode: "auto",
    festivalEffectStyle: "effect-1",
    festivalTitle: "",
    festivalMessage: "",
    enableParticles: true,
    enableVideoStyle: true,
    showTicker: true,
    showNextBusCard: true,
    tickerText: "",
    showLiquidOrbs: true,
    showBgGrid: true,
    showLayoutPicker: true,
    showStyleButton: true,
    layoutMode: "horizontal",
    cardStyle: "glass",
    animeEffect: "none",
    videoStyle: "none",
    densityMode: "comfortable",
    fontScale: "normal",
    cornerStyle: "rounded",
    motionMode: "smooth",
    hoverPopMode: "smooth",
    motionIntensity: "balanced",
    accentColor: "",
    maintenanceMsg: "",
    footerText: "",
    defaultTheme: "default",
    defaultLang: "en",
    showThemePicker: true,
    showLanguagePicker: true,
    showLiveClock: true,
    showShareButton: true,
    showQuickAccess: true,
    showFeedbackRating: true,
    showDirectFeedbackLink: true,
    enableCopyProtect: true,
    hiddenSections: []
  };

  function applyAdminVisualStyles(ctrl) {
    const c = { ...DEFAULT_CONTROLS, ...(ctrl || {}) };
    if (window.StyleStudio?.apply) {
      window.StyleStudio.apply(c);
    }
    if (window.VideoStyleStudio?.refresh) {
      window.VideoStyleStudio.refresh(data);
    } else if (window.VideoStyleStudio?.apply) {
      window.VideoStyleStudio.apply({
        videoStyle: c.enableVideoStyle === false ? "none" : (c.videoStyle || "none"),
        opacity: 0.88,
        speed: 1
      });
    }
    document.body.classList.remove("hide-liquid-orbs", "hide-bg-grid");
    document.documentElement.classList.remove("font-large", "font-small");
    if (c.fontScale === "large" || c.fontScale === "small") document.documentElement.classList.add(`font-${c.fontScale}`);
    if (c.showLiquidOrbs === false) document.body.classList.add("hide-liquid-orbs");
    if (c.showBgGrid === false) document.body.classList.add("hide-bg-grid");
    document.body.classList.remove("pop-mode-smooth", "pop-mode-gentle-pop", "pop-mode-silk-glow", "pop-mode-off");
    const pm = ["smooth", "gentle-pop", "silk-glow", "off"].includes(c.hoverPopMode) ? c.hoverPopMode : "smooth";
    document.body.classList.add(`pop-mode-${pm}`);
    document.body.classList.remove("motion-intensity-balanced", "motion-intensity-vivid", "motion-intensity-eco");
    const mi = ["balanced", "vivid", "eco"].includes(c.motionIntensity) ? c.motionIntensity : "balanced";
    document.body.classList.add(`motion-intensity-${mi}`);
  }

  function populateDashboardControls() {
    const langSel = document.getElementById("ctrlDefaultLang");
    if (langSel && !langSel.options.length && Array.isArray(window.INDIAN_LANGUAGES)) {
      window.INDIAN_LANGUAGES.forEach((l) => {
        const opt = document.createElement("option");
        opt.value = l.code;
        opt.textContent = l.label;
        langSel.appendChild(opt);
      });
    }
    const ctrl = { ...DEFAULT_CONTROLS, ...(data.controls && typeof data.controls === "object" ? data.controls : {}) };
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v !== false; };
    setVal("ctrlFestivalMode", ctrl.festivalMode || "auto");
    setVal("ctrlFestivalEffectStyle", ctrl.festivalEffectStyle || "effect-1");
    setVal("ctrlDefaultTheme", ctrl.defaultTheme || "default");
    setVal("ctrlFestivalTitle", ctrl.festivalTitle || "");
    setVal("ctrlFestivalMessage", ctrl.festivalMessage || "");
    setVal("ctrlDefaultLang", ctrl.defaultLang || "en");
    setVal("ctrlLayoutMode", ctrl.layoutMode || "horizontal");
    setVal("ctrlCardStyle", ctrl.cardStyle || "glass");
    setVal("ctrlAnimeEffect", ctrl.animeEffect || "none");
    setVal("ctrlVideoStyle", ctrl.videoStyle || "none");
    setVal("ctrlDensityMode", ctrl.densityMode || "comfortable");
    setVal("ctrlFontScale", ctrl.fontScale || "normal");
    setVal("ctrlCornerStyle", ctrl.cornerStyle || "rounded");
    setVal("ctrlMotionMode", ctrl.motionMode || "smooth");
    setVal("ctrlHoverPopMode", ctrl.hoverPopMode || "smooth");
    setVal("ctrlMotionIntensity", ctrl.motionIntensity || "balanced");
    setVal("ctrlAccentColor", ctrl.accentColor && /^#[0-9a-f]{6}$/i.test(ctrl.accentColor) ? ctrl.accentColor : "#22f3e8");
    setVal("ctrlTickerText", ctrl.tickerText || "");
    setVal("ctrlMaintenanceMsg", ctrl.maintenanceMsg || "");
    setVal("ctrlFooterText", ctrl.footerText || "");
    setChk("ctrlEnableParticles", ctrl.enableParticles);
    setChk("ctrlEnableVideoStyle", ctrl.enableVideoStyle !== false);
    setChk("ctrlShowTicker", ctrl.showTicker !== false);
    setChk("ctrlShowNextBusCard", ctrl.showNextBusCard !== false);
    setChk("ctrlShowLiquidOrbs", ctrl.showLiquidOrbs);
    setChk("ctrlShowBgGrid", ctrl.showBgGrid);
    setChk("ctrlShowLayoutPicker", ctrl.showLayoutPicker);
    setChk("ctrlShowStyleButton", ctrl.showStyleButton);
    setChk("ctrlShowThemePicker", ctrl.showThemePicker);
    setChk("ctrlShowLanguagePicker", ctrl.showLanguagePicker);
    setChk("ctrlShowLiveClock", ctrl.showLiveClock);
    setChk("ctrlShowShareButton", ctrl.showShareButton);
    setChk("ctrlShowQuickAccess", ctrl.showQuickAccess);
    setChk("ctrlShowFeedbackRating", ctrl.showFeedbackRating);
    setChk("ctrlShowDirectFeedbackLink", ctrl.showDirectFeedbackLink);
    setChk("ctrlEnableCopyProtect", ctrl.enableCopyProtect);
    const hiddenSet = new Set(Array.isArray(ctrl.hiddenSections) ? ctrl.hiddenSections : []);
    document.querySelectorAll(".ctrl-section-toggle").forEach((chk) => {
      chk.checked = !hiddenSet.has(chk.value);
    });
    applyAdminVisualStyles(ctrl);
  }

  function initAdminLayoutSelector() {
    const LAYOUT_KEY = "kk_admin_layout_mode";
    const sel = document.getElementById("adminLayoutModeSelect");
    if (!sel) return;
    function applyLayout(mode) {
      const valid = mode === "vertical" ? "vertical" : "horizontal";
      document.body.classList.toggle("layout-vertical", valid === "vertical");
      sel.value = valid;
      requestAnimationFrame(() => window.__positionAdminPill?.());
    }
    let saved = "horizontal";
    try {
      const stored = localStorage.getItem(LAYOUT_KEY);
      if (stored === "vertical" || stored === "horizontal") saved = stored;
    } catch {}
    applyLayout(saved);
    sel.addEventListener("change", (e) => {
      const next = e.target.value === "vertical" ? "vertical" : "horizontal";
      try { localStorage.setItem(LAYOUT_KEY, next); } catch {}
      applyLayout(next);
    });
  }

  function populateFields() {
    const logoSrc = data.images?.logo || "images/logo.png";
    document.getElementById("adminLogoImg").value = logoSrc;
    updatePreviewElement(document.getElementById("adminLogoPreview"), logoSrc, "images/logo.png");
    const adminHeaderLogo = document.getElementById("adminBrandLogoImg");
    if (adminHeaderLogo && isSafeUrlOrPath(logoSrc)) adminHeaderLogo.src = logoSrc;

    document.getElementById("adminAnnouncement").value = data.announcement || "";
    document.getElementById("adminQuickNotice").value = data.quickNotice || "";
    document.getElementById("adminContactPhone").value = data.contactPhone || "";

    const roadSrc = data.images?.roadBoard || "images/road-board.png";
    const busSrc = data.images?.busStand || "images/bus-stand.png";
    const poovalurBusSrc = data.images?.poovalurBusStand || "images/poovalur-bus-stand.jpg";
    const villageSrc = data.images?.villageAddress || "images/village-address.jpg";
    const postSrc = data.images?.postOffice || "images/post-office.jpg";

    document.getElementById("adminRoadImg").value = roadSrc;
    updatePreviewElement(document.getElementById("adminRoadPreview"), roadSrc, "images/road-board.png");

    document.getElementById("adminBusImg").value = busSrc;
    updatePreviewElement(document.getElementById("adminBusPreview"), busSrc, "images/bus-stand.png");
    document.getElementById("adminBusPill").value = data.uiText?.busStopPill || "";
    document.getElementById("adminBusTag").value = data.uiText?.busStandTag || "";
    document.getElementById("adminBusTitle").value = data.uiText?.busStandTitle || "";
    document.getElementById("adminBusNote").value = data.busStandNote || "";
    document.getElementById("adminBusMapBtnLabel").value = data.uiText?.viewOnMap || "";
    document.getElementById("adminBusMapUrl").value = data.busMapUrl || "";

    document.getElementById("adminPoovalurBusImg").value = poovalurBusSrc;
    updatePreviewElement(document.getElementById("adminPoovalurBusPreview"), poovalurBusSrc, "images/poovalur-bus-stand.jpg");
    document.getElementById("adminPoovalurBusTag").value = data.uiText?.poovalurBusStandTag || "";
    document.getElementById("adminPoovalurBusTitle").value = data.uiText?.poovalurBusStandTitle || "";
    document.getElementById("adminPoovalurBusNote").value = data.poovalurBusStandNote || "";
    document.getElementById("adminPoovalurBusMapUrl").value = data.poovalurBusMapUrl || "";

    document.getElementById("adminVillageImg").value = villageSrc;
    updatePreviewElement(document.getElementById("adminVillagePreview"), villageSrc, "images/village-address.jpg");

    document.getElementById("adminPostImg").value = postSrc;
    updatePreviewElement(document.getElementById("adminPostPreview"), postSrc, "images/post-office.jpg");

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

    const taluk = data.talukOffice || {};
    const elTalukName = document.getElementById("talukNameInput");
    if (elTalukName) elTalukName.value = taluk.name || "Avudaiyarkovil Taluk / VAO";
    const elTalukRole = document.getElementById("talukRoleInput");
    if (elTalukRole) elTalukRole.value = taluk.role || "Revenue & Village Officer";
    const elTalukAddr = document.getElementById("talukAddressInput");
    if (elTalukAddr) elTalukAddr.value = taluk.address || "Avudaiyarkovil, Pudukkottai District, Tamil Nadu";
    const elTalukHours = document.getElementById("talukHoursInput");
    if (elTalukHours) elTalukHours.value = taluk.hours || "Mon–Fri • 10:00 AM – 5:00 PM";
    const elTalukPhone = document.getElementById("talukPhoneInput");
    if (elTalukPhone) elTalukPhone.value = taluk.phone || "";
    const elTalukMap = document.getElementById("talukMapUrlInput");
    if (elTalukMap) elTalukMap.value = taluk.locationUrl || "";
    const elTalukImg = document.getElementById("talukImageInput");
    if (elTalukImg) elTalukImg.value = taluk.image || "images/taluk-office.jpg";

    renderBusList();
    renderPoovalurBusList();
    renderEventList();
    renderVillageImageList();
    renderVillageVideoList();
    renderVoiceNoteList();
    renderHighlightList();
    renderSosList();
    renderNewsList();
    renderServiceList();
    renderVillageLinkList();
    renderLocalFeedbacks();
    populateUiTextFields();
    populateDashboardControls();
    if (typeof window.__renderStylePresets === "function") window.__renderStylePresets();
    if (typeof window.__refreshCommunityFeaturesV28 === "function") window.__refreshCommunityFeaturesV28();
    syncVideoStyleSelectOptions();
    renderVideoStyleManager();
    renderAdminStats();
    resizeAllBoxes();
  }

  function resetBusForm() {
    editingBusIndex = null;
    const form = document.getElementById("busAddForm");
    if (form) form.reset();
    document.getElementById("busNoteInput").value = "Daily";
    document.getElementById("busSubmitBtn").textContent = "Add Karuppukurichi Bus Timing";
    document.getElementById("busCancelEditBtn").hidden = true;
  }

  function resetPoovalurBusForm() {
    editingPoovalurBusIndex = null;
    const form = document.getElementById("poovalurBusAddForm");
    if (form) form.reset();
    document.getElementById("poovalurBusNoteInput").value = "Daily";
    document.getElementById("poovalurBusSubmitBtn").textContent = "Add Poovalur Bus Timing";
    document.getElementById("poovalurBusCancelEditBtn").hidden = true;
  }

  function resetEventForm() {
    editingEventIndex = null;
    const form = document.getElementById("eventAddForm");
    if (form) form.reset();
    document.getElementById("eventSubmitBtn").textContent = "Add Event";
    document.getElementById("eventCancelEditBtn").hidden = true;
  }

  function resetVillageImageForm() {
    editingVillageImageIndex = null;
    const form = document.getElementById("villageImageAddForm");
    if (form) form.reset();
    const previewEl = document.getElementById("villageImgPreview");
    if (previewEl) {
      previewEl.src = "";
      previewEl.hidden = true;
    }
    const statusEl = document.getElementById("villageImgUploadStatus");
    if (statusEl) {
      statusEl.className = "muted-tag";
      statusEl.textContent = "Or paste URL below";
    }
    document.getElementById("villageImgSubmitBtn").textContent = "Add Village Image";
    document.getElementById("villageImgCancelEditBtn").hidden = true;
    resizeAllBoxes(form || document);
  }

  function resetVillageVideoForm() {
    editingVillageVideoIndex = null;
    const form = document.getElementById("villageVideoAddForm");
    if (form) form.reset();
    const previewEl = document.getElementById("villageVidPreview");
    if (previewEl) {
      previewEl.src = "";
      previewEl.hidden = true;
    }
    const statusEl = document.getElementById("villageVidUploadStatus");
    if (statusEl) {
      statusEl.className = "muted-tag";
      statusEl.textContent = "Or paste YouTube / Video link below";
    }
    document.getElementById("villageVidSubmitBtn").textContent = "Add Village Video";
    document.getElementById("villageVidCancelEditBtn").hidden = true;
    resizeAllBoxes(form || document);
  }

  function resetHighlightForm() {
    editingHighlightIndex = null;
    const form = document.getElementById("highlightAddForm");
    if (form) form.reset();
    document.getElementById("highlightSubmitBtn").textContent = "Add Highlight";
    document.getElementById("highlightCancelEditBtn").hidden = true;
  }

  function resetSosForm() {
    editingSosIndex = null;
    const form = document.getElementById("sosAddForm");
    if (form) form.reset();
    document.getElementById("sosSubmitBtn").textContent = "Add Helpline";
    document.getElementById("sosCancelEditBtn").hidden = true;
  }

  function renderBusList() {
    const container = document.getElementById("adminBusList");
    const buses = data.buses || [];
    container.innerHTML = buses
      .map(
        (b, idx) => `
        <div class="admin-row">
          <span><strong>${escapeHtml(b.time)}</strong> • ${escapeHtml(b.route)} (${escapeHtml(b.type)})</span>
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
        const item = data.buses[idx];
        if (!item) return;
        editingBusIndex = idx;
        document.getElementById("busTimeInput").value = item.time || "";
        document.getElementById("busRouteInput").value = item.route || "";
        document.getElementById("busTypeInput").value = item.type || "";
        document.getElementById("busNoteInput").value = item.note || "Daily";
        document.getElementById("busSubmitBtn").textContent = "Update Karuppukurichi Bus Timing";
        document.getElementById("busCancelEditBtn").hidden = false;
        resizeAllBoxes(document.getElementById("busAddForm"));
        document.getElementById("busTimeInput").focus();
      });
    });

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        data.buses.splice(idx, 1);
        if (editingBusIndex === idx) resetBusForm();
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
        const item = data.poovalurBuses[idx];
        if (!item) return;
        editingPoovalurBusIndex = idx;
        document.getElementById("poovalurBusTimeInput").value = item.time || "";
        document.getElementById("poovalurBusRouteInput").value = item.route || "";
        document.getElementById("poovalurBusTypeInput").value = item.type || "";
        document.getElementById("poovalurBusNoteInput").value = item.note || "Daily";
        document.getElementById("poovalurBusSubmitBtn").textContent = "Update Poovalur Bus Timing";
        document.getElementById("poovalurBusCancelEditBtn").hidden = false;
        resizeAllBoxes(document.getElementById("poovalurBusAddForm"));
        document.getElementById("poovalurBusTimeInput").focus();
      });
    });

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        data.poovalurBuses.splice(idx, 1);
        if (editingPoovalurBusIndex === idx) resetPoovalurBusForm();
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
        const item = data.events[idx];
        if (!item) return;
        editingEventIndex = idx;
        document.getElementById("eventTitleInput").value = item.title || "";
        document.getElementById("eventDateInput").value = item.date || "";
        document.getElementById("eventPlaceInput").value = item.place || "";
        document.getElementById("eventDescInput").value = item.desc || "";
        document.getElementById("eventSubmitBtn").textContent = "Update Event";
        document.getElementById("eventCancelEditBtn").hidden = false;
        resizeAllBoxes(document.getElementById("eventAddForm"));
        document.getElementById("eventTitleInput").focus();
      });
    });

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        data.events.splice(idx, 1);
        if (editingEventIndex === idx) resetEventForm();
        persistLocal("Event deleted.");
        renderEventList();
      });
    });
  }

  function renderVillageImageList() {
    const container = document.getElementById("adminVillageImageList");
    const items = data.villageImages || [];
    if (!items.length) {
      container.innerHTML = `<p class="sub-copy media-empty-note">No gallery photos yet — click <strong>Upload Photo</strong> to add your first village photo!</p>`;
      renderAdminStats();
      return;
    }
    container.innerHTML = items
      .map((item, idx) => {
        const isInline = /^data:image\//i.test(item.url || "");
        const sourceLabel = isInline ? "Uploaded Photo" : item.url;
        const previewHtml = isSafeUrlOrPath(item.url) && item.url
          ? `<img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.title)}" class="media-gallery-thumb" loading="lazy" decoding="async" />`
          : `<div class="media-gallery-placeholder">🖼️</div>`;
        return `
        <article class="media-gallery-card">
          ${previewHtml}
          <div class="media-gallery-body">
            <strong>${escapeHtml(item.title || "Village Photo")}</strong>
            ${item.caption ? `<p>${escapeHtml(item.caption)}</p>` : ""}
            <span class="ui-text-default">${escapeHtml(sourceLabel)}</span>
            <div class="row-actions media-card-actions">
              <label class="glass-btn mini-action-btn upload-trigger-btn">
                📤 Replace
                <input type="file" class="replace-img-file" data-index="${idx}" accept="image/png,image/jpeg,image/webp,image/gif" hidden />
              </label>
              <button class="edit-btn mini-action-btn" data-index="${idx}" type="button">✏️ Edit</button>
              <button class="delete-btn mini-action-btn" data-index="${idx}" type="button">🗑️ Delete</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    container.querySelectorAll(".replace-img-file").forEach((fileInput) => {
      fileInput.addEventListener("change", async () => {
        const idx = Number(fileInput.dataset.index);
        const file = fileInput.files?.[0];
        if (!file || !data.villageImages[idx]) return;
        try {
          const mediaUrl = await processUploadedMedia(file, {
            folder: "gallery",
            statusTarget: document.getElementById("villageImgUploadStatus")
          });
          data.villageImages[idx] = { ...data.villageImages[idx], url: mediaUrl };
          await persistLocal("Village photo replaced & live!");
          renderVillageImageList();
        } catch (err) {
          showFormError(err.message);
        } finally {
          fileInput.value = "";
        }
      });
    });

    container.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        const item = data.villageImages[idx];
        if (!item) return;
        editingVillageImageIndex = idx;
        document.getElementById("villageImgTitleInput").value = item.title || "";
        document.getElementById("villageImgUrlInput").value = item.url || "";
        document.getElementById("villageImgCaptionInput").value = item.caption || "";
        updatePreviewElement(document.getElementById("villageImgPreview"), item.url || "");
        document.getElementById("villageImgSubmitBtn").textContent = "Update Village Image";
        document.getElementById("villageImgCancelEditBtn").hidden = false;
        resizeAllBoxes(document.getElementById("villageImageAddForm"));
        document.getElementById("villageImgTitleInput").focus();
      });
    });

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        data.villageImages.splice(idx, 1);
        if (editingVillageImageIndex === idx) resetVillageImageForm();
        persistLocal("Village image deleted.");
        renderVillageImageList();
      });
    });
    renderAdminStats();
  }

  function renderVillageVideoList() {
    const container = document.getElementById("adminVillageVideoList");
    const items = data.villageVideos || [];
    if (!items.length) {
      container.innerHTML = `<p class="sub-copy media-empty-note">No gallery videos yet — click <strong>Upload Video</strong> or paste a YouTube link!</p>`;
      renderAdminStats();
      return;
    }
    container.innerHTML = items
      .map((item, idx) => {
        const urlStr = String(item.url || "");
        const isInline = /^data:video\//i.test(urlStr);
        const isDirectVid = isInline || /\.(mp4|webm|ogg)($|\?)/i.test(urlStr);
        const previewHtml = isDirectVid && isSafeUrlOrPath(urlStr)
          ? `<video src="${escapeHtml(urlStr)}" class="media-gallery-thumb" controls preload="metadata" muted></video>`
          : `<div class="media-gallery-placeholder">🎬 <span>Video Link</span></div>`;
        return `
        <article class="media-gallery-card">
          ${previewHtml}
          <div class="media-gallery-body">
            <strong>${escapeHtml(item.title || "Village Video")}</strong>
            ${item.desc ? `<p>${escapeHtml(item.desc)}</p>` : ""}
            <span class="ui-text-default">${escapeHtml(isInline ? "Uploaded Video" : urlStr)}</span>
            <div class="row-actions media-card-actions">
              <label class="glass-btn mini-action-btn upload-trigger-btn">
                📤 Replace
                <input type="file" class="replace-vid-file" data-index="${idx}" accept="video/mp4,video/webm,video/ogg" hidden />
              </label>
              <button class="edit-btn mini-action-btn" data-index="${idx}" type="button">✏️ Edit</button>
              <button class="delete-btn mini-action-btn" data-index="${idx}" type="button">🗑️ Delete</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    container.querySelectorAll(".replace-vid-file").forEach((fileInput) => {
      fileInput.addEventListener("change", async () => {
        const idx = Number(fileInput.dataset.index);
        const file = fileInput.files?.[0];
        if (!file || !data.villageVideos[idx]) return;
        try {
          const mediaUrl = await processUploadedMedia(file, {
            folder: "videos",
            isVideo: true,
            statusTarget: document.getElementById("villageVidUploadStatus")
          });
          data.villageVideos[idx] = { ...data.villageVideos[idx], url: mediaUrl };
          await persistLocal("Village video replaced & live!");
          renderVillageVideoList();
        } catch (err) {
          showFormError(err.message);
        } finally {
          fileInput.value = "";
        }
      });
    });

    container.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        const item = data.villageVideos[idx];
        if (!item) return;
        editingVillageVideoIndex = idx;
        document.getElementById("villageVidTitleInput").value = item.title || "";
        document.getElementById("villageVidUrlInput").value = item.url || "";
        document.getElementById("villageVidDescInput").value = item.desc || "";
        const previewEl = document.getElementById("villageVidPreview");
        if (previewEl && /^data:video\/|\.mp4($|\?)|\.webm($|\?)|\.ogg($|\?)/i.test(item.url || "")) {
          previewEl.src = item.url;
          previewEl.hidden = false;
        }
        document.getElementById("villageVidSubmitBtn").textContent = "Update Village Video";
        document.getElementById("villageVidCancelEditBtn").hidden = false;
        resizeAllBoxes(document.getElementById("villageVideoAddForm"));
        document.getElementById("villageVidTitleInput").focus();
      });
    });

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        data.villageVideos.splice(idx, 1);
        if (editingVillageVideoIndex === idx) resetVillageVideoForm();
        persistLocal("Village video deleted.");
        renderVillageVideoList();
      });
    });
    renderAdminStats();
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
        const item = data.highlights[idx];
        if (!item) return;
        editingHighlightIndex = idx;
        document.getElementById("highlightTitleInput").value = item.title || "";
        document.getElementById("highlightDescInput").value = item.desc || "";
        document.getElementById("highlightSubmitBtn").textContent = "Update Highlight";
        document.getElementById("highlightCancelEditBtn").hidden = false;
        document.getElementById("highlightTitleInput").focus();
      });
    });

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        data.highlights.splice(idx, 1);
        if (editingHighlightIndex === idx) resetHighlightForm();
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
        const item = data.sos[idx];
        if (!item) return;
        editingSosIndex = idx;
        document.getElementById("sosLabelInput").value = item.label || "";
        document.getElementById("sosNumberInput").value = item.number || "";
        document.getElementById("sosSubmitBtn").textContent = "Update Helpline";
        document.getElementById("sosCancelEditBtn").hidden = false;
        document.getElementById("sosLabelInput").focus();
      });
    });

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        data.sos.splice(idx, 1);
        if (editingSosIndex === idx) resetSosForm();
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
    const logoImg = document.getElementById("adminLogoImg").value.trim() || "images/logo.png";
    const roadImg = document.getElementById("adminRoadImg").value.trim() || "images/road-board.png";
    const busImg = document.getElementById("adminBusImg").value.trim() || "images/bus-stand.png";
    const poovalurBusImg =
      document.getElementById("adminPoovalurBusImg").value.trim() || "images/poovalur-bus-stand.jpg";
    const villageImg = document.getElementById("adminVillageImg").value.trim() || "images/village-address.jpg";
    const postImg = document.getElementById("adminPostImg").value.trim() || "images/post-office.jpg";
    const busMapUrl = document.getElementById("adminBusMapUrl").value.trim();
    const poovalurBusMapUrl = document.getElementById("adminPoovalurBusMapUrl").value.trim();
    if (![logoImg, roadImg, busImg, poovalurBusImg, villageImg, postImg, busMapUrl, poovalurBusMapUrl].every(isSafeUrlOrPath)) {
      showFormError("Invalid photo path or URL. Use relative paths (images/...), uploaded media, or https:// links only.");
      return;
    }
    data.announcement = cleanText(document.getElementById("adminAnnouncement").value);
    data.quickNotice = cleanText(document.getElementById("adminQuickNotice").value);
    data.contactPhone = cleanText(document.getElementById("adminContactPhone").value);
    data.images = {
      ...(data.images || {}),
      logo: logoImg,
      roadBoard: roadImg,
      busStand: busImg,
      poovalurBusStand: poovalurBusImg,
      villageAddress: villageImg,
      postOffice: postImg
    };
    data.busStandNote = cleanText(document.getElementById("adminBusNote").value);
    data.busMapUrl = busMapUrl;
    data.poovalurBusStandNote = cleanText(document.getElementById("adminPoovalurBusNote").value);
    data.poovalurBusMapUrl = poovalurBusMapUrl;
    const nextUiText = { ...(data.uiText && typeof data.uiText === "object" ? data.uiText : {}) };
    const directLabelPairs = [
      ["busStopPill", "adminBusPill"],
      ["busStandTag", "adminBusTag"],
      ["busStandTitle", "adminBusTitle"],
      ["viewOnMap", "adminBusMapBtnLabel"],
      ["poovalurBusStandTag", "adminPoovalurBusTag"],
      ["poovalurBusStandTitle", "adminPoovalurBusTitle"]
    ];
    directLabelPairs.forEach(([key, inputId]) => {
      const val = cleanText(document.getElementById(inputId)?.value);
      if (val) nextUiText[key] = val;
      else delete nextUiText[key];
    });
    data.uiText = nextUiText;
    populateUiTextFields();
    updatePreviewElement(document.getElementById("adminLogoPreview"), logoImg, "images/logo.png");
    const adminHeaderLogo = document.getElementById("adminBrandLogoImg");
    if (adminHeaderLogo && isSafeUrlOrPath(logoImg)) adminHeaderLogo.src = logoImg;
    persistLocal("General details, logo & photos saved!");
  });

  // Client-side image compression + Supabase Storage upload helper (with automatic safe Data URL fallback)
  function compressImageToDataUrl(file, { maxDim = 1280, quality = 0.82, preserveAlpha = false } = {}) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Unsupported image file."));
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const mime = preserveAlpha || file.type === "image/png" ? "image/png" : "image/jpeg";
          const dataUrl = canvas.toDataURL(mime, quality);
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read selected file."));
      reader.onload = () => resolve(String(reader.result || ""));
      reader.readAsDataURL(file);
    });
  }

  async function processUploadedMedia(file, { folder, isVideo = false, isLogo = false, statusTarget }) {
    if (!file) return "";
    if (statusTarget) {
      statusTarget.hidden = false;
      statusTarget.className = "muted-tag";
      statusTarget.textContent = `Uploading ${file.name}…`;
    }

    let uploadTarget = file;
    if (!isVideo) {
      const allowedImg = ["image/png", "image/jpeg", "image/webp", "image/gif"];
      if (!allowedImg.includes(file.type)) {
        throw new Error("Please select a PNG, JPG, WebP, or GIF image.");
      }
      // Always optimize large images so uploads & loads stay super fast
      if (file.type !== "image/gif") {
        const optimizedDataUrl = await compressImageToDataUrl(file, {
          maxDim: isLogo ? 512 : 1280,
          quality: isLogo ? 0.92 : 0.82,
          preserveAlpha: isLogo
        });
        const blob = await fetch(optimizedDataUrl).then((r) => r.blob());
        uploadTarget = new File([blob], file.name, { type: blob.type || "image/jpeg" });
        // Try Supabase Storage first; if bucket isn't created yet, return safe optimized data URL
        if (adminSession && window.VillageContent?.uploadMedia) {
          try {
            const uploaded = await window.VillageContent.uploadMedia(uploadTarget, folder, adminSession);
            if (statusTarget) {
              statusTarget.className = "success-text";
              statusTarget.textContent = "Uploaded cleanly!";
            }
            return uploaded.url;
          } catch {
            if (statusTarget) {
              statusTarget.className = "success-text";
              statusTarget.textContent = "Image optimized & ready!";
            }
            return optimizedDataUrl;
          }
        }
        return optimizedDataUrl;
      }
    } else {
      const allowedVid = ["video/mp4", "video/webm", "video/ogg"];
      if (!allowedVid.includes(file.type)) {
        throw new Error("Please select an MP4, WebM, or OGG video.");
      }
    }

    if (adminSession && window.VillageContent?.uploadMedia) {
      try {
        const uploaded = await window.VillageContent.uploadMedia(uploadTarget, folder, adminSession);
        if (statusTarget) {
          statusTarget.className = "success-text";
          statusTarget.textContent = "Uploaded cleanly!";
        }
        return uploaded.url;
      } catch {
        // Fallback below
      }
    }

    const maxInlineBytes = isVideo ? 3.5 * 1024 * 1024 : 900 * 1024;
    if (uploadTarget.size > maxInlineBytes) {
      throw new Error(
        isVideo
          ? "Video is larger than 3.5 MB and Supabase Storage bucket 'village-media' is not enabled yet. Run the storage SQL migration or use a compressed clip / YouTube link."
          : "GIF is too large for inline storage without the Supabase 'village-media' bucket."
      );
    }

    const inlineUrl = await readFileAsDataUrl(uploadTarget);
    if (statusTarget) {
      statusTarget.className = "success-text";
      statusTarget.textContent = "Media ready!";
    }
    return inlineUrl;
  }

  function wireCorePhotoUpload(fileInputId, urlInputId, previewId, imageKey, labelName, isLogo = false) {
    const fileEl = document.getElementById(fileInputId);
    const urlEl = document.getElementById(urlInputId);
    const previewEl = document.getElementById(previewId);
    const coreStatus = document.getElementById("coreMediaUploadStatus");
    if (!fileEl || !urlEl) return;

    urlEl.addEventListener("input", () => updatePreviewElement(previewEl, urlEl.value.trim()));

    fileEl.addEventListener("change", async () => {
      const file = fileEl.files?.[0];
      if (!file) return;
      try {
        const mediaUrl = await processUploadedMedia(file, {
          folder: isLogo ? "logo" : "core",
          isLogo,
          statusTarget: coreStatus
        });
        if (!mediaUrl || !isSafeUrlOrPath(mediaUrl)) throw new Error("Upload produced invalid URL.");
        urlEl.value = mediaUrl;
        updatePreviewElement(previewEl, mediaUrl);
        data.images = { ...(data.images || {}), [imageKey]: mediaUrl };
        if (isLogo) {
          const adminHeaderLogo = document.getElementById("adminBrandLogoImg");
          if (adminHeaderLogo) adminHeaderLogo.src = mediaUrl;
        }
        await persistLocal(`${labelName} uploaded & saved live!`);
      } catch (err) {
        if (coreStatus) {
          coreStatus.hidden = false;
          coreStatus.className = "error-text";
          coreStatus.textContent = err.message;
        }
        showFormError(err.message);
      } finally {
        fileEl.value = "";
      }
    });
  }

  wireCorePhotoUpload("adminLogoFile", "adminLogoImg", "adminLogoPreview", "logo", "Website Logo", true);
  wireCorePhotoUpload("adminRoadFile", "adminRoadImg", "adminRoadPreview", "roadBoard", "Road Board Photo");
  wireCorePhotoUpload("adminBusFile", "adminBusImg", "adminBusPreview", "busStand", "Karuppukurichi Bus Photo");
  wireCorePhotoUpload("adminPoovalurBusFile", "adminPoovalurBusImg", "adminPoovalurBusPreview", "poovalurBusStand", "Poovalur Bus Photo");
  wireCorePhotoUpload("adminVillageFile", "adminVillageImg", "adminVillagePreview", "villageAddress", "Village Photo");
  wireCorePhotoUpload("adminPostFile", "adminPostImg", "adminPostPreview", "postOffice", "Post Office Photo");

  const CORE_IMAGE_SLOT_MAP = {
    logo: { inputId: "adminLogoImg", previewId: "adminLogoPreview", defaultPath: "images/logo.png", label: "Website Logo" },
    roadBoard: { inputId: "adminRoadImg", previewId: "adminRoadPreview", defaultPath: "images/road-board.png", label: "Road Board Photo" },
    busStand: { inputId: "adminBusImg", previewId: "adminBusPreview", defaultPath: "images/bus-stand.png", label: "Karuppukurichi Bus Photo" },
    poovalurBusStand: { inputId: "adminPoovalurBusImg", previewId: "adminPoovalurBusPreview", defaultPath: "images/poovalur-bus-stand.jpg", label: "Poovalur Bus Photo" },
    villageAddress: { inputId: "adminVillageImg", previewId: "adminVillagePreview", defaultPath: "images/village-address.jpg", label: "Village Address Photo" },
    postOffice: { inputId: "adminPostImg", previewId: "adminPostPreview", defaultPath: "images/post-office.jpg", label: "Post Office Photo" }
  };

  const swapPhotosBtn = document.getElementById("swapPhotosBtn");
  if (swapPhotosBtn) {
    swapPhotosBtn.addEventListener("click", async () => {
      const keyA = document.getElementById("swapPhotoA")?.value;
      const keyB = document.getElementById("swapPhotoB")?.value;
      const swapStatus = document.getElementById("swapPhotoStatus");
      if (!keyA || !keyB || keyA === keyB) {
        if (swapStatus) {
          swapStatus.className = "error-text";
          swapStatus.textContent = "Please choose two different photo slots to swap.";
        }
        return;
      }
      const slotA = CORE_IMAGE_SLOT_MAP[keyA];
      const slotB = CORE_IMAGE_SLOT_MAP[keyB];
      if (!slotA || !slotB) return;

      const inputA = document.getElementById(slotA.inputId);
      const inputB = document.getElementById(slotB.inputId);
      const valA = cleanText(inputA?.value) || slotA.defaultPath;
      const valB = cleanText(inputB?.value) || slotB.defaultPath;

      if (!isSafeUrlOrPath(valA) || !isSafeUrlOrPath(valB)) {
        showFormError("Cannot swap: one of the image paths or URLs is invalid.");
        return;
      }

      if (inputA) inputA.value = valB;
      if (inputB) inputB.value = valA;
      updatePreviewElement(document.getElementById(slotA.previewId), valB, slotA.defaultPath);
      updatePreviewElement(document.getElementById(slotB.previewId), valA, slotB.defaultPath);

      data.images = {
        ...(data.images || {}),
        [keyA]: valB,
        [keyB]: valA
      };

      const adminHeaderLogo = document.getElementById("adminBrandLogoImg");
      if (adminHeaderLogo && isSafeUrlOrPath(data.images.logo)) {
        adminHeaderLogo.src = data.images.logo || "images/logo.png";
      }

      if (swapStatus) {
        swapStatus.className = "success-text";
        swapStatus.textContent = `Swapped ${slotA.label} ↔ ${slotB.label}! Saving live…`;
      }
      await persistLocal(`Swapped ${slotA.label} and ${slotB.label}!`);
    });
  }

  const villageImgFileEl = document.getElementById("villageImgFile");
  if (villageImgFileEl) {
    villageImgFileEl.addEventListener("change", async () => {
      const file = villageImgFileEl.files?.[0];
      if (!file) return;
      const statusTarget = document.getElementById("villageImgUploadStatus");
      const urlInput = document.getElementById("villageImgUrlInput");
      const titleInput = document.getElementById("villageImgTitleInput");
      const previewEl = document.getElementById("villageImgPreview");
      try {
        const mediaUrl = await processUploadedMedia(file, {
          folder: "gallery",
          statusTarget
        });
        urlInput.value = mediaUrl;
        updatePreviewElement(previewEl, mediaUrl);
        if (!titleInput.value.trim()) {
          titleInput.value = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ").trim() || "Village Photo";
        }
        // Automatically save into Village Images when editing an existing item or adding a new uploaded photo!
        const entry = {
          title: cleanText(titleInput.value),
          url: mediaUrl,
          caption: cleanText(document.getElementById("villageImgCaptionInput").value)
        };
        data.villageImages = data.villageImages || [];
        if (editingVillageImageIndex !== null && data.villageImages[editingVillageImageIndex]) {
          data.villageImages[editingVillageImageIndex] = entry;
          await persistLocal("Village image updated & live!");
        } else {
          data.villageImages.push(entry);
          await persistLocal("New village image uploaded & published live!");
        }
        resetVillageImageForm();
        renderVillageImageList();
      } catch (err) {
        if (statusTarget) {
          statusTarget.className = "error-text";
          statusTarget.textContent = err.message;
        }
        showFormError(err.message);
      } finally {
        villageImgFileEl.value = "";
      }
    });
  }

  const villageVidFileEl = document.getElementById("villageVidFile");
  if (villageVidFileEl) {
    villageVidFileEl.addEventListener("change", async () => {
      const file = villageVidFileEl.files?.[0];
      if (!file) return;
      const statusTarget = document.getElementById("villageVidUploadStatus");
      const urlInput = document.getElementById("villageVidUrlInput");
      const titleInput = document.getElementById("villageVidTitleInput");
      const previewEl = document.getElementById("villageVidPreview");
      try {
        const mediaUrl = await processUploadedMedia(file, {
          folder: "videos",
          isVideo: true,
          statusTarget
        });
        urlInput.value = mediaUrl;
        if (previewEl) {
          previewEl.src = mediaUrl;
          previewEl.hidden = false;
        }
        if (!titleInput.value.trim()) {
          titleInput.value = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ").trim() || "Village Video";
        }
        const entry = {
          title: cleanText(titleInput.value),
          url: mediaUrl,
          desc: cleanText(document.getElementById("villageVidDescInput").value)
        };
        data.villageVideos = data.villageVideos || [];
        if (editingVillageVideoIndex !== null && data.villageVideos[editingVillageVideoIndex]) {
          data.villageVideos[editingVillageVideoIndex] = entry;
          await persistLocal("Village video updated & live!");
        } else {
          data.villageVideos.push(entry);
          await persistLocal("New village video uploaded & published live!");
        }
        resetVillageVideoForm();
        renderVillageVideoList();
      } catch (err) {
        if (statusTarget) {
          statusTarget.className = "error-text";
          statusTarget.textContent = err.message;
        }
        showFormError(err.message);
      } finally {
        villageVidFileEl.value = "";
      }
    });
  }

  document.getElementById("busAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.buses = data.buses || [];
    const entry = {
      time: cleanText(document.getElementById("busTimeInput").value),
      route: cleanText(document.getElementById("busRouteInput").value),
      type: cleanText(document.getElementById("busTypeInput").value),
      note: cleanText(document.getElementById("busNoteInput").value) || "Daily"
    };
    if (editingBusIndex !== null && data.buses[editingBusIndex]) {
      data.buses[editingBusIndex] = entry;
      persistLocal("Bus timing updated!");
    } else {
      data.buses.push(entry);
      persistLocal("New bus timing added!");
    }
    resetBusForm();
    renderBusList();
  });

  document.getElementById("busCancelEditBtn").addEventListener("click", resetBusForm);

  document.getElementById("poovalurBusAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.poovalurBuses = data.poovalurBuses || [];
    const entry = {
      time: cleanText(document.getElementById("poovalurBusTimeInput").value),
      route: cleanText(document.getElementById("poovalurBusRouteInput").value),
      type: cleanText(document.getElementById("poovalurBusTypeInput").value),
      note: cleanText(document.getElementById("poovalurBusNoteInput").value) || "Daily"
    };
    if (editingPoovalurBusIndex !== null && data.poovalurBuses[editingPoovalurBusIndex]) {
      data.poovalurBuses[editingPoovalurBusIndex] = entry;
      persistLocal("Poovalur bus timing updated!");
    } else {
      data.poovalurBuses.push(entry);
      persistLocal("New Poovalur bus timing added!");
    }
    resetPoovalurBusForm();
    renderPoovalurBusList();
  });

  document.getElementById("poovalurBusCancelEditBtn").addEventListener("click", resetPoovalurBusForm);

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
    const entry = {
      title: cleanText(document.getElementById("eventTitleInput").value),
      date: cleanText(document.getElementById("eventDateInput").value),
      place: cleanText(document.getElementById("eventPlaceInput").value),
      desc: cleanText(document.getElementById("eventDescInput").value)
    };
    if (editingEventIndex !== null && data.events[editingEventIndex]) {
      data.events[editingEventIndex] = entry;
      persistLocal("Event updated!");
    } else {
      data.events.push(entry);
      persistLocal("New event added!");
    }
    resetEventForm();
    renderEventList();
  });

  document.getElementById("eventCancelEditBtn").addEventListener("click", resetEventForm);

  document.getElementById("villageImageAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const imgUrl = cleanText(document.getElementById("villageImgUrlInput").value);
    if (!isSafeUrlOrPath(imgUrl)) {
      showFormError("Invalid image path or URL. Use images/... or https:// links only.");
      return;
    }
    data.villageImages = data.villageImages || [];
    const entry = {
      title: cleanText(document.getElementById("villageImgTitleInput").value),
      url: imgUrl,
      caption: cleanText(document.getElementById("villageImgCaptionInput").value)
    };
    if (editingVillageImageIndex !== null && data.villageImages[editingVillageImageIndex]) {
      data.villageImages[editingVillageImageIndex] = entry;
      persistLocal("Village image updated!");
    } else {
      data.villageImages.push(entry);
      persistLocal("New village image added!");
    }
    resetVillageImageForm();
    renderVillageImageList();
  });

  document.getElementById("villageImgCancelEditBtn").addEventListener("click", resetVillageImageForm);

  document.getElementById("villageVideoAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const vidUrl = cleanText(document.getElementById("villageVidUrlInput").value);
    if (!isSafeUrlOrPath(vidUrl)) {
      showFormError("Invalid video link or path. Use videos/... or https:// YouTube links only.");
      return;
    }
    data.villageVideos = data.villageVideos || [];
    const entry = {
      title: cleanText(document.getElementById("villageVidTitleInput").value),
      url: vidUrl,
      desc: cleanText(document.getElementById("villageVidDescInput").value)
    };
    if (editingVillageVideoIndex !== null && data.villageVideos[editingVillageVideoIndex]) {
      data.villageVideos[editingVillageVideoIndex] = entry;
      persistLocal("Village video updated!");
    } else {
      data.villageVideos.push(entry);
      persistLocal("New village video added!");
    }
    resetVillageVideoForm();
    renderVillageVideoList();
  });

  document.getElementById("villageVidCancelEditBtn").addEventListener("click", resetVillageVideoForm);

  document.getElementById("highlightAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.highlights = data.highlights || [];
    const entry = {
      title: cleanText(document.getElementById("highlightTitleInput").value),
      desc: cleanText(document.getElementById("highlightDescInput").value)
    };
    if (editingHighlightIndex !== null && data.highlights[editingHighlightIndex]) {
      data.highlights[editingHighlightIndex] = entry;
      persistLocal("Village highlight updated!");
    } else {
      data.highlights.push(entry);
      persistLocal("New village highlight added!");
    }
    resetHighlightForm();
    renderHighlightList();
  });

  document.getElementById("highlightCancelEditBtn").addEventListener("click", resetHighlightForm);

  const talukPhotoFileInput = document.getElementById("talukPhotoFileInput");
  if (talukPhotoFileInput) {
    talukPhotoFileInput.addEventListener("change", async () => {
      const file = talukPhotoFileInput.files?.[0];
      const status = document.getElementById("talukPhotoStatus");
      if (!file) return;
      if (status) status.textContent = "Reading image…";
      try {
        const reader = new FileReader();
        const dataUrl = await new Promise((resolve, reject) => {
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Could not read file"));
          reader.readAsDataURL(file);
        });
        const imgInput = document.getElementById("talukImageInput");
        if (imgInput) imgInput.value = String(dataUrl);
        if (status) status.textContent = "Photo ready! Click 'Save Location, Post & Taluk Office' below.";
      } catch (err) {
        if (status) status.textContent = `Upload failed: ${err.message}`;
      }
    });
  }

  document.getElementById("locationForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const locMapUrl = document.getElementById("locMapUrlInput").value.trim();
    const postMapUrl = document.getElementById("postMapUrlInput").value.trim();
    const talukMapUrl = (document.getElementById("talukMapUrlInput")?.value || "").trim();
    const talukImgUrl = (document.getElementById("talukImageInput")?.value || "images/taluk-office.jpg").trim();
    if (![locMapUrl, postMapUrl, talukMapUrl].every(isSafeUrlOrPath)) {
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
    data.talukOffice = {
      name: (document.getElementById("talukNameInput")?.value || "Avudaiyarkovil Taluk / VAO").trim(),
      role: (document.getElementById("talukRoleInput")?.value || "Revenue & Village Officer").trim(),
      address: (document.getElementById("talukAddressInput")?.value || "").trim(),
      hours: (document.getElementById("talukHoursInput")?.value || "").trim(),
      phone: (document.getElementById("talukPhoneInput")?.value || "").trim(),
      locationUrl: talukMapUrl,
      image: talukImgUrl || "images/taluk-office.jpg"
    };
    persistLocal("Location, Post & Taluk Office details saved!");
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
    const entry = {
      label: cleanText(document.getElementById("sosLabelInput").value),
      number: cleanText(document.getElementById("sosNumberInput").value)
    };
    if (editingSosIndex !== null && data.sos[editingSosIndex]) {
      data.sos[editingSosIndex] = entry;
      persistLocal("Emergency helpline updated!");
    } else {
      data.sos.push(entry);
      persistLocal("Emergency helpline added!");
    }
    resetSosForm();
    renderSosList();
  });

  document.getElementById("sosCancelEditBtn").addEventListener("click", resetSosForm);

  document.getElementById("uiTextSearchInput").addEventListener("input", (e) => {
    renderUiTextEditor(e.target.value);
  });

  document.getElementById("uiTextForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const overrides = { ...(data.uiText && typeof data.uiText === "object" ? data.uiText : {}) };
    document.querySelectorAll("#uiTextFieldsContainer [data-ui-key]").forEach((el) => {
      const key = el.getAttribute("data-ui-key");
      if (!key) return;
      const val = cleanText(el.value);
      if (val) overrides[key] = val;
      else delete overrides[key];
    });
    data.uiText = overrides;
    persistLocal("All dashboard words & labels saved!");
  });

  document.getElementById("uiTextResetBtn").addEventListener("click", () => {
    data.uiText = {};
    populateUiTextFields();
    persistLocal("All words & labels reset to defaults!");
  });

  document.getElementById("ctrlAccentResetBtn").addEventListener("click", () => {
    const picker = document.getElementById("ctrlAccentColor");
    if (picker) picker.value = "#22f3e8";
    if (data.controls) delete data.controls.accentColor;
    document.documentElement.style.removeProperty("--neon-cyan");
  });

  document.getElementById("dashboardControlsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const hiddenSections = [];
    document.querySelectorAll(".ctrl-section-toggle").forEach((chk) => {
      if (!chk.checked) hiddenSections.push(chk.value);
    });
    const rawAccent = document.getElementById("ctrlAccentColor").value || "";
    const accentColor = rawAccent.toLowerCase() === "#22f3e8" ? "" : rawAccent;
    data.controls = {
      festivalMode: document.getElementById("ctrlFestivalMode").value || "auto",
      festivalEffectStyle: document.getElementById("ctrlFestivalEffectStyle").value || "effect-1",
      festivalTitle: cleanText(document.getElementById("ctrlFestivalTitle").value),
      festivalMessage: cleanText(document.getElementById("ctrlFestivalMessage").value),
      enableParticles: document.getElementById("ctrlEnableParticles").checked,
      enableVideoStyle: document.getElementById("ctrlEnableVideoStyle").checked,
      showTicker: document.getElementById("ctrlShowTicker").checked,
      showNextBusCard: document.getElementById("ctrlShowNextBusCard").checked,
      tickerText: cleanText(document.getElementById("ctrlTickerText").value),
      showLiquidOrbs: document.getElementById("ctrlShowLiquidOrbs").checked,
      showBgGrid: document.getElementById("ctrlShowBgGrid").checked,
      showLayoutPicker: document.getElementById("ctrlShowLayoutPicker").checked,
      showStyleButton: document.getElementById("ctrlShowStyleButton").checked,
      layoutMode: document.getElementById("ctrlLayoutMode").value || "horizontal",
      cardStyle: document.getElementById("ctrlCardStyle").value || "glass",
      animeEffect: document.getElementById("ctrlAnimeEffect").value || "none",
      videoStyle: document.getElementById("ctrlVideoStyle").value || "none",
      densityMode: document.getElementById("ctrlDensityMode").value || "comfortable",
      fontScale: document.getElementById("ctrlFontScale").value || "normal",
      cornerStyle: document.getElementById("ctrlCornerStyle").value || "rounded",
      motionMode: document.getElementById("ctrlMotionMode").value || "smooth",
      hoverPopMode: document.getElementById("ctrlHoverPopMode")?.value || "smooth",
      motionIntensity: document.getElementById("ctrlMotionIntensity")?.value || "balanced",
      accentColor,
      maintenanceMsg: cleanText(document.getElementById("ctrlMaintenanceMsg").value),
      footerText: cleanText(document.getElementById("ctrlFooterText").value),
      defaultTheme: document.getElementById("ctrlDefaultTheme").value || "default",
      defaultLang: document.getElementById("ctrlDefaultLang").value || "en",
      showThemePicker: document.getElementById("ctrlShowThemePicker").checked,
      showLanguagePicker: document.getElementById("ctrlShowLanguagePicker").checked,
      showLiveClock: document.getElementById("ctrlShowLiveClock").checked,
      showShareButton: document.getElementById("ctrlShowShareButton").checked,
      showQuickAccess: document.getElementById("ctrlShowQuickAccess").checked,
      showFeedbackRating: document.getElementById("ctrlShowFeedbackRating").checked,
      showDirectFeedbackLink: document.getElementById("ctrlShowDirectFeedbackLink").checked,
      enableCopyProtect: document.getElementById("ctrlEnableCopyProtect").checked,
      hiddenSections
    };
    applyAdminVisualStyles(data.controls);
    persistLocal("Dashboard styles, layout, effects & controls saved live!");
  });

  document.getElementById("ctrlResetBtn").addEventListener("click", () => {
    data.controls = { ...DEFAULT_CONTROLS };
    populateDashboardControls();
    persistLocal("Dashboard controls reset to defaults!");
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

  // Disable copy, cut, non-editable right-click, drag, and text selection in the Admin Panel
  // (Paste via Ctrl+V / Cmd+V / right-click / long-press remains enabled inside every input/textarea.)
  (function initAdminCopyProtect() {
    const isEditable = (el) => {
      const tag = el?.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || Boolean(el?.isContentEditable);
    };
    const blockEvent = (e) => {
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

  document.querySelectorAll("[data-reset-core]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const key = btn.getAttribute("data-reset-core");
      const slot = CORE_IMAGE_SLOT_MAP[key];
      if (!slot) return;
      const inputEl = document.getElementById(slot.inputId);
      const previewEl = document.getElementById(slot.previewId);
      if (inputEl) inputEl.value = slot.defaultPath;
      updatePreviewElement(previewEl, slot.defaultPath, slot.defaultPath);
      data.images = { ...(data.images || {}), [key]: slot.defaultPath };
      if (key === "logo") {
        const adminHeaderLogo = document.getElementById("adminBrandLogoImg");
        if (adminHeaderLogo) adminHeaderLogo.src = slot.defaultPath;
      }
      await persistLocal(`${slot.label} reset to default!`);
    });
  });

  let editingVoiceNoteIndex = null;
  let voiceMediaRecorder = null;
  let voiceRecordStream = null;
  let voiceRecordChunks = [];
  let voiceRecordTimerId = 0;
  let voiceRecordStartMs = 0;

  function stopVoiceRecorderStream() {
    if (voiceRecordTimerId) {
      clearInterval(voiceRecordTimerId);
      voiceRecordTimerId = 0;
    }
    if (voiceRecordStream) {
      voiceRecordStream.getTracks().forEach((tr) => tr.stop());
      voiceRecordStream = null;
    }
  }

  function resetVoiceNoteForm() {
    editingVoiceNoteIndex = null;
    if (voiceMediaRecorder && voiceMediaRecorder.state !== "inactive") {
      try { voiceMediaRecorder.stop(); } catch {}
    }
    stopVoiceRecorderStream();
    const form = document.getElementById("voiceNoteAddForm");
    if (form) form.reset();
    const previewEl = document.getElementById("voiceAudioPreview");
    if (previewEl) {
      previewEl.src = "";
      previewEl.hidden = true;
    }
    const clearBtn = document.getElementById("voiceClearPreviewBtn");
    if (clearBtn) clearBtn.hidden = true;
    const stopBtn = document.getElementById("voiceStopBtn");
    if (stopBtn) stopBtn.hidden = true;
    const recBtn = document.getElementById("voiceRecordBtn");
    if (recBtn) {
      recBtn.disabled = false;
      recBtn.classList.remove("voice-recording-active");
      recBtn.textContent = "🔴 Record Voice";
    }
    const timerEl = document.getElementById("voiceRecordTimer");
    if (timerEl) {
      timerEl.hidden = true;
      timerEl.textContent = "00:00";
    }
    const statusTarget = document.getElementById("voiceUploadStatus");
    if (statusTarget) {
      statusTarget.className = "ui-text-default";
      statusTarget.textContent = "Record directly with your mic or upload a pre-recorded audio file.";
    }
    document.getElementById("voiceSubmitBtn").textContent = "Publish Voice Note";
    document.getElementById("voiceCancelEditBtn").hidden = true;
    resizeAllBoxes(form || document);
  }

  async function processUploadedAudio(file, statusTarget) {
    if (!file) return "";
    const isAudioMime = /^audio\//i.test(file.type || "") || /\.(mp3|wav|m4a|ogg|webm|aac)$/i.test(file.name || "");
    if (!isAudioMime) {
      throw new Error("Please choose a valid audio file (MP3, WAV, M4A, OGG, WebM, or AAC).");
    }
    if (statusTarget) {
      statusTarget.className = "muted-tag";
      statusTarget.textContent = `Uploading ${file.name || "recording"}…`;
    }
    if (adminSession && window.VillageContent?.uploadMedia) {
      try {
        const uploaded = await window.VillageContent.uploadMedia(file, "voice", adminSession);
        if (statusTarget) {
          statusTarget.className = "success-text";
          statusTarget.textContent = "Audio uploaded cleanly!";
        }
        return uploaded.url;
      } catch {
        // Fallback to safe inline audio data URI
      }
    }
    const maxInlineBytes = 3.5 * 1024 * 1024;
    if (file.size > maxInlineBytes) {
      throw new Error("Audio file is larger than 3.5 MB and Supabase Storage bucket 'village-media' is not enabled yet. Please use a shorter recording or enable the storage migration.");
    }
    const dataUrl = await readFileAsDataUrl(file);
    if (!isSafeUrlOrPath(dataUrl)) {
      throw new Error("Unsupported audio format for inline storage. Use MP3, WAV, OGG, WebM, M4A, or AAC.");
    }
    if (statusTarget) {
      statusTarget.className = "success-text";
      statusTarget.textContent = "Audio ready to publish!";
    }
    return dataUrl;
  }

  function renderVoiceNoteList() {
    const container = document.getElementById("adminVoiceNoteList");
    if (!container) return;
    const items = data.voiceNotes || [];
    if (!items.length) {
      container.innerHTML = `<p class="sub-copy media-empty-note">No voice notes posted yet — record or upload an announcement above!</p>`;
      renderAdminStats();
      return;
    }
    container.innerHTML = items
      .map((item, idx) => {
        const src = String(item.url || "");
        const audioHtml = isSafeUrlOrPath(src) && src
          ? `<audio src="${escapeHtml(src)}" class="voice-audio-player" controls preload="metadata"></audio>`
          : "";
        return `
        <article class="media-gallery-card">
          <div class="media-gallery-body">
            <div class="voice-note-head">
              <strong>🎙️ ${escapeHtml(item.title || "Voice Note")}</strong>
              ${item.date ? `<span class="ui-text-default">${escapeHtml(item.date)}</span>` : ""}
            </div>
            ${item.desc ? `<p>${escapeHtml(item.desc)}</p>` : ""}
            ${audioHtml}
            <div class="row-actions media-card-actions">
              <label class="glass-btn mini-action-btn upload-trigger-btn">
                📤 Replace
                <input type="file" class="replace-voice-file" data-index="${idx}" accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm,.aac" hidden />
              </label>
              <button class="edit-btn mini-action-btn" data-index="${idx}" type="button">✏️ Edit</button>
              <button class="delete-btn mini-action-btn" data-index="${idx}" type="button">🗑️ Delete</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    container.querySelectorAll(".replace-voice-file").forEach((fileInput) => {
      fileInput.addEventListener("change", async () => {
        const idx = Number(fileInput.dataset.index);
        const file = fileInput.files?.[0];
        if (!file || !data.voiceNotes[idx]) return;
        try {
          const audioUrl = await processUploadedAudio(file, document.getElementById("voiceUploadStatus"));
          data.voiceNotes[idx] = { ...data.voiceNotes[idx], url: audioUrl, date: new Date().toLocaleString() };
          await persistLocal("Voice note audio replaced & live!");
          renderVoiceNoteList();
        } catch (err) {
          showFormError(err.message);
        } finally {
          fileInput.value = "";
        }
      });
    });

    container.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        const item = data.voiceNotes[idx];
        if (!item) return;
        editingVoiceNoteIndex = idx;
        document.getElementById("voiceTitleInput").value = item.title || "";
        document.getElementById("voiceDescInput").value = item.desc || "";
        document.getElementById("voiceUrlInput").value = item.url || "";
        const previewEl = document.getElementById("voiceAudioPreview");
        if (previewEl && isSafeUrlOrPath(item.url) && item.url) {
          previewEl.src = item.url;
          previewEl.hidden = false;
        }
        document.getElementById("voiceClearPreviewBtn").hidden = false;
        document.getElementById("voiceSubmitBtn").textContent = "Update Voice Note";
        document.getElementById("voiceCancelEditBtn").hidden = false;
        resizeAllBoxes(document.getElementById("voiceNoteAddForm"));
        document.getElementById("voiceTitleInput").focus();
      });
    });

    container.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        data.voiceNotes.splice(idx, 1);
        if (editingVoiceNoteIndex === idx) resetVoiceNoteForm();
        persistLocal("Voice note deleted.");
        renderVoiceNoteList();
      });
    });
    renderAdminStats();
  }

  function initVoiceNoteControls() {
    const recBtn = document.getElementById("voiceRecordBtn");
    const stopBtn = document.getElementById("voiceStopBtn");
    const timerEl = document.getElementById("voiceRecordTimer");
    const fileInput = document.getElementById("voiceFileInput");
    const previewEl = document.getElementById("voiceAudioPreview");
    const clearBtn = document.getElementById("voiceClearPreviewBtn");
    const urlInput = document.getElementById("voiceUrlInput");
    const statusTarget = document.getElementById("voiceUploadStatus");
    const form = document.getElementById("voiceNoteAddForm");
    const cancelBtn = document.getElementById("voiceCancelEditBtn");
    if (!form) return;

    if (recBtn) {
      recBtn.addEventListener("click", async () => {
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
          showFormError("Direct mic recording is not supported in this browser. Please upload an audio file instead.");
          return;
        }
        try {
          voiceRecordStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          voiceRecordChunks = [];
          const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
          const mimeType = candidates.find((m) => MediaRecorder.isTypeSupported?.(m)) || "";
          voiceMediaRecorder = mimeType
            ? new MediaRecorder(voiceRecordStream, { mimeType })
            : new MediaRecorder(voiceRecordStream);

          voiceMediaRecorder.addEventListener("dataavailable", (ev) => {
            if (ev.data && ev.data.size > 0) voiceRecordChunks.push(ev.data);
          });

          voiceMediaRecorder.addEventListener("stop", async () => {
            stopVoiceRecorderStream();
            const chosenType = voiceMediaRecorder?.mimeType || mimeType || "audio/webm";
            const ext = chosenType.includes("mp4") ? "m4a" : chosenType.includes("ogg") ? "ogg" : "webm";
            const blob = new Blob(voiceRecordChunks, { type: chosenType });
            const file = new File([blob], `voice-note-${Date.now()}.${ext}`, { type: chosenType });
            try {
              const audioUrl = await processUploadedAudio(file, statusTarget);
              urlInput.value = audioUrl;
              if (previewEl) {
                previewEl.src = audioUrl;
                previewEl.hidden = false;
              }
              if (clearBtn) clearBtn.hidden = false;
              const titleEl = document.getElementById("voiceTitleInput");
              if (titleEl && !titleEl.value.trim()) {
                titleEl.value = `Village Voice Note (${new Date().toLocaleDateString()})`;
              }
              resizeAllBoxes(form);
            } catch (err) {
              if (statusTarget) {
                statusTarget.className = "error-text";
                statusTarget.textContent = err.message;
              }
              showFormError(err.message);
            } finally {
              recBtn.disabled = false;
              recBtn.classList.remove("voice-recording-active");
              recBtn.textContent = "🔴 Record Voice";
              if (stopBtn) stopBtn.hidden = true;
              if (timerEl) timerEl.hidden = true;
            }
          });

          voiceMediaRecorder.start();
          voiceRecordStartMs = Date.now();
          recBtn.disabled = true;
          recBtn.classList.add("voice-recording-active");
          recBtn.textContent = "● Recording…";
          if (stopBtn) stopBtn.hidden = false;
          if (timerEl) {
            timerEl.hidden = false;
            timerEl.textContent = "00:00";
          }
          if (statusTarget) {
            statusTarget.className = "muted-tag";
            statusTarget.textContent = "Speak clearly into your microphone, then click Stop Recording.";
          }
          voiceRecordTimerId = window.setInterval(() => {
            const elapsed = Math.floor((Date.now() - voiceRecordStartMs) / 1000);
            const m = String(Math.floor(elapsed / 60)).padStart(2, "0");
            const s = String(elapsed % 60).padStart(2, "0");
            if (timerEl) timerEl.textContent = `${m}:${s}`;
          }, 500);
        } catch (err) {
          stopVoiceRecorderStream();
          showFormError(`Microphone access failed: ${err.message || "Permission denied."}`);
        }
      });
    }

    if (stopBtn) {
      stopBtn.addEventListener("click", () => {
        if (voiceMediaRecorder && voiceMediaRecorder.state !== "inactive") {
          voiceMediaRecorder.stop();
        }
      });
    }

    if (fileInput) {
      fileInput.addEventListener("change", async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        try {
          const audioUrl = await processUploadedAudio(file, statusTarget);
          urlInput.value = audioUrl;
          if (previewEl) {
            previewEl.src = audioUrl;
            previewEl.hidden = false;
          }
          if (clearBtn) clearBtn.hidden = false;
          const titleEl = document.getElementById("voiceTitleInput");
          if (titleEl && !titleEl.value.trim()) {
            titleEl.value = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ").trim() || "Voice Note";
          }
          resizeAllBoxes(form);
        } catch (err) {
          if (statusTarget) {
            statusTarget.className = "error-text";
            statusTarget.textContent = err.message;
          }
          showFormError(err.message);
        } finally {
          fileInput.value = "";
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        urlInput.value = "";
        if (previewEl) {
          previewEl.src = "";
          previewEl.hidden = true;
        }
        clearBtn.hidden = true;
        resizeAllBoxes(form);
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const audioUrl = cleanText(urlInput.value);
      if (!audioUrl || !isSafeUrlOrPath(audioUrl)) {
        showFormError("Invalid audio URL. Record, upload an audio file, or paste a valid https:// audio link.");
        return;
      }
      data.voiceNotes = data.voiceNotes || [];
      const entry = {
        title: cleanText(document.getElementById("voiceTitleInput").value),
        desc: cleanText(document.getElementById("voiceDescInput").value),
        url: audioUrl,
        date: new Date().toLocaleString()
      };
      if (editingVoiceNoteIndex !== null && data.voiceNotes[editingVoiceNoteIndex]) {
        data.voiceNotes[editingVoiceNoteIndex] = entry;
        persistLocal("Voice note updated!");
      } else {
        data.voiceNotes.unshift(entry);
        persistLocal("Voice note published live to dashboard!");
      }
      resetVoiceNoteForm();
      renderVoiceNoteList();
    });

    if (cancelBtn) cancelBtn.addEventListener("click", resetVoiceNoteForm);
  }

  // =========================================================
  // 17. LIVE VIDEO STYLE MANAGER (Add, Upload MP4/WebM & Edit)
  // =========================================================
  let editingVideoStyleTarget = null; // { isCustom: true, index } or { isCustom: false, id }

  function syncVideoStyleSelectOptions() {
    const sel = document.getElementById("ctrlVideoStyle");
    if (!sel) return;
    const prevVal = data.controls?.videoStyle || sel.value || "none";
    const oldGroup = sel.querySelector('optgroup[data-custom-group="1"]');
    if (oldGroup) oldGroup.remove();
    const customs = Array.isArray(data.customVideoStyles) ? data.customVideoStyles : [];
    if (customs.length > 0) {
      const grp = document.createElement("optgroup");
      grp.label = "Custom Uploaded Video Styles";
      grp.setAttribute("data-custom-group", "1");
      customs.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = `${c.name}${c.series ? ` (${c.series})` : ""}`;
        grp.appendChild(opt);
      });
      sel.appendChild(grp);
    }
    sel.value = prevVal;
  }

  function resetVideoStyleForm() {
    editingVideoStyleTarget = null;
    const form = document.getElementById("videoStyleForm");
    if (form) form.reset();
    const accentEl = document.getElementById("vsAccentInput");
    if (accentEl) accentEl.value = "#22f3e8";
    const preview = document.getElementById("vsPreviewVideo");
    if (preview) {
      preview.pause();
      preview.removeAttribute("src");
      preview.hidden = true;
    }
    const statusEl = document.getElementById("vsUploadStatus");
    if (statusEl) statusEl.textContent = "";
    const submitBtn = document.getElementById("vsSubmitBtn");
    if (submitBtn) submitBtn.textContent = "Add Video Style";
    const cancelBtn = document.getElementById("vsCancelEditBtn");
    if (cancelBtn) cancelBtn.hidden = true;
  }

  function renderVideoStyleManager() {
    const listEl = document.getElementById("adminVideoStyleList");
    if (!listEl) return;

    const customs = Array.isArray(data.customVideoStyles) ? data.customVideoStyles : [];
    const overrides = data.videoStyleOverrides && typeof data.videoStyleOverrides === "object" ? data.videoStyleOverrides : {};
    const builtins = (window.VideoStyleStudio?.VIDEO_PRESETS || []).filter((p) => p.id !== "none");
    const activeBgId = data.controls?.videoStyle || "none";

    const customCards = customs
      .map((item, idx) => {
        const isActive = activeBgId === item.id;
        const safeUrl = isSafeUrlOrPath(item.videoUrl) ? escapeHtml(item.videoUrl) : "";
        return `
          <article class="media-gallery-card">
            <div class="media-gallery-thumb">
              ${safeUrl ? `<video src="${safeUrl}" muted loop playsinline preload="metadata"></video>` : `<div class="video-thumb-badge">🎬 ${escapeHtml(item.series || "Custom")}</div>`}
            </div>
            <div class="media-gallery-body">
              <strong>${escapeHtml(item.name)} ${isActive ? '<span class="neon-pill">ACTIVE BG</span>' : ""}</strong>
              <p>${escapeHtml(item.series || "Custom Video")} • ${escapeHtml(item.power || "Looping background video")}</p>
              <div class="media-gallery-actions">
                <button type="button" class="glass-btn mini-action-btn vs-use-btn" data-id="${escapeHtml(item.id)}">✅ Use Live</button>
                <button type="button" class="edit-btn mini-action-btn vs-edit-custom" data-idx="${idx}">✏️ Edit</button>
                <button type="button" class="delete-btn mini-action-btn vs-del-custom" data-idx="${idx}">🗑️ Delete</button>
              </div>
            </div>
          </article>`;
      })
      .join("");

    const builtinCards = builtins
      .map((base) => {
        const ov = overrides[base.id] || {};
        const merged = {
          id: base.id,
          name: ov.name || base.name,
          series: ov.series || base.series,
          power: ov.power || base.power,
          accent: ov.accent || base.accent,
          videoUrl: ov.videoUrl || ""
        };
        const isActive = activeBgId === base.id;
        const hasOverride = Boolean(overrides[base.id]);
        const safeUrl = isSafeUrlOrPath(merged.videoUrl) ? escapeHtml(merged.videoUrl) : "";
        return `
          <article class="media-gallery-card">
            <div class="media-gallery-thumb">
              ${safeUrl ? `<video src="${safeUrl}" muted loop playsinline preload="metadata"></video>` : `<div class="video-thumb-badge" style="border-left:4px solid ${escapeHtml(merged.accent)};">✨ ${escapeHtml(merged.series)}</div>`}
            </div>
            <div class="media-gallery-body">
              <strong>${escapeHtml(merged.name)} ${isActive ? '<span class="neon-pill">ACTIVE BG</span>' : ""}</strong>
              <p>${escapeHtml(merged.series)} • ${escapeHtml(merged.power)}</p>
              <div class="media-gallery-actions">
                <button type="button" class="glass-btn mini-action-btn vs-use-btn" data-id="${escapeHtml(base.id)}">✅ Use Live</button>
                <button type="button" class="edit-btn mini-action-btn vs-edit-builtin" data-id="${escapeHtml(base.id)}">✏️ Edit / Video</button>
                ${hasOverride ? `<button type="button" class="delete-btn mini-action-btn vs-reset-builtin" data-id="${escapeHtml(base.id)}">↺ Reset</button>` : ""}
              </div>
            </div>
          </article>`;
      })
      .join("");

    listEl.innerHTML = customCards + builtinCards;

    listEl.querySelectorAll(".vs-use-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        data.controls = { ...DEFAULT_CONTROLS, ...(data.controls || {}), videoStyle: id };
        const sel = document.getElementById("ctrlVideoStyle");
        if (sel) sel.value = id;
        applyAdminVisualStyles(data.controls);
        persistLocal("Live Video Style updated on Dashboard!");
        renderVideoStyleManager();
      });
    });

    listEl.querySelectorAll(".vs-edit-custom").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        const item = (data.customVideoStyles || [])[idx];
        if (!item) return;
        editingVideoStyleTarget = { isCustom: true, index: idx };
        document.getElementById("vsNameInput").value = item.name || "";
        document.getElementById("vsSeriesInput").value = item.series || "";
        document.getElementById("vsCatSelect").value = item.cat || "custom";
        document.getElementById("vsAccentInput").value = /^#[0-9a-f]{6}$/i.test(item.accent || "") ? item.accent : "#22f3e8";
        document.getElementById("vsPowerInput").value = item.power || "";
        document.getElementById("vsUrlInput").value = item.videoUrl || "";
        const preview = document.getElementById("vsPreviewVideo");
        if (preview && item.videoUrl && isSafeUrlOrPath(item.videoUrl)) {
          preview.src = item.videoUrl;
          preview.hidden = false;
        }
        document.getElementById("vsSubmitBtn").textContent = "Update Video Style";
        document.getElementById("vsCancelEditBtn").hidden = false;
        document.getElementById("vsNameInput").focus();
      });
    });

    listEl.querySelectorAll(".vs-del-custom").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        const removed = (data.customVideoStyles || []).splice(idx, 1)[0];
        if (removed && data.controls?.videoStyle === removed.id) {
          data.controls.videoStyle = "none";
        }
        if (editingVideoStyleTarget?.isCustom && editingVideoStyleTarget.index === idx) {
          resetVideoStyleForm();
        }
        syncVideoStyleSelectOptions();
        applyAdminVisualStyles(data.controls);
        persistLocal("Custom video style deleted.");
        renderVideoStyleManager();
      });
    });

    listEl.querySelectorAll(".vs-edit-builtin").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const base = builtins.find((p) => p.id === id);
        if (!base) return;
        const ov = (data.videoStyleOverrides || {})[id] || {};
        editingVideoStyleTarget = { isCustom: false, id };
        document.getElementById("vsNameInput").value = ov.name || base.name;
        document.getElementById("vsSeriesInput").value = ov.series || base.series;
        document.getElementById("vsCatSelect").value = ov.cat || base.cat;
        document.getElementById("vsAccentInput").value = /^#[0-9a-f]{6}$/i.test(ov.accent || base.accent) ? (ov.accent || base.accent) : "#22f3e8";
        document.getElementById("vsPowerInput").value = ov.power || base.power;
        document.getElementById("vsUrlInput").value = ov.videoUrl || "";
        const preview = document.getElementById("vsPreviewVideo");
        if (preview) {
          if (ov.videoUrl && isSafeUrlOrPath(ov.videoUrl)) {
            preview.src = ov.videoUrl;
            preview.hidden = false;
          } else {
            preview.hidden = true;
          }
        }
        document.getElementById("vsSubmitBtn").textContent = "Save Edited Video Style";
        document.getElementById("vsCancelEditBtn").hidden = false;
        document.getElementById("vsNameInput").focus();
      });
    });

    listEl.querySelectorAll(".vs-reset-builtin").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        if (data.videoStyleOverrides && data.videoStyleOverrides[id]) {
          delete data.videoStyleOverrides[id];
        }
        applyAdminVisualStyles(data.controls);
        persistLocal("Video style reset to built-in default.");
        renderVideoStyleManager();
      });
    });
  }

  function initVideoStyleManager() {
    const form = document.getElementById("videoStyleForm");
    const fileInput = document.getElementById("vsFileInput");
    const cancelBtn = document.getElementById("vsCancelEditBtn");
    if (!form) return;

    if (fileInput) {
      fileInput.addEventListener("change", async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        const statusTarget = document.getElementById("vsUploadStatus");
        const urlInput = document.getElementById("vsUrlInput");
        const nameInput = document.getElementById("vsNameInput");
        const preview = document.getElementById("vsPreviewVideo");
        try {
          const mediaUrl = await processUploadedMedia(file, {
            folder: "video-styles",
            isVideo: true,
            statusTarget
          });
          urlInput.value = mediaUrl;
          if (preview) {
            preview.src = mediaUrl;
            preview.hidden = false;
          }
          if (!nameInput.value.trim()) {
            nameInput.value = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ").trim() || "Custom Video Style";
          }
        } catch (err) {
          if (statusTarget) {
            statusTarget.className = "error-text";
            statusTarget.textContent = err.message;
          }
          showFormError(err.message);
        } finally {
          fileInput.value = "";
        }
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = cleanText(document.getElementById("vsNameInput").value);
      if (!name) {
        showFormError("Please enter a Character / Video Style Name.");
        return;
      }
      const series = cleanText(document.getElementById("vsSeriesInput").value) || "Custom Video";
      const cat = document.getElementById("vsCatSelect").value || "custom";
      const accent = /^#[0-9a-f]{6}$/i.test(document.getElementById("vsAccentInput").value) ? document.getElementById("vsAccentInput").value : "#22f3e8";
      const power = cleanText(document.getElementById("vsPowerInput").value) || "Looping background animation";
      const videoUrl = cleanText(document.getElementById("vsUrlInput").value);
      if (videoUrl && !isSafeUrlOrPath(videoUrl)) {
        showFormError("Invalid video URL. Upload an MP4/WebM file or paste a valid https:// video link.");
        return;
      }

      if (editingVideoStyleTarget && !editingVideoStyleTarget.isCustom) {
        data.videoStyleOverrides = data.videoStyleOverrides || {};
        data.videoStyleOverrides[editingVideoStyleTarget.id] = { name, series, cat, accent, power, videoUrl };
        persistLocal("Built-in Video Style updated live!");
      } else if (editingVideoStyleTarget?.isCustom) {
        data.customVideoStyles = data.customVideoStyles || [];
        const prev = data.customVideoStyles[editingVideoStyleTarget.index];
        if (prev) {
          data.customVideoStyles[editingVideoStyleTarget.index] = { ...prev, name, series, cat, accent, power, videoUrl };
          persistLocal("Custom Video Style updated live!");
        }
      } else {
        data.customVideoStyles = data.customVideoStyles || [];
        const id = `custom-vs-${Date.now()}`;
        data.customVideoStyles.unshift({ id, name, series, cat, accent, power, videoUrl });
        persistLocal("New Video Style added & published live!");
      }

      resetVideoStyleForm();
      syncVideoStyleSelectOptions();
      applyAdminVisualStyles(data.controls);
      renderVideoStyleManager();
    });

    if (cancelBtn) cancelBtn.addEventListener("click", resetVideoStyleForm);
  }

  // =========================================================
  // 18. GOOGLE AUTHENTICATOR (REAL SUPABASE TOTP 2FA / MFA)
  // =========================================================
  let pendingMfaSession = null;
  let pendingMfaFactorId = "";
  let enrollingFactorId = "";
  let activeVerifiedFactorId = "";

  async function syncMfaSettingsUI() {
    const badge = document.getElementById("mfaStatusBadge");
    const enableBtn = document.getElementById("mfaEnableBtn");
    const disableBtn = document.getElementById("mfaDisableBtn");
    const enrollBox = document.getElementById("mfaEnrollBox");
    const statusEl = document.getElementById("mfaSettingsStatus");
    if (!badge || !adminSession) return;
    try {
      const factors = await window.VillageContent.listTotpFactors(adminSession);
      const verified = factors.find((f) => f.status === "verified");
      if (verified) {
        activeVerifiedFactorId = verified.id;
        badge.textContent = "🟢 2FA Active (Google Authenticator Enabled)";
        if (enableBtn) enableBtn.hidden = true;
        if (disableBtn) disableBtn.hidden = false;
        if (enrollBox) enrollBox.hidden = true;
      } else {
        activeVerifiedFactorId = "";
        badge.textContent = "⚪ 2FA Not Enabled Yet";
        if (enableBtn) enableBtn.hidden = false;
        if (disableBtn) disableBtn.hidden = true;
      }
    } catch (err) {
      badge.textContent = "2FA status unavailable";
      if (statusEl) statusEl.textContent = err.message;
    }
  }

  function initGoogleAuthenticator2FA() {
    const verifyForm = document.getElementById("mfaVerifyForm");
    const backBtn = document.getElementById("mfaBackToLoginBtn");
    const enableBtn = document.getElementById("mfaEnableBtn");
    const disableBtn = document.getElementById("mfaDisableBtn");
    const confirmForm = document.getElementById("mfaConfirmForm");
    const cancelEnrollBtn = document.getElementById("mfaCancelEnrollBtn");
    const copySecretBtn = document.getElementById("mfaCopySecretBtn");

    if (verifyForm) {
      verifyForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const code = (document.getElementById("mfaCodeInput")?.value || "").replace(/\D/g, "");
        if (code.length !== 6) {
          authStatus.textContent = "Please enter the 6-digit code from Google Authenticator.";
          return;
        }
        const submitBtn = document.getElementById("mfaVerifySubmitBtn");
        if (submitBtn) submitBtn.disabled = true;
        authStatus.textContent = "Verifying code…";
        try {
          const verifiedSession = await window.VillageContent.verifyTotpFactor(pendingMfaSession, pendingMfaFactorId, code);
          adminSession = verifiedSession;
          pendingMfaSession = null;
          pendingMfaFactorId = "";
          document.getElementById("mfaVerifyView").hidden = true;
          document.getElementById("mfaCodeInput").value = "";
          authStatus.textContent = "";
          await loadRemoteContent(adminSession);
          unlockAdminWorkspace();
          syncMfaSettingsUI();
        } catch (err) {
          authStatus.textContent = `Invalid code: ${err.message}`;
          document.getElementById("mfaCodeInput").value = "";
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", async () => {
        pendingMfaSession = null;
        pendingMfaFactorId = "";
        await window.VillageContent.signOut().catch(() => {});
        document.getElementById("mfaVerifyView").hidden = true;
        document.getElementById("loginView").hidden = false;
        authStatus.textContent = "";
      });
    }

    if (enableBtn) {
      enableBtn.addEventListener("click", async () => {
        const statusEl = document.getElementById("mfaSettingsStatus");
        if (!adminSession) return;
        enableBtn.disabled = true;
        if (statusEl) statusEl.textContent = "Generating Google Authenticator QR code…";
        try {
          // Remove any stale unverified factors first
          const existing = await window.VillageContent.listTotpFactors(adminSession);
          for (const f of existing) {
            if (f.status !== "verified") {
              await window.VillageContent.unenrollTotpFactor(adminSession, f.id).catch(() => {});
            }
          }
          const enrolled = await window.VillageContent.enrollTotpFactor(adminSession, "Karuppukurichi Admin Studio");
          enrollingFactorId = enrolled.id;
          const qrImg = document.getElementById("mfaQrImg");
          const secretEl = document.getElementById("mfaSecretCode");
          if (qrImg && enrolled.totp?.qr_code) {
            qrImg.src = enrolled.totp.qr_code.startsWith("data:")
              ? enrolled.totp.qr_code
              : `data:image/svg+xml;utf-8,${encodeURIComponent(enrolled.totp.qr_code)}`;
          }
          if (secretEl) secretEl.textContent = enrolled.totp?.secret || "";
          document.getElementById("mfaEnrollBox").hidden = false;
          if (statusEl) statusEl.textContent = "Scan the QR code in Google Authenticator, then enter the 6-digit code.";
        } catch (err) {
          if (statusEl) statusEl.textContent = `Could not start 2FA setup: ${err.message}`;
        } finally {
          enableBtn.disabled = false;
        }
      });
    }

    if (copySecretBtn) {
      copySecretBtn.addEventListener("click", () => {
        const secret = document.getElementById("mfaSecretCode")?.textContent || "";
        if (!secret) return;
        navigator.clipboard?.writeText(secret).then(() => {
          copySecretBtn.textContent = "Copied ✓";
          setTimeout(() => { copySecretBtn.textContent = "Copy Key"; }, 1800);
        }).catch(() => {});
      });
    }

    if (confirmForm) {
      confirmForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const statusEl = document.getElementById("mfaSettingsStatus");
        const code = (document.getElementById("mfaConfirmCodeInput")?.value || "").replace(/\D/g, "");
        if (code.length !== 6 || !enrollingFactorId) {
          if (statusEl) statusEl.textContent = "Enter the 6-digit code shown in Google Authenticator.";
          return;
        }
        try {
          adminSession = await window.VillageContent.verifyTotpFactor(adminSession, enrollingFactorId, code);
          enrollingFactorId = "";
          document.getElementById("mfaConfirmCodeInput").value = "";
          document.getElementById("mfaEnrollBox").hidden = true;
          if (statusEl) statusEl.textContent = "Google Authenticator 2FA is now ACTIVE! Both password and phone code will be required next login.";
          await syncMfaSettingsUI();
        } catch (err) {
          if (statusEl) statusEl.textContent = `Verification failed: ${err.message}`;
        }
      });
    }

    if (cancelEnrollBtn) {
      cancelEnrollBtn.addEventListener("click", async () => {
        if (enrollingFactorId && adminSession) {
          await window.VillageContent.unenrollTotpFactor(adminSession, enrollingFactorId).catch(() => {});
          enrollingFactorId = "";
        }
        document.getElementById("mfaEnrollBox").hidden = true;
        const statusEl = document.getElementById("mfaSettingsStatus");
        if (statusEl) statusEl.textContent = "";
      });
    }

    if (disableBtn) {
      disableBtn.addEventListener("click", async () => {
        const statusEl = document.getElementById("mfaSettingsStatus");
        if (!activeVerifiedFactorId || !adminSession) return;
        if (!confirm("Disable Google Authenticator 2FA for Admin Studio?")) return;
        try {
          await window.VillageContent.unenrollTotpFactor(adminSession, activeVerifiedFactorId);
          activeVerifiedFactorId = "";
          if (statusEl) statusEl.textContent = "Google Authenticator 2FA disabled.";
          await syncMfaSettingsUI();
        } catch (err) {
          if (statusEl) statusEl.textContent = `Could not disable 2FA: ${err.message}`;
        }
      });
    }
  }

  // Admin Quick Section Search, Unsaved-Changes Tracker & Style Preset Save/Restore
  (function initAdminProductivityTools() {
    const searchInput = document.getElementById("adminSectionSearch");
    const clearBtn = document.getElementById("adminSectionSearchClear");
    const emptyMsg = document.getElementById("adminSectionEmptyMsg");
    const adminAppEl = document.getElementById("adminApp");

    function filterSectionsByQuery() {
      if (!searchInput || !adminAppEl) return;
      const q = searchInput.value.trim().toLowerCase();
      if (clearBtn) clearBtn.hidden = !q;
      const sections = Array.from(adminAppEl.querySelectorAll("section[data-admin-cat]"));
      let visibleCount = 0;
      sections.forEach((sec) => {
        if (!q) {
          sec.classList.remove("is-search-hidden");
          visibleCount++;
          return;
        }
        const text = (sec.querySelector("h2")?.textContent || "") + " " + (sec.dataset.adminCat || "") + " " + (sec.querySelector(".sub-copy")?.textContent || "");
        const matched = text.toLowerCase().includes(q);
        sec.classList.toggle("is-search-hidden", !matched);
        if (matched) visibleCount++;
      });
      if (emptyMsg) emptyMsg.hidden = !(q && visibleCount === 0);
    }

    if (searchInput) {
      searchInput.addEventListener("input", filterSectionsByQuery);
    }
    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        filterSectionsByQuery();
        searchInput.focus();
      });
    }

    if (adminAppEl) {
      adminAppEl.addEventListener("input", (e) => {
        if (e.target.id === "adminSectionSearch" || e.target.id === "uiTextSearchInput") return;
        setUnsavedState(true);
      });
      adminAppEl.addEventListener("change", (e) => {
        if (e.target.id === "adminSectionSearch" || e.target.id === "uiTextSearchInput") return;
        setUnsavedState(true);
      });
    }

    const PRESET_KEY = "kk_saved_style_preset_v1";
    const presetNameInput = document.getElementById("ctrlPresetNameInput");
    const savePresetBtn = document.getElementById("ctrlSavePresetBtn");
    const restorePresetBtn = document.getElementById("ctrlRestorePresetBtn");
    const importLegacyBtn = document.getElementById("ctrlImportLegacyPresetBtn");
    const presetListEl = document.getElementById("stylePresetList");
    const previewBanner = document.getElementById("presetPreviewBanner");
    const previewNameEl = document.getElementById("presetPreviewName");
    const confirmApplyBtn = document.getElementById("presetConfirmApplyBtn");
    const cancelPreviewBtn = document.getElementById("presetCancelPreviewBtn");

    let previewBackupControls = null;
    let previewingPresetId = "";

    function captureCurrentStyleSnapshot() {
      return {
        defaultTheme: document.getElementById("ctrlDefaultTheme")?.value || "default",
        layoutMode: document.getElementById("ctrlLayoutMode")?.value || "horizontal",
        cardStyle: document.getElementById("ctrlCardStyle")?.value || "glass",
        motionMode: document.getElementById("ctrlMotionMode")?.value || "smooth",
        hoverPopMode: document.getElementById("ctrlHoverPopMode")?.value || "smooth",
        motionIntensity: document.getElementById("ctrlMotionIntensity")?.value || "balanced",
        animeEffect: document.getElementById("ctrlAnimeEffect")?.value || "none",
        videoStyle: document.getElementById("ctrlVideoStyle")?.value || "none",
        festivalMode: document.getElementById("ctrlFestivalMode")?.value || "auto",
        festivalEffectStyle: document.getElementById("ctrlFestivalEffectStyle")?.value || "effect-1",
        densityMode: document.getElementById("ctrlDensityMode")?.value || "comfortable",
        fontScale: document.getElementById("ctrlFontScale")?.value || "normal",
        cornerStyle: document.getElementById("ctrlCornerStyle")?.value || "rounded",
        accentColor: document.getElementById("ctrlAccentColor")?.value || "",
        enableParticles: Boolean(document.getElementById("ctrlEnableParticles")?.checked),
        enableVideoStyle: Boolean(document.getElementById("ctrlEnableVideoStyle")?.checked),
        showLiquidOrbs: Boolean(document.getElementById("ctrlShowLiquidOrbs")?.checked),
        showBgGrid: Boolean(document.getElementById("ctrlShowBgGrid")?.checked)
      };
    }

    function readLegacyPreset() {
      try {
        const raw = localStorage.getItem(PRESET_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : null;
      } catch {
        return null;
      }
    }

    function endPresetPreview(restorePrevious) {
      if (restorePrevious && previewBackupControls) {
        data.controls = { ...previewBackupControls };
        populateDashboardControls();
      }
      previewBackupControls = null;
      previewingPresetId = "";
      if (previewBanner) previewBanner.hidden = true;
    }

    function startPresetPreview(preset) {
      if (!preset || !preset.settings) return;
      if (!previewBackupControls) {
        previewBackupControls = { ...DEFAULT_CONTROLS, ...(data.controls || {}) };
      }
      previewingPresetId = preset.id;
      data.controls = { ...DEFAULT_CONTROLS, ...(data.controls || {}), ...preset.settings };
      populateDashboardControls();
      if (previewNameEl) previewNameEl.textContent = `${preset.name} (not saved yet)`;
      if (previewBanner) previewBanner.hidden = false;
      updatePublishSummary(`👁 Previewing preset "${preset.name}". Click 'Apply Preset' or 'Cancel Preview'.`);
    }

    function renderStylePresets() {
      if (importLegacyBtn) {
        importLegacyBtn.hidden = !readLegacyPreset();
      }
      if (!presetListEl) return;
      const presets = Array.isArray(data.stylePresets) ? data.stylePresets : [];
      if (!presets.length) {
        presetListEl.innerHTML = `<p class="sub-copy preset-empty-note">No saved presets yet. Enter a name above and click <strong>Save Style Preset</strong>.</p>`;
        return;
      }
      presetListEl.innerHTML = presets
        .map((p, idx) => {
          const s = p.settings || {};
          const swatch = /^#[0-9a-f]{6}$/i.test(s.accentColor || "") ? s.accentColor : "#38bdf8";
          const isPrev = previewingPresetId === p.id;
          return `
            <article class="style-preset-card${isPrev ? " is-previewing" : ""}">
              <div class="style-preset-top">
                <span class="preset-swatch" style="background:${escapeHtml(swatch)};"></span>
                <strong>${escapeHtml(p.name || `Preset ${idx + 1}`)}</strong>
              </div>
              <p class="preset-meta">${escapeHtml(s.defaultTheme || "default")} • ${escapeHtml(s.cardStyle || "glass")} • ${escapeHtml(s.motionMode || "smooth")} • ${escapeHtml(s.fontScale || "normal")}</p>
              <p class="preset-meta">Video: ${escapeHtml(s.videoStyle || "none")} • Intensity: ${escapeHtml(s.motionIntensity || "balanced")}</p>
              <div class="btn-row">
                <button type="button" class="glass-btn mini-action-btn preset-preview-btn" data-idx="${idx}">👁 Preview</button>
                <button type="button" class="neon-btn mini-action-btn preset-apply-btn" data-idx="${idx}">✓ Apply</button>
                <button type="button" class="edit-btn mini-action-btn preset-rename-btn" data-idx="${idx}">✏️ Rename</button>
                <button type="button" class="delete-btn mini-action-btn preset-del-btn" data-idx="${idx}">🗑️ Delete</button>
              </div>
            </article>`;
        })
        .join("");

      presetListEl.querySelectorAll(".preset-preview-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = (data.stylePresets || [])[Number(btn.dataset.idx)];
          if (p) { startPresetPreview(p); renderStylePresets(); }
        });
      });

      presetListEl.querySelectorAll(".preset-apply-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const p = (data.stylePresets || [])[Number(btn.dataset.idx)];
          if (!p?.settings) return;
          endPresetPreview(false);
          data.controls = { ...DEFAULT_CONTROLS, ...(data.controls || {}), ...p.settings };
          populateDashboardControls();
          setUnsavedState(true);
          renderStylePresets();
          await persistLocal(`Style preset "${p.name}" applied & published live!`);
        });
      });

      presetListEl.querySelectorAll(".preset-rename-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.idx);
          const p = (data.stylePresets || [])[idx];
          if (!p) return;
          const nextName = window.prompt("Rename style preset:", p.name || "");
          if (!nextName || !nextName.trim()) return;
          data.stylePresets[idx] = { ...p, name: cleanText(nextName).slice(0, 60) };
          renderStylePresets();
          await persistLocal(`Preset renamed to "${data.stylePresets[idx].name}".`);
        });
      });

      presetListEl.querySelectorAll(".preset-del-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.idx);
          const p = (data.stylePresets || [])[idx];
          if (!p) return;
          if (!window.confirm(`Delete style preset "${p.name}"?`)) return;
          if (previewingPresetId === p.id) endPresetPreview(true);
          data.stylePresets.splice(idx, 1);
          renderStylePresets();
          await persistLocal(`Preset "${p.name}" deleted.`);
        });
      });
    }

    if (savePresetBtn) {
      savePresetBtn.addEventListener("click", async () => {
        const name = cleanText(presetNameInput?.value || "") || `Preset ${(data.stylePresets?.length || 0) + 1}`;
        const snapshot = captureCurrentStyleSnapshot();
        const entry = {
          id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: name.slice(0, 60),
          createdAt: new Date().toISOString(),
          settings: snapshot
        };
        data.stylePresets = Array.isArray(data.stylePresets) ? data.stylePresets : [];
        data.stylePresets.unshift(entry);
        try { localStorage.setItem(PRESET_KEY, JSON.stringify(snapshot)); } catch {}
        if (presetNameInput) presetNameInput.value = "";
        renderStylePresets();
        await persistLocal(`Style preset "${entry.name}" saved!`);
      });
    }

    if (restorePresetBtn) {
      restorePresetBtn.addEventListener("click", () => {
        const shared = Array.isArray(data.stylePresets) && data.stylePresets[0];
        const legacy = readLegacyPreset();
        const snap = shared ? shared.settings : legacy;
        const label = shared ? shared.name : "Local Saved Preset";
        if (!snap) {
          updatePublishSummary("No saved style preset found yet. Save one first!", true);
          return;
        }
        startPresetPreview({ id: shared?.id || "legacy", name: label, settings: snap });
        renderStylePresets();
      });
    }

    if (importLegacyBtn) {
      importLegacyBtn.addEventListener("click", async () => {
        const legacy = readLegacyPreset();
        if (!legacy) {
          importLegacyBtn.hidden = true;
          return;
        }
        data.stylePresets = Array.isArray(data.stylePresets) ? data.stylePresets : [];
        data.stylePresets.unshift({
          id: `preset-migrated-${Date.now()}`,
          name: "Imported Local Preset",
          createdAt: new Date().toISOString(),
          settings: legacy
        });
        try { localStorage.removeItem(PRESET_KEY); } catch {}
        renderStylePresets();
        await persistLocal("Legacy local style preset migrated to shared presets!");
      });
    }

    if (confirmApplyBtn) {
      confirmApplyBtn.addEventListener("click", async () => {
        const name = previewNameEl?.textContent?.replace(" (not saved yet)", "") || "Preset";
        endPresetPreview(false);
        setUnsavedState(true);
        renderStylePresets();
        await persistLocal(`Applied preset "${name}" live!`);
      });
    }

    if (cancelPreviewBtn) {
      cancelPreviewBtn.addEventListener("click", () => {
        endPresetPreview(true);
        renderStylePresets();
        updatePublishSummary("Preset preview cancelled. Previous style restored.");
      });
    }

    // Re-render presets whenever Admin unlocks or data reloads
    window.__renderStylePresets = renderStylePresets;
    renderStylePresets();
  })();

  // =========================================================
  // v2.8.0: WEATHER ADVISORY, VILLAGE OFFICIALS & QUICK POLL
  // =========================================================
  function initCommunityFeaturesV28() {
    // 19. Weather & Farming Advisory
    const waForm = document.getElementById("weatherAdvisoryForm");
    const waEnabled = document.getElementById("waEnabledCheck");
    const waLiveEnabled = document.getElementById("waLiveEnabledCheck");
    const waMapUrl = document.getElementById("waMapUrlInput");
    const waLat = document.getElementById("waLatInput");
    const waLon = document.getElementById("waLonInput");
    const waTitle = document.getElementById("waTitleInput");
    const waBadge = document.getElementById("waBadgeInput");
    const waTemp = document.getElementById("waTempInput");
    const waMeta = document.getElementById("waMetaInput");
    const waTip = document.getElementById("waTipInput");
    const waStatus = document.getElementById("waSaveStatus");

    function populateWeather() {
      const wa = data.weatherAdvisory && typeof data.weatherAdvisory === "object" ? data.weatherAdvisory : {};
      if (waEnabled) waEnabled.checked = wa.enabled !== false;
      if (waLiveEnabled) waLiveEnabled.checked = wa.liveEnabled !== false;
      if (waMapUrl) waMapUrl.value = wa.mapUrl || "https://maps.app.goo.gl/LXjTgxPcFBAu3ACi9";
      if (waLat) waLat.value = Number.isFinite(Number(wa.lat)) ? String(wa.lat) : "10.0668053";
      if (waLon) waLon.value = Number.isFinite(Number(wa.lon)) ? String(wa.lon) : "79.0934544";
      if (waTitle) waTitle.value = wa.title || "🌤️ Live Weather & Farming Advisory";
      if (waBadge) waBadge.value = wa.badge || "Good Field Day";
      if (waTemp) waTemp.value = wa.temp || "";
      if (waMeta) waMeta.value = wa.meta || "";
      if (waTip) waTip.value = wa.tip || "";
    }

    if (waForm) {
      waForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const parsedLat = Number(waLat?.value);
        const parsedLon = Number(waLon?.value);
        data.appVersion = "2.8.0";
        data.weatherAdvisory = {
          enabled: Boolean(waEnabled?.checked),
          liveEnabled: Boolean(waLiveEnabled?.checked),
          mapUrl: safeHttpUrl(waMapUrl?.value || "", "https://maps.app.goo.gl/LXjTgxPcFBAu3ACi9"),
          lat: Number.isFinite(parsedLat) && parsedLat >= -90 && parsedLat <= 90 ? parsedLat : 10.0668053,
          lon: Number.isFinite(parsedLon) && parsedLon >= -180 && parsedLon <= 180 ? parsedLon : 79.0934544,
          title: cleanText(waTitle?.value || "🌤️ Live Weather & Farming Advisory"),
          badge: cleanText(waBadge?.value || "Village Update"),
          temp: cleanText(waTemp?.value || ""),
          meta: cleanText(waMeta?.value || ""),
          tip: cleanText(waTip?.value || "")
        };
        if (waStatus) waStatus.textContent = "Saving Weather Advisory…";
        await persistLocal("Live Weather & Map Pin updated!");
        if (waStatus) waStatus.textContent = "Saved live to Dashboard & Supabase!";
      });
    }

    // 20. Village Officials & Key Contacts (Add / Edit / Cancel / Delete)
    const offForm = document.getElementById("officialForm");
    const offName = document.getElementById("officialNameInput");
    const offRole = document.getElementById("officialRoleInput");
    const offPhone = document.getElementById("officialPhoneInput");
    const offHours = document.getElementById("officialHoursInput");
    const offSubmit = document.getElementById("officialSubmitBtn");
    const offCancel = document.getElementById("officialCancelEditBtn");
    const offList = document.getElementById("adminOfficialsList");
    const offStatus = document.getElementById("officialSaveStatus");
    let editingOfficialIdx = null;

    function resetOfficialForm() {
      editingOfficialIdx = null;
      if (offForm) offForm.reset();
      if (offSubmit) offSubmit.textContent = "Add Official Contact";
      if (offCancel) offCancel.hidden = true;
    }

    function renderOfficialsList() {
      if (!offList) return;
      const items = Array.isArray(data.officials) ? data.officials : [];
      if (!items.length) {
        offList.innerHTML = `<p class="sub-copy">No village officials added yet. Use the form above to add contacts.</p>`;
        return;
      }
      offList.innerHTML = items
        .map(
          (item, idx) => `
          <div class="admin-list-item">
            <div>
              <strong>${escapeHtml(item.name || "")}</strong>
              <span class="muted-tag">${escapeHtml(item.role || "Village Contact")}</span>
              <p class="sub-copy">${escapeHtml(item.phone || "No phone")}${item.hours ? ` • ${escapeHtml(item.hours)}` : ""}</p>
            </div>
            <div class="btn-row">
              <button type="button" class="glass-btn" data-edit-official="${idx}">Edit</button>
              <button type="button" class="delete-btn" data-del-official="${idx}">Delete</button>
            </div>
          </div>`
        )
        .join("");

      offList.querySelectorAll("[data-edit-official]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.editOfficial);
          const item = data.officials?.[idx];
          if (!item) return;
          editingOfficialIdx = idx;
          if (offName) offName.value = item.name || "";
          if (offRole) offRole.value = item.role || "";
          if (offPhone) offPhone.value = item.phone || "";
          if (offHours) offHours.value = item.hours || "";
          if (offSubmit) offSubmit.textContent = "Update Official Contact";
          if (offCancel) offCancel.hidden = false;
          offName?.focus();
        });
      });

      offList.querySelectorAll("[data-del-official]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.delOfficial);
          if (!Array.isArray(data.officials) || !data.officials[idx]) return;
          data.officials.splice(idx, 1);
          resetOfficialForm();
          renderOfficialsList();
          renderAdminStats();
          await persistLocal("Official contact removed!");
          if (offStatus) offStatus.textContent = "Contact deleted and synced live.";
        });
      });
    }

    if (offCancel) offCancel.addEventListener("click", resetOfficialForm);
    if (offForm) {
      offForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = cleanText(offName?.value || "");
        const role = cleanText(offRole?.value || "");
        if (!name || !role) {
          if (offStatus) offStatus.textContent = "Please enter both Name and Role.";
          return;
        }
        const entry = {
          name,
          role,
          phone: cleanText(offPhone?.value || ""),
          hours: cleanText(offHours?.value || "")
        };
        data.appVersion = "2.8.0";
        data.officials = Array.isArray(data.officials) ? data.officials : [];
        if (editingOfficialIdx !== null && data.officials[editingOfficialIdx]) {
          data.officials[editingOfficialIdx] = entry;
        } else {
          data.officials.push(entry);
        }
        resetOfficialForm();
        renderOfficialsList();
        renderAdminStats();
        await persistLocal("Village Official contact saved live!");
        if (offStatus) offStatus.textContent = "Saved live to Dashboard & Supabase!";
      });
    }

    // 21. Community Quick Poll
    const pollForm = document.getElementById("communityPollForm");
    const pollEnabled = document.getElementById("pollEnabledCheck");
    const pollBadge = document.getElementById("pollBadgeInput");
    const pollNote = document.getElementById("pollNoteInput");
    const pollQuestion = document.getElementById("pollQuestionInput");
    const pollOptions = document.getElementById("pollOptionsInput");
    const pollStatus = document.getElementById("pollSaveStatus");

    function populatePoll() {
      const p = data.communityPoll && typeof data.communityPoll === "object" ? data.communityPoll : {};
      if (pollEnabled) pollEnabled.checked = p.enabled !== false;
      if (pollBadge) pollBadge.value = p.badge || "Community Poll";
      if (pollNote) pollNote.value = p.note || "Your selection is saved privately on this device.";
      if (pollQuestion) pollQuestion.value = p.question || "";
      if (pollOptions) pollOptions.value = Array.isArray(p.options) ? p.options.join("\n") : "";
    }

    if (pollForm) {
      pollForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const opts = String(pollOptions?.value || "")
          .split(/\r?\n/)
          .map((s) => cleanText(s))
          .filter(Boolean)
          .slice(0, 6);
        if (opts.length < 2) {
          if (pollStatus) pollStatus.textContent = "Please enter at least 2 poll options (one per line).";
          return;
        }
        data.appVersion = "2.8.0";
        data.communityPoll = {
          enabled: Boolean(pollEnabled?.checked),
          badge: cleanText(pollBadge?.value || "Community Poll"),
          question: cleanText(pollQuestion?.value || "Which village update matters most to you?"),
          options: opts,
          note: cleanText(pollNote?.value || "Your selection is saved privately on this device.")
        };
        await persistLocal("Community Quick Poll updated live!");
        if (pollStatus) pollStatus.textContent = "Poll saved live to Dashboard & Supabase!";
      });
    }

    window.__refreshCommunityFeaturesV28 = () => {
      populateWeather();
      renderOfficialsList();
      populatePoll();
      populateSecurityPolicy();
    };

    // 22. Security Policy, GPL-3.0 License & Terms (v2.10.0)
    const secForm = document.getElementById("securityPolicyForm");
    const secEnabled = document.getElementById("secEnabledCheck");
    const secSup = document.getElementById("secSupportedVerInput");
    const secUnsup = document.getElementById("secUnsupportedVerInput");
    const secAck = document.getElementById("secAckInput");
    const secPlan = document.getElementById("secPlanInput");
    const secAdvUrl = document.getElementById("secAdvisoryUrlInput");
    const secTerms = document.getElementById("secTermsInput");
    const secStatus = document.getElementById("secPolicySaveStatus");

    function populateSecurityPolicy() {
      const sp = data.securityPolicy && typeof data.securityPolicy === "object" ? data.securityPolicy : {};
      if (secEnabled) secEnabled.checked = sp.enabled !== false;
      if (secSup) secSup.value = sp.supportedVersion || "4.0.x";
      if (secUnsup) secUnsup.value = sp.unsupportedVersion || "< 4.0.0";
      if (secAck) secAck.value = sp.ackTimeline || "Within 48 hours";
      if (secPlan) secPlan.value = sp.planTimeline || "Within 5 business days";
      if (secAdvUrl) secAdvUrl.value = sp.advisoryUrl || "https://github.com/Hariharasudhan008-R/kkc-village-dashboard/security/advisories/new";
      if (secTerms) secTerms.value = sp.termsSummary || "By using Karuppukurichi Village Dashboard, you agree to these community terms:";
    }

    if (secForm) {
      secForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        data.appVersion = "4.0.0";
        data.securityPolicy = {
          enabled: Boolean(secEnabled?.checked),
          supportedVersion: cleanText(secSup?.value || "4.0.x"),
          unsupportedVersion: cleanText(secUnsup?.value || "< 4.0.0"),
          ackTimeline: cleanText(secAck?.value || "Within 48 hours"),
          planTimeline: cleanText(secPlan?.value || "Within 5 business days"),
          advisoryUrl: safeHttpUrl(secAdvUrl?.value || "", "https://github.com/Hariharasudhan008-R/kkc-village-dashboard/security/advisories/new"),
          license: "GPL-3.0",
          licenseUrl: "https://github.com/Hariharasudhan008-R/kkc-village-dashboard/blob/main/LICENSE",
          termsUrl: "https://github.com/Hariharasudhan008-R/kkc-village-dashboard/blob/main/TERMS.md",
          termsSummary: cleanText(secTerms?.value || "By using Karuppukurichi Village Dashboard, you agree to these community terms:")
        };
        await persistLocal("Security Policy, License & Terms updated live!");
        if (secStatus) secStatus.textContent = "Saved live to Dashboard & Supabase!";
      });
    }

    window.__refreshCommunityFeaturesV28();
  }

  initGoogleAuthenticator2FA();
  initVideoStyleManager();
  initVoiceNoteControls();
  initCommunityFeaturesV28();
  initAdminThemeSelector();
  initAdminLayoutSelector();
  initAdminFilterTabs();
  checkExistingSession();
  resetIdleTimer();
})();
