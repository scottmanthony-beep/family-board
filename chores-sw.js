const C = "chore-quest-v1796478193497";
const FILES = ["chores.html", "chores-icon-180.png", "chores-icon-512.png", "chores.webmanifest"];
const BC = "family-board-page", BOARD = ["index.html", "board.webmanifest", "board-icon-180.png", "board-icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("chore-quest-") && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // The Family Board page: always from the site when it answers; the saved copy only when the internet is down (so a wall display still starts).
  const dir = new URL("./", location.href).pathname;
  if (u.pathname === dir || BOARD.some(f => u.pathname === dir + f)) {
    const key = u.pathname === dir ? dir + "index.html" : u.pathname;
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(BC).then(c => c.put(key, copy)); } return r; }).catch(() => caches.open(BC).then(c => c.match(key)).then(r => r || Response.error())));
    return;
  }
  if (!FILES.some(f => u.pathname.endsWith("/" + f))) return;   // otherwise Chore Quest files only
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
