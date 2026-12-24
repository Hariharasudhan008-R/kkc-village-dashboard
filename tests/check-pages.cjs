const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

async function run() {
for (const file of ['js/admin.js', 'js/app.js', 'js/content-api.js', 'js/i18n.js', 'js/media-lightbox.js', 'data/village-data.js', 'api/config.js', 'api/sync-github.js', 'scripts/sync-published-content.cjs']) {
  new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
}

const published = JSON.parse(fs.readFileSync('data/published-content.json', 'utf8'));
assert.ok(published.content && typeof published.content === 'object' && !Array.isArray(published.content));
assert.ok(Number.isFinite(Date.parse(published.updated_at)));

for (const [page, script] of [['admin.html', 'js/admin.js'], ['index.html', 'js/app.js']]) {
  const html = fs.readFileSync(page, 'utf8');
  const source = fs.readFileSync(script, 'utf8');
  const ids = new Set(Array.from(html.matchAll(/\bid="([^"]+)"/g), match => match[1]));
  const references = Array.from(source.matchAll(/getElementById\("([^"]+)"\)/g), match => match[1]);
  const missing = [...new Set(references.filter(id => !ids.has(id)))];
  assert.deepEqual(missing, [], `${page} has missing element IDs`);
}

const configHandler = require('../api/config.js');
function invokeConfig(method) {
  const result = { headers: {}, statusCode: 0, body: null };
  const response = {
    setHeader(name, value) { result.headers[name] = value; return this; },
    status(code) { result.statusCode = code; return this; },
    json(body) { result.body = body; return this; }
  };
  configHandler({ method }, response);
  return result;
}

const previousUrl = process.env.SUPABASE_URL;
const previousKey = process.env.SUPABASE_PUBLISHABLE_KEY;
try {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_PUBLISHABLE_KEY;
  assert.equal(invokeConfig('POST').statusCode, 405);
  assert.equal(invokeConfig('GET').statusCode, 503);
  process.env.SUPABASE_URL = 'https://project.supabase.co';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
  const configured = invokeConfig('GET');
  assert.equal(configured.statusCode, 200);
  assert.deepEqual(configured.body, {
    supabaseUrl: 'https://project.supabase.co',
    publishableKey: 'test-publishable-key'
  });
  assert.equal(configured.headers['Cache-Control'], 'no-store');
} finally {
  if (previousUrl === undefined) delete process.env.SUPABASE_URL;
  else process.env.SUPABASE_URL = previousUrl;
  if (previousKey === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY;
  else process.env.SUPABASE_PUBLISHABLE_KEY = previousKey;
}

const apiCalls = [];
const context = {
  window: {},
  sessionStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  fetch: async (url, options = {}) => {
    apiCalls.push({ url, options });
    if (url === '/api/config') {
      return { ok: true, json: async () => ({ supabaseUrl: 'https://project.supabase.co', publishableKey: 'test-key' }) };
    }
    if (url.endsWith('/rest/v1/site_content?id=eq.site&select=content,updated_at')) {
      return { ok: true, json: async () => [{ content: { announcement: 'From DB' }, updated_at: '2026-01-01T00:00:00Z' }] };
    }
    if (url.endsWith('/rest/v1/rpc/update_site_content')) {
      return { ok: true, json: async () => ({ updated_at: '2026-01-02T00:00:00Z' }) };
    }
    if (url === '/api/sync-github') {
      return { ok: true, json: async () => ({ ok: true, status: 'synced', commitSha: 'abc1234' }) };
    }
    throw new Error(`Unexpected mocked request: ${url}`);
  }
};
vm.runInNewContext(fs.readFileSync('js/content-api.js', 'utf8'), context);
const contentRow = await context.window.VillageContent.getContent();
assert.equal(contentRow.content.announcement, 'From DB');
assert.equal(apiCalls[1].options.headers.apikey, 'test-key');

const savedRow = await context.window.VillageContent.saveContent(
  { announcement: 'Saved' },
  '2026-01-01T00:00:00Z',
  ['announcement'],
  { access_token: 'admin-access-token' }
);
assert.equal(savedRow.updated_at, '2026-01-02T00:00:00Z');
assert.equal(apiCalls[2].options.headers.Authorization, 'Bearer admin-access-token');
assert.equal(apiCalls[2].options.method, 'POST');

const ghSyncResult = await context.window.VillageContent.syncToGitHub({ access_token: 'admin-access-token' });
assert.equal(ghSyncResult.status, 'synced');
assert.equal(apiCalls[3].url, '/api/sync-github');
assert.equal(apiCalls[3].options.headers.Authorization, 'Bearer admin-access-token');

// Test api/sync-github.js
const syncGithubHandler = require('../api/sync-github.js');
async function invokeSyncGithub(method, headers = {}) {
  const result = { headers: {}, statusCode: 0, body: null };
  const response = {
    setHeader(name, value) { result.headers[name] = value; return this; },
    status(code) { result.statusCode = code; return this; },
    json(body) { result.body = body; return this; }
  };
  await syncGithubHandler({ method, headers }, response);
  return result;
}

const prevFetch = globalThis.fetch;
const prevGhToken = process.env.GITHUB_TOKEN;
try {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_PUBLISHABLE_KEY;
  delete process.env.GITHUB_TOKEN;
  assert.equal((await invokeSyncGithub('GET')).statusCode, 405);
  assert.equal((await invokeSyncGithub('POST')).statusCode, 503);

  process.env.SUPABASE_URL = 'https://project.supabase.co';
  process.env.SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
  assert.equal((await invokeSyncGithub('POST')).statusCode, 401);

  globalThis.fetch = async (url) => {
    if (url.endsWith('/rest/v1/rpc/is_site_admin')) {
      return { ok: true, status: 200, text: async () => 'false' };
    }
    throw new Error(`Unexpected URL: ${url}`);
  };
  assert.equal((await invokeSyncGithub('POST', { authorization: 'Bearer user-token' })).statusCode, 403);

  globalThis.fetch = async (url, opts = {}) => {
    if (url.endsWith('/rest/v1/rpc/is_site_admin')) {
      return { ok: true, status: 200, text: async () => 'true' };
    }
    if (url.endsWith('/rest/v1/site_content?id=eq.site&select=content,updated_at')) {
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify([{ content: { announcement: 'Updated', lastUpdated: '2026-12-24' }, updated_at: '2026-12-24T15:00:00Z' }])
      };
    }
    if (url.includes('/git/ref/heads/main')) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ object: { sha: 'head123' } }) };
    }
    if (url.includes('/git/commits/head123')) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ tree: { sha: 'baseTree123' } }) };
    }
    if (url.endsWith('/git/blobs')) {
      return { ok: true, status: 201, text: async () => JSON.stringify({ sha: 'newBlobSha' }) };
    }
    if (url.includes('/contents/data/')) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ sha: 'oldBlobSha' }) };
    }
    if (url.endsWith('/git/trees')) {
      const body = JSON.parse(opts.body);
      assert.equal(body.tree.length, 2);
      return { ok: true, status: 201, text: async () => JSON.stringify({ sha: 'newTree123' }) };
    }
    if (url.endsWith('/git/commits') && opts.method === 'POST') {
      return { ok: true, status: 201, text: async () => JSON.stringify({ sha: 'newCommit456' }) };
    }
    if (url.endsWith('/git/refs/heads/main') && opts.method === 'PATCH') {
      return { ok: true, status: 200, text: async () => JSON.stringify({ ref: 'refs/heads/main' }) };
    }
    throw new Error(`Unexpected mocked URL: ${url}`);
  };

  const missingToken = await invokeSyncGithub('POST', { authorization: 'Bearer admin-token' });
  assert.equal(missingToken.statusCode, 503);
  assert.equal(missingToken.body.code, 'github_not_configured');

  process.env.GITHUB_TOKEN = 'ghp_test_token';
  const synced = await invokeSyncGithub('POST', { authorization: 'Bearer admin-token' });
  assert.equal(synced.statusCode, 200);
  assert.equal(synced.body.status, 'synced');
  assert.equal(synced.body.commitSha, 'newCommit456');
} finally {
  globalThis.fetch = prevFetch;
  if (previousUrl === undefined) delete process.env.SUPABASE_URL;
  else process.env.SUPABASE_URL = previousUrl;
  if (previousKey === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY;
  else process.env.SUPABASE_PUBLISHABLE_KEY = previousKey;
  if (prevGhToken === undefined) delete process.env.GITHUB_TOKEN;
  else process.env.GITHUB_TOKEN = prevGhToken;
}

console.log('JavaScript syntax and page element references passed.');
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
