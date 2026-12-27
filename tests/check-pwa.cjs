'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
JSON.parse(fs.readFileSync('site.webmanifest', 'utf8'));
JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
JSON.parse(fs.readFileSync('package.json', 'utf8'));
assert.equal(manifest.start_url, '/');
assert.equal(manifest.display, 'standalone');
assert.ok(manifest.name && manifest.short_name && manifest.background_color && manifest.theme_color);
for (const size of [192, 512]) {
  const icon = manifest.icons.find(item => item.sizes === `${size}x${size}`);
  assert.ok(icon && icon.purpose === 'any maskable' && icon.type === 'image/png');
  const png = fs.readFileSync(`.${icon.src}`);
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), size);
  assert.equal(png.readUInt32BE(20), size);
}

const html = fs.readFileSync('index.html', 'utf8');
assert.ok(html.includes('href="/manifest.json"'));
assert.ok(html.includes('name="theme-color"'));
assert.ok(html.includes('src="js/pwa.js"'));
new vm.Script(fs.readFileSync('js/pwa.js', 'utf8'));

const listeners = {};
const self = {
  location: { origin: 'https://example.test' },
  skipWaiting() { return Promise.resolve(); },
  addEventListener(name, handler) { listeners[name] = handler; }
};
const caches = {
  async open() {
    return {
      async put() {},
      async addAll(paths) {
        for (const path of paths) {
          assert.ok(path === '/' || fs.statSync(`.${path}`).isFile(), `Missing shell file ${path}`);
        }
      }
    };
  }
};
const fetch = async () => ({ ok: true, type: 'basic', clone() { return this; } });
vm.runInNewContext(fs.readFileSync('sw.js', 'utf8'), { self, URL, caches, fetch });
function isIntercepted(url, method = 'GET') {
  let intercepted = false;
  listeners.fetch({
    request: { url, method },
    respondWith(promise) {
      intercepted = true;
      promise.catch(error => { console.error(error); process.exitCode = 1; });
    }
  });
  return intercepted;
}
assert.equal(isIntercepted('https://example.test/', 'POST'), false);
assert.equal(isIntercepted('https://project.supabase.co/auth/v1/token'), false);
assert.equal(isIntercepted('https://project.supabase.co/storage/v1/object/file'), false);
assert.equal(isIntercepted('https://example.test/api/config'), false);
assert.equal(isIntercepted('https://example.test/admin.html'), false);
assert.equal(isIntercepted('https://example.test/.well-known/assetlinks.json'), false);
assert.equal(isIntercepted('https://example.test/css/style.css'), true);
let installation;
listeners.install({ waitUntil(promise) { installation = promise; } });
installation.then(() => {
  console.log('PWA manifest, icons, shell files, and worker request routing checks passed.');
}).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
