// Keeps a copy of the game on the device so it opens without internet.
// The build fills in the values below. A new build gets a new name, which clears the old copy.
const NAME = "lantern-clash-__VERSION__";
const FILES = __FILES__;
// The photo reader is kept separately so game updates do not download it again.
const VISION = "lc-vision-__VISION__";
self.addEventListener("install", (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "no-cache" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => (n.startsWith("lantern-clash-") && n != NAME) || (n.startsWith("lc-vision-") && n != VISION)).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
// Newest version when online, saved copy when not.
self.addEventListener("fetch", (e) => {
  if (e.request.method != "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  if (e.request.url.startsWith(self.registration.scope + "vision/")) return e.respondWith(caches.open(VISION).then(async (c) => {
    const saved = await c.match(e.request.url); if (saved) return saved;
    const r = await fetch(e.request.url); if (r.status == 200) e.waitUntil(c.put(e.request.url, r.clone()));
    return r;
  }));
  e.respondWith(fetch(e.request.url, { cache: "no-cache" }).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(NAME).then((c) => c.put(e.request.url, copy))); }
    return r;
  }).catch(async () => (await caches.match(e.request.url, { ignoreSearch: true })) || (e.request.mode == "navigate" ? caches.match("./") : Response.error())));
});
