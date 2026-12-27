/* Public app shell only. Bump the version when changing the shell. */
const CACHE_PREFIX = 'kkc-public-shell-';
const CACHE_NAME = `${CACHE_PREFIX}v2`;
const SHELL = [
  '/', '/index.html', '/manifest.json', '/icon-192.png', '/icon-512.png',
  '/css/style.css', '/data/village-data.js', '/images/logo.png', '/images/road-board.jpg',
  '/js/i18n.js', '/js/auto-translate.js', '/js/content-api.js', '/js/app.js',
  '/js/style-studio.js', '/js/video-style.js', '/js/glass-select.js',
  '/js/interactive-glow.js', '/js/copy-protect.js', '/js/media-lightbox.js',
  '/js/festival-effects.js', '/js/pwa.js'
];
const SHELL_PATHS = new Set(SHELL);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    await self.skipWaiting();
    try {
      const cache = await caches.open(CACHE_NAME);
      // Keep installation short. The remaining shell is warmed after activation.
      await cache.add('/');
    } catch {
      // The worker can still serve network requests if storage is unavailable.
    }
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type !== 'CACHE_PUBLIC_SHELL') return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(SHELL.map(async path => {
      if (!(await cache.match(path))) await cache.add(path);
    }));
  })().catch(() => {}));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key))
  )).catch(() => {}).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Cross-origin traffic, including Supabase Auth and Storage, passes through untouched.
  // Only explicitly listed static shell files are eligible for caching.
  if (url.origin !== self.location.origin || url.search || !SHELL_PATHS.has(url.pathname)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') {
        try {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        } catch {
          // A full or unavailable cache must not prevent the network response.
        }
      }
      return response;
    } catch {
      const cached = await caches.match(request, { cacheName: CACHE_NAME });
      return cached || Response.error();
    }
  })());
});
