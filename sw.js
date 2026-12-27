/* Public app shell Service Worker — PWABuilder compliant.
 * Network-first for HTML navigations, cache-first/SWR for static shell assets.
 * Strictly bypasses all Supabase Auth/REST/Storage/Realtime, /api/*, /admin*,
 * /_vercel/*, cross-origin requests, and non-GET requests.
 */
const CACHE_PREFIX = 'kkc-public-shell-';
const CACHE_NAME = `${CACHE_PREFIX}v3`;
const SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/css/style.css',
  '/js/pwa.js'
];

function shouldBypass(url, request) {
  if (request.method !== 'GET') return true;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;
  // Never intercept cross-origin traffic (Supabase Auth/Storage, Web3Forms, Open-Meteo, etc.)
  if (url.origin !== self.location.origin) return true;
  if (url.hostname.endsWith('.supabase.co')) return true;

  const p = url.pathname;
  if (p.startsWith('/api/')) return true;
  if (p.startsWith('/admin')) return true;
  if (p.startsWith('/_vercel/')) return true;
  if (p.startsWith('/.well-known/')) return true;
  if (p === '/sw.js') return true;

  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => Promise.allSettled(SHELL.map((path) => cache.add(path))))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .catch(() => {})
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (shouldBypass(url, request)) return;

  // Network-first for HTML navigations with cached offline fallback
  if (request.mode === 'navigate' || (request.headers?.get?.('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() =>
          caches.match(request, { cacheName: CACHE_NAME }).then((hit) => hit || caches.match('/index.html', { cacheName: CACHE_NAME }))
        )
    );
    return;
  }

  // Cache-first with background refresh for same-origin static assets
  event.respondWith(
    caches.match(request, { cacheName: CACHE_NAME }).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached || Response.error());
      return cached || networkFetch;
    })
  );
});
