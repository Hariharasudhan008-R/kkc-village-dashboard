(function () {
  const SESSION_KEY = "kk_supabase_session";
  let configPromise;

  function getConfig() {
    if (!configPromise) {
      configPromise = fetch("/api/config", { cache: "no-store" }).then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(payload.error || `Configuration request failed (${response.status}).`);
        }
        if (!payload.supabaseUrl || !payload.publishableKey) {
          throw new Error("Supabase configuration is incomplete.");
        }
        return payload;
      }).catch((error) => {
        configPromise = null;
        throw error;
      });
    }
    return configPromise;
  }

  async function request(path, options = {}, accessToken = "") {
    const config = await getConfig();
    const response = await fetch(`${config.supabaseUrl}${path}`, {
      cache: "no-store",
      ...options,
      headers: {
        apikey: config.publishableKey,
        Authorization: `Bearer ${accessToken || config.publishableKey}`,
        ...(options.headers || {})
      }
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const error = new Error(payload?.message || payload?.msg || payload?.error_description || `Supabase request failed (${response.status}).`);
      error.status = response.status;
      error.code = payload?.code || payload?.error_code || "";
      throw error;
    }
    return payload;
  }

  function readSession() {
    try {
      const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      return session && session.access_token && session.refresh_token ? session : null;
    } catch {
      return null;
    }
  }

  function storeSession(session) {
    const stored = {
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_at: Date.now() + Number(session.expires_in || 3600) * 1000,
      user: session.user
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(stored));
    return stored;
  }

  async function getSession() {
    const session = readSession();
    if (!session) return null;
    if (session.expires_at > Date.now() + 60000) return session;

    try {
      const refreshed = await request("/auth/v1/token?grant_type=refresh_token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      return storeSession(refreshed);
    } catch (error) {
      // Only wipe session if auth server explicitly rejects the refresh token
      if (error.status === 400 || error.status === 401 || error.status === 403) {
        sessionStorage.removeItem(SESSION_KEY);
      }
      throw error;
    }
  }

  async function signIn(email, password) {
    const result = await request("/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    return storeSession(result);
  }

  async function signOut() {
    const session = readSession();
    sessionStorage.removeItem(SESSION_KEY);
    try {
      if (session) {
        await request("/auth/v1/logout?scope=local", { method: "POST" }, session.access_token);
      }
    } catch (error) {
      error.localSessionCleared = true;
      throw error;
    }
  }

  async function isAdmin(session) {
    return request("/rest/v1/rpc/is_site_admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }, session.access_token);
  }

  async function getContent(session) {
    const rows = await request("/rest/v1/site_content?id=eq.site&select=content,updated_at", {}, session?.access_token || "");
    return Array.isArray(rows) ? rows[0] || null : null;
  }

  async function saveContent(content, expectedUpdatedAt, changedFields, session) {
    const result = await request("/rest/v1/rpc/update_site_content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        p_content: content,
        p_expected_updated_at: expectedUpdatedAt,
        p_changed_fields: changedFields
      })
    }, session.access_token);
    return Array.isArray(result) ? result[0] : result;
  }

  async function changePassword(password, session) {
    return request("/auth/v1/user", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    }, session.access_token);
  }

  async function getAudit(session) {
    return request("/rest/v1/site_content_audit?select=id,updated_at,changed_fields,editor_id&order=updated_at.desc&limit=25", {}, session.access_token);
  }

  async function syncToGitHub(session) {
    if (!session?.access_token) {
      throw new Error("Admin session is required to sync to GitHub.");
    }
    const response = await fetch("/api/sync-github", {
      method: "POST",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${session.access_token}`
      }
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(payload?.error || `GitHub sync failed (${response.status}).`);
      error.status = response.status;
      error.code = payload?.code || "";
      throw error;
    }
    return payload;
  }

  async function uploadMedia(file, folder, session) {
    if (!session?.access_token) {
      throw new Error("Admin session is required to upload media.");
    }
    const config = await getConfig();
    const safeExt = String(file?.name || "media")
      .split(".")
      .pop()
      .replace(/[^a-zA-Z0-9]/g, "")
      .toLowerCase() || "bin";
    const cleanFolder = String(folder || "uploads").replace(/[^a-zA-Z0-9_-]/g, "");
    const objectPath = `${cleanFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
    const response = await fetch(`${config.supabaseUrl}/storage/v1/object/village-media/${objectPath}`, {
      method: "POST",
      headers: {
        apikey: config.publishableKey,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": file.type || "application/octet-stream",
        "x-upsert": "true"
      },
      body: file
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const error = new Error(payload?.message || payload?.error || `Storage upload failed (${response.status}).`);
      error.status = response.status;
      error.code = "storage_unavailable";
      throw error;
    }
    return {
      url: `${config.supabaseUrl}/storage/v1/object/public/village-media/${objectPath}`,
      source: "supabase-storage"
    };
  }

  async function listTotpFactors(session) {
    if (!session?.access_token) return [];
    const user = await request("/auth/v1/user", {}, session.access_token);
    const factors = Array.isArray(user?.factors) ? user.factors : [];
    return factors.filter((f) => f && f.factor_type === "totp");
  }

  async function enrollTotpFactor(session, friendlyName = "Karuppukurichi Admin") {
    if (!session?.access_token) throw new Error("Admin session required.");
    return request("/auth/v1/factors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ factor_type: "totp", friendly_name: friendlyName })
    }, session.access_token);
  }

  async function verifyTotpFactor(session, factorId, code) {
    if (!session?.access_token) throw new Error("Admin session required.");
    const challenge = await request(`/auth/v1/factors/${encodeURIComponent(factorId)}/challenge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }, session.access_token);
    const verified = await request(`/auth/v1/factors/${encodeURIComponent(factorId)}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challenge_id: challenge.id, code: String(code || "").trim() })
    }, session.access_token);
    if (verified && verified.access_token && verified.refresh_token) {
      return storeSession(verified);
    }
    return session;
  }

  async function unenrollTotpFactor(session, factorId) {
    if (!session?.access_token) throw new Error("Admin session required.");
    return request(`/auth/v1/factors/${encodeURIComponent(factorId)}`, {
      method: "DELETE"
    }, session.access_token);
  }

  window.VillageContent = {
    getConfig,
    getSession,
    signIn,
    signOut,
    isAdmin,
    getContent,
    saveContent,
    changePassword,
    getAudit,
    syncToGitHub,
    uploadMedia,
    listTotpFactors,
    enrollTotpFactor,
    verifyTotpFactor,
    unenrollTotpFactor
  };
})();
