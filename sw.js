// Caches the app's own files so it opens offline. It never stores or sends your log.
const CACHE = "gymlog-v5";
const FILES = ["./", "index.html", "exercises.js", "terms.js", "app.js", "workout.js", "progress.js", "body.js", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png",
  "fonts/oxanium-latin-600-normal.woff2", "fonts/oxanium-latin-700-normal.woff2", "fonts/oxanium-latin-800-normal.woff2",
  "fonts/inter-latin-400-normal.woff2", "fonts/inter-latin-500-normal.woff2", "fonts/inter-latin-600-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // network first so updates show up; fall back to cache when offline
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
