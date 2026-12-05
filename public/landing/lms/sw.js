// Student portal service worker: lets the portal be installed as an app and opens a saved copy of the
// page when the phone is offline. It never stores sign-in details, answers or anything from Supabase:
// only the portal page itself and its own script and icons.
const CACHE = 'portal-v1';
const BASE = new URL(self.registration.scope).pathname; // "/" on lms.…, "/landing/lms/" on the preview
const SHELL = [BASE, '/landing/lms/workbook.js', '/landing/icons/lms-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  // Pages: always try the network first so students see the latest version; fall back to the saved copy.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok && url.pathname === BASE) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(BASE, copy)); }
      return res;
    }).catch(() => caches.match(BASE)));
    return;
  }
  // The portal's own files: network first, saved copy when offline.
  if (SHELL.includes(url.pathname)) {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(url.pathname, copy)); }
      return res;
    }).catch(() => caches.match(url.pathname)));
  }
});
