const fs = require('node:fs/promises');
const path = require('node:path');

const site = process.env.SITE_URL || 'https://kkc-village-dashboard-loard.vercel.app';
const jsonDestination = path.join(__dirname, '..', 'data', 'published-content.json');
const jsDestination = path.join(__dirname, '..', 'data', 'village-data.js');

async function readJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

async function main() {
  const config = await readJson(`${site.replace(/\/$/, '')}/api/config`);
  if (!config.supabaseUrl || !config.publishableKey) throw new Error('Site configuration is incomplete.');
  const rows = await readJson(
    `${config.supabaseUrl}/rest/v1/site_content?id=eq.site&select=content,updated_at`,
    { headers: { apikey: config.publishableKey, Authorization: `Bearer ${config.publishableKey}` } }
  );
  const row = Array.isArray(rows) && rows[0];
  if (!row || !row.content || typeof row.content !== 'object' || !row.updated_at) {
    throw new Error('Published content is unavailable.');
  }
  await fs.writeFile(jsonDestination, JSON.stringify(row, null, 2) + '\n');
  await fs.writeFile(jsDestination, `window.VILLAGE_DATA = ${JSON.stringify(row.content, null, 2)};\n`);
  console.log('Published content snapshot and village-data.js updated.');
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
