const DEFAULT_REPO = "Hariharasudhan008-R/kkc-village-dashboard";
const DEFAULT_BRANCH = "main";

function normalizeContent(content) {
  return content && typeof content === "object" && !Array.isArray(content) ? content : {};
}

function formatPublishedJson(content, updatedAt) {
  return `${JSON.stringify({ content, updated_at: updatedAt }, null, 2)}\n`;
}

function formatVillageDataJs(content) {
  return `window.VILLAGE_DATA = ${JSON.stringify(content, null, 2)};\n`;
}

async function readJsonResponse(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

async function githubRequest(fetchImpl, token, path, options = {}) {
  const response = await fetchImpl(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "kkc-village-dashboard-sync",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(options.headers || {})
    }
  });
  const payload = await readJsonResponse(response);
  if (!response.ok) {
    const err = new Error(payload?.message || `GitHub API failed (${response.status}).`);
    err.status = response.status;
    throw err;
  }
  return payload;
}

async function verifyAdminAccess(fetchImpl, supabaseUrl, publishableKey, accessToken) {
  const response = await fetchImpl(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/rpc/is_site_admin`, {
    method: "POST",
    headers: {
      apikey: publishableKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: "{}"
  });
  const payload = await readJsonResponse(response);
  if (!response.ok || payload !== true) {
    const err = new Error(payload?.message || "Admin authorization required.");
    err.status = response.status === 401 ? 401 : 403;
    throw err;
  }
}

async function fetchAuthoritativeContent(fetchImpl, supabaseUrl, publishableKey, accessToken) {
  const response = await fetchImpl(
    `${supabaseUrl.replace(/\/$/, "")}/rest/v1/site_content?id=eq.site&select=content,updated_at`,
    {
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${accessToken}`,
        "Cache-Control": "no-store"
      }
    }
  );
  const rows = await readJsonResponse(response);
  if (!response.ok) {
    throw new Error(rows?.message || `Failed to read site content (${response.status}).`);
  }
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row || !row.content || typeof row.content !== "object" || !row.updated_at) {
    throw new Error("Published site content is unavailable.");
  }
  return row;
}

async function getExistingBlobSha(fetchImpl, token, repo, branch, filePath) {
  try {
    const data = await githubRequest(
      fetchImpl,
      token,
      `/repos/${repo}/contents/${filePath}?ref=${encodeURIComponent(branch)}`
    );
    return data?.sha || null;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

async function commitFilesToGitHub(fetchImpl, token, repo, branch, files, message) {
  const ref = await githubRequest(
    fetchImpl,
    token,
    `/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`
  );
  const headSha = ref?.object?.sha;
  if (!headSha) throw new Error("Unable to resolve target GitHub branch HEAD.");

  const commit = await githubRequest(fetchImpl, token, `/repos/${repo}/git/commits/${headSha}`);
  const baseTreeSha = commit?.tree?.sha;
  if (!baseTreeSha) throw new Error("Unable to resolve base Git tree.");

  const treeItems = [];
  const prepared = await Promise.all(
    files.map(async (file) => {
      const [blob, existingSha] = await Promise.all([
        githubRequest(fetchImpl, token, `/repos/${repo}/git/blobs`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: file.content, encoding: "utf-8" })
        }),
        getExistingBlobSha(fetchImpl, token, repo, branch, file.path)
      ]);
      return { path: file.path, blobSha: blob.sha, existingSha };
    })
  );
  for (const item of prepared) {
    if (item.existingSha !== item.blobSha) {
      treeItems.push({
        path: item.path,
        mode: "100644",
        type: "blob",
        sha: item.blobSha
      });
    }
  }

  if (!treeItems.length) {
    return { status: "unchanged", commitSha: headSha };
  }

  const newTree = await githubRequest(fetchImpl, token, `/repos/${repo}/git/trees`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeItems
    })
  });

  if (newTree.sha === baseTreeSha) {
    return { status: "unchanged", commitSha: headSha };
  }

  const newCommit = await githubRequest(fetchImpl, token, `/repos/${repo}/git/commits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      tree: newTree.sha,
      parents: [headSha]
    })
  });

  await githubRequest(
    fetchImpl,
    token,
    `/repos/${repo}/git/refs/heads/${encodeURIComponent(branch)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sha: newCommit.sha, force: false })
    }
  );

  return {
    status: "synced",
    commitSha: newCommit.sha,
    commitUrl: `https://github.com/${repo}/commit/${newCommit.sha}`
  };
}

module.exports = async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");

  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    return response.status(503).json({
      error: "Supabase is not configured for this deployment.",
      code: "supabase_not_configured"
    });
  }

  const authHeader = String(request.headers?.authorization || request.headers?.Authorization || "");
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const accessToken = match ? match[1].trim() : "";
  if (!accessToken) {
    return response.status(401).json({ error: "Missing admin authorization token." });
  }

  const fetchImpl = globalThis.fetch;
  try {
    await verifyAdminAccess(fetchImpl, supabaseUrl, publishableKey, accessToken);
  } catch (error) {
    return response.status(error.status || 403).json({ error: error.message });
  }

  const githubToken = (process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "").trim();
  if (!githubToken) {
    return response.status(503).json({
      error: "GitHub auto-sync is not configured yet (add GITHUB_TOKEN in Vercel Environment Variables).",
      code: "github_not_configured"
    });
  }

  const repo = (process.env.GITHUB_REPO || DEFAULT_REPO).trim();
  const branch = (process.env.GITHUB_BRANCH || DEFAULT_BRANCH).trim();

  try {
    const row = await fetchAuthoritativeContent(fetchImpl, supabaseUrl, publishableKey, accessToken);
    const content = normalizeContent(row.content);
    const files = [
      { path: "data/published-content.json", content: formatPublishedJson(content, row.updated_at) },
      { path: "data/village-data.js", content: formatVillageDataJs(content) }
    ];
    const message = `Sync dashboard content from Admin Panel (${content.lastUpdated || new Date().toISOString().slice(0, 10)})`;

    let result;
    try {
      result = await commitFilesToGitHub(fetchImpl, githubToken, repo, branch, files, message);
    } catch (error) {
      if (error.status === 409 || error.status === 422) {
        result = await commitFilesToGitHub(fetchImpl, githubToken, repo, branch, files, message);
      } else {
        throw error;
      }
    }

    return response.status(200).json({
      ok: true,
      repo,
      branch,
      updatedAt: row.updated_at,
      ...result
    });
  } catch (error) {
    return response.status(502).json({
      error: error.message || "Failed to sync content to GitHub.",
      code: "github_sync_failed"
    });
  }
};
