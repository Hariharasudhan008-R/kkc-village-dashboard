const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

async function run() {
for (const file of ['js/admin.js', 'js/app.js', 'js/content-api.js', 'js/i18n.js', 'js/auto-translate.js', 'js/style-studio.js', 'js/video-style.js', 'js/glass-select.js', 'js/interactive-glow.js', 'js/copy-protect.js', 'js/media-lightbox.js', 'js/festival-effects.js', 'data/village-data.js', 'api/config.js', 'api/sync-github.js', 'api/feedback.js', 'api/translate.js', 'api/weather.js', 'scripts/sync-published-content.cjs']) {
  new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
}

const published = JSON.parse(fs.readFileSync('data/published-content.json', 'utf8'));
assert.ok(published.content && typeof published.content === 'object' && !Array.isArray(published.content));
assert.ok(Number.isFinite(Date.parse(published.updated_at)));
assert.equal(published.content.appVersion, '2.10.0', 'published-content.json must match v2.10.0');
assert.ok(published.content.weatherAdvisory && typeof published.content.weatherAdvisory === 'object', 'weatherAdvisory missing');
assert.ok(Array.isArray(published.content.officials), 'officials array missing');
assert.ok(published.content.communityPoll && Array.isArray(published.content.communityPoll.options), 'communityPoll missing');
assert.ok(published.content.securityPolicy && published.content.securityPolicy.license === 'GPL-3.0', 'securityPolicy GPL-3.0 missing');
assert.equal(published.content.securityPolicy.supportedVersion, '2.10.x', 'supportedVersion must be 2.10.x');
assert.ok(fs.existsSync('LICENSE'), 'LICENSE file missing');
assert.ok(fs.existsSync('SECURITY.md'), 'SECURITY.md file missing');
assert.ok(fs.existsSync('TERMS.md'), 'TERMS.md file missing');
for (const page of ['index.html', 'admin.html']) {
  const html = fs.readFileSync(page, 'utf8');
  assert.ok(html.includes('<meta name="app-version" content="2.10.0" />'), `${page} must declare app-version 2.10.0`);
}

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
const previousWeb3Key = process.env.WEB3FORMS_ACCESS_KEY;
try {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_PUBLISHABLE_KEY;
  delete process.env.WEB3FORMS_ACCESS_KEY;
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
  process.env.WEB3FORMS_ACCESS_KEY = 'test-web3-public-key';
  const configuredWithWeb3 = invokeConfig('GET');
  assert.equal(configuredWithWeb3.body.web3formsAccessKey, 'test-web3-public-key');
  assert.equal(configured.headers['Cache-Control'], 'no-store');
} finally {
  if (previousUrl === undefined) delete process.env.SUPABASE_URL;
  else process.env.SUPABASE_URL = previousUrl;
  if (previousKey === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY;
  else process.env.SUPABASE_PUBLISHABLE_KEY = previousKey;
  if (previousWeb3Key === undefined) delete process.env.WEB3FORMS_ACCESS_KEY;
  else process.env.WEB3FORMS_ACCESS_KEY = previousWeb3Key;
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

// Test api/feedback.js
const feedbackHandler = require('../api/feedback.js');
async function invokeFeedback(method, body = {}) {
  const result = { headers: {}, statusCode: 0, body: null };
  const response = {
    setHeader(name, value) { result.headers[name] = value; return this; },
    status(code) { result.statusCode = code; return this; },
    json(payload) { result.body = payload; return this; }
  };
  await feedbackHandler({ method, headers: { host: 'kkc-village-dashboard-loard.vercel.app' }, body }, response);
  return result;
}

const prevWeb3 = process.env.WEB3FORMS_ACCESS_KEY;
const prevResend = process.env.RESEND_API_KEY;
try {
  delete process.env.WEB3FORMS_ACCESS_KEY;
  delete process.env.RESEND_API_KEY;
  assert.equal((await invokeFeedback('GET')).statusCode, 405);
  assert.equal((await invokeFeedback('POST', { name: '', message: '' })).statusCode, 400);

  process.env.WEB3FORMS_ACCESS_KEY = 'test-web3-key';
  globalThis.fetch = async (url, opts = {}) => {
    if (url.includes('/rest/v1/site_content')) {
      return { ok: true, text: async () => JSON.stringify([{ content: { adminConfig: { feedbackEmail: 'karuppukurichyivillage@gmail.com' } } }]) };
    }
    if (url === 'https://api.web3forms.com/submit') {
      const sent = JSON.parse(opts.body);
      assert.equal(sent.access_key, 'test-web3-key');
      assert.equal(sent.name, 'Tester');
      return { ok: true, text: async () => JSON.stringify({ success: true }) };
    }
    throw new Error(`Unexpected URL: ${url}`);
  };
  const okFb = await invokeFeedback('POST', { name: 'Tester', message: 'Hello!' });
  assert.equal(okFb.statusCode, 200);
  assert.equal(okFb.body.ok, true);
  assert.equal(okFb.body.provider, 'web3forms');
} finally {
  globalThis.fetch = prevFetch;
  if (prevWeb3 === undefined) delete process.env.WEB3FORMS_ACCESS_KEY;
  else process.env.WEB3FORMS_ACCESS_KEY = prevWeb3;
  if (prevResend === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = prevResend;
}

// Test seasonal festival date schedule (IST)
const festivalContext = { window: {} };
vm.runInNewContext(fs.readFileSync('js/festival-effects.js', 'utf8'), festivalContext);
assert.equal(festivalContext.window.getActiveFestival(new Date('2026-12-24T21:00:00+05:30')).id, 'winter');
assert.equal(festivalContext.window.getActiveFestival(new Date('2026-12-24T23:59:00+05:30')).id, 'winter');
assert.equal(festivalContext.window.getActiveFestival(new Date('2026-12-25T00:00:00+05:30')).id, 'christmas');
assert.equal(festivalContext.window.getActiveFestival(new Date('2026-12-27T23:59:00+05:30')).id, 'christmas');
assert.equal(festivalContext.window.getActiveFestival(new Date('2026-12-28T00:00:00+05:30')).id, 'newyear');
assert.equal(festivalContext.window.getActiveFestival(new Date('2027-01-03T23:59:00+05:30')).id, 'newyear');
assert.equal(festivalContext.window.getActiveFestival(new Date('2027-01-04T00:00:00+05:30')).id, 'pongal');
assert.equal(festivalContext.window.getActiveFestival(new Date('2027-01-15T23:59:00+05:30')).id, 'pongal');
assert.equal(festivalContext.window.getActiveFestival(new Date('2027-01-16T12:00:00+05:30')).id, 'mattu-pongal');
assert.equal(festivalContext.window.getActiveFestival(new Date('2027-01-17T12:00:00+05:30')).id, 'uzhavar-thirunal');
assert.equal(festivalContext.window.getActiveFestival(new Date('2027-01-18T12:00:00+05:30')), null);
assert.equal(festivalContext.window.getActiveFestival(new Date('2027-01-19T00:00:00+05:30')).id, 'republic-day');
assert.equal(festivalContext.window.getActiveFestival(new Date('2027-01-27T23:59:00+05:30')).id, 'republic-day');
assert.equal(festivalContext.window.getActiveFestival(new Date('2027-01-28T00:00:00+05:30')), null);

// Test vercel.json security headers
const vercelCfg = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const globalRule = (vercelCfg.headers || []).find((h) => h.source === '/(.*)');
assert.ok(globalRule, 'vercel.json missing global security headers rule');
const headerKeys = new Set((globalRule.headers || []).map((h) => h.key));
for (const requiredKey of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Strict-Transport-Security']) {
  assert.ok(headerKeys.has(requiredKey), `vercel.json missing header ${requiredKey}`);
}
const adminHeaderRule = (vercelCfg.headers || []).find((h) => h.source === '/admin.html');
assert.ok(adminHeaderRule && (adminHeaderRule.headers || []).some((h) => h.key === 'Permissions-Policy' && h.value.includes('microphone=(self)')), 'vercel.json must allow microphone=(self) on /admin.html');

// Test api/translate.js
const translateHandler = require('../api/translate.js');
async function invokeTranslate(method, body = {}) {
  const result = { headers: {}, statusCode: 0, body: null };
  const response = {
    setHeader(name, value) { result.headers[name] = value; return this; },
    status(code) { result.statusCode = code; return this; },
    json(payload) { result.body = payload; return this; }
  };
  await translateHandler({ method, body }, response);
  return result;
}

const prevTranslateFetch = globalThis.fetch;
try {
  assert.equal((await invokeTranslate('GET')).statusCode, 405);
  assert.equal((await invokeTranslate('POST', { targetLang: 'zz', texts: ['Hello'] })).statusCode, 400);
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => [[['வணக்கம்\u0007', 'Hello']]]
  });
  const okTr = await invokeTranslate('POST', { targetLang: 'ta', texts: ['Hello'] });
  assert.equal(okTr.statusCode, 200);
  assert.equal(okTr.body.targetLang, 'ta');
  assert.equal(okTr.body.translations.Hello, 'வணக்கம்');
} finally {
  globalThis.fetch = prevTranslateFetch;
}

// Verify SVG data URI is rejected while raster/video upload data URIs are safe
const indexHtml = fs.readFileSync('index.html', 'utf8');
assert.ok(indexHtml.includes('id="brandLogoImg"'), 'index.html missing brandLogoImg');
assert.ok(indexHtml.includes('id="layoutModeSelect"'), 'index.html missing layoutModeSelect');
assert.ok(indexHtml.includes('id="openStyleStudioBtn"'), 'index.html missing openStyleStudioBtn');
assert.ok(indexHtml.includes('id="openAnimationStudioBtn"'), 'index.html missing openAnimationStudioBtn');
assert.ok(indexHtml.includes('id="voiceNotesPanel"'), 'index.html missing voiceNotesPanel');
assert.ok(indexHtml.includes('value="solo-leveling"'), 'index.html missing Solo Leveling theme');
assert.ok(indexHtml.includes('value="sukuna-shrine"'), 'index.html missing Sukuna theme');
assert.ok(indexHtml.includes('value="gojo-void"'), 'index.html missing Gojo theme');
assert.ok(indexHtml.includes('id="siteFooter"'), 'index.html missing siteFooter');
assert.ok(indexHtml.includes("media-src 'self' https: data: blob:;"), 'index.html missing data/blob media-src CSP');

const adminHtml = fs.readFileSync('admin.html', 'utf8');
for (const reqId of [
  'adminLogoImg',
  'adminLogoFile',
  'villageImgFile',
  'villageVidFile',
  'uiTextFieldsContainer',
  'uiTextSearchInput',
  'sessionTimeoutPill',
  'swapPhotoA',
  'swapPhotoB',
  'swapPhotosBtn',
  'adminStatsBar',
  'adminFilterBar',
  'adminBusPill',
  'adminBusTag',
  'adminBusTitle',
  'adminBusMapBtnLabel',
  'adminPoovalurBusTag',
  'adminPoovalurBusTitle',
  'dashboardControlsSection',
  'ctrlFestivalMode',
  'ctrlDefaultTheme',
  'ctrlFestivalEffectStyle',
  'ctrlResetBtn',
  'adminThemeModeSelect',
  'adminNavLiquidPill',
  'adminLayoutModeSelect',
  'ctrlLayoutMode',
  'ctrlCardStyle',
  'ctrlDensityMode',
  'ctrlFontScale',
  'ctrlCornerStyle',
  'ctrlMotionMode',
  'ctrlHoverPopMode',
  'ctrlMotionIntensity',
  'ctrlSavePresetBtn',
  'ctrlRestorePresetBtn',
  'ctrlPresetNameInput',
  'ctrlImportLegacyPresetBtn',
  'stylePresetsManager',
  'stylePresetList',
  'presetPreviewBanner',
  'adminUnsavedBadge',
  'adminSectionSearch',
  'ctrlAccentColor',
  'ctrlAnimeEffect',
  'ctrlShowStyleButton',
  'toggleLoginPasswordBtn',
  'capsLockHint',
  'loginLockoutHint',
  'loginAuthCode',
  'captchaCanvas',
  'captchaAnswerInput',
  'captchaRefreshBtn',
  'mfaVerifyView',
  'mfaCodeInput',
  'googleAuthSection',
  'mfaEnableBtn',
  'mfaQrImg',
  'adminOpenStyleStudioBtn',
  'adminOpenAnimationStudioBtn',
  'adminOpenVideoStudioBtn',
  'ctrlVideoStyle',
  'ctrlEnableVideoStyle',
  'ctrlShowTicker',
  'ctrlShowNextBusCard',
  'ctrlTickerText',
  'videoStyleManagerSection',
  'videoStyleForm',
  'vsFileInput',
  'adminVideoStyleList',
  'voiceNotesSection',
  'voiceRecordBtn',
  'voiceFileInput',
  'adminVoiceNoteList'
]) {
  assert.ok(adminHtml.includes(`id="${reqId}"`), `admin.html missing ${reqId}`);
}

assert.ok(adminHtml.includes('value="diwali"'), 'admin.html missing Diwali festival option');
assert.ok(adminHtml.includes('value="holi"'), 'admin.html missing Holi festival option');
assert.ok(adminHtml.includes('value="effect-3"'), 'admin.html missing 3rd festival effect option');
assert.ok(adminHtml.includes('value="classic"'), 'admin.html missing Classic option');
assert.ok(indexHtml.includes('value="classic"'), 'index.html missing Classic theme option');
assert.ok(indexHtml.includes('id="fbNative"'), 'index.html missing fbNative');
assert.ok(indexHtml.includes('id="fbTopic"'), 'index.html missing fbTopic');
assert.ok(indexHtml.includes('id="openVideoStudioBtn"'), 'index.html missing openVideoStudioBtn');
assert.ok(adminHtml.includes('value="jjk-gojo"'), 'admin.html missing Gojo video style');
assert.ok(adminHtml.includes('value="jjk-fushiguro"'), 'admin.html missing Fushiguro video style');
assert.ok(adminHtml.includes('value="naruto-itachi"'), 'admin.html missing Itachi video style');
assert.ok(adminHtml.includes('value="sl-sungjinwoo"'), 'admin.html missing Sung Jin-Woo video style');
assert.ok(adminHtml.includes('value="vid-aurora"'), 'admin.html missing Aurora video style');

const adminJs = fs.readFileSync('js/admin.js', 'utf8');
assert.ok(adminJs.includes('IDLE_TIMEOUT_MS = 60 * 60 * 1000'), 'js/admin.js must enforce 1-hour auto-lock');

console.log('JavaScript syntax and page element references passed.');
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
