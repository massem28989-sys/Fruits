/* Service worker for "AseerTime Fruits — Ordering & Accounts"
   Purpose: instant opens and an app-like feel. It does NOT cache data —
   all data lives on Google Apps Script and always needs a live connection. */

const CACHE_NAME = 'aseertime-fruits-shell-v1';
const SHELL_FILES = [
  './aseertime-fruits.html',
  './at-manifest.json',
  './at-icon-192.png',
  './at-icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Only handle the app's own files (same origin, GET). Everything else —
  // Google Script data, CDN libraries, images, etc. — goes straight to the network.
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./aseertime-fruits.html')))
  );
});
