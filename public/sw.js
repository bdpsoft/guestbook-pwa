const CACHE_NAME = "guestbook-v21"; // svaki update = novi cache name
const BASE = "./"; // relativno ka sw.js
const FILES_TO_CACHE = [
  BASE,
  BASE + "index.html",
  BASE + "manifest.json",
  BASE + "style.css",
  BASE + "main.js",
  BASE + "icon-192.png",
  BASE + "icon-512.png",
  BASE + "icon-maskable.png"
];

// INSTALL
self.addEventListener("install", event => {
  console.log("[SW] Installing...");
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.allSettled(FILES_TO_CACHE.map(f => cache.add(f))))
      .then(() => self.skipWaiting())
  );
});

// ACTIVATE
self.addEventListener("activate", event => {
  console.log("[SW] Activating...");
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      )
    )
  );
  self.clients.claim();
});

// FETCH
self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request)
      .then(cached => cached || fetch(event.request))
      .catch(() => caches.match(BASE)) // fallback na index.html
  );
});
