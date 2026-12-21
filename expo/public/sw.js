/* Interclubs Xàtiva 2027 — offline cache.
   First visit with coverage downloads the whole app (shell, code, images,
   fonts); after that it opens and works with no connection at all.
   scripts/postbuild-web.mjs fills the precache list with every built file. */
const CACHE = "interclubs-2027-v3";
const PRECACHE = __PRECACHE__;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // A newer Stockfish downloaded from jsDelivr stays cached, so the updated
  // engine also works with no coverage.
  if (url.origin === "https://cdn.jsdelivr.net" && url.pathname.includes("/npm/stockfish@")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
    return;
  }
  // External pages (FACV, FIDE…) are not ours to cache; the browser handles them.
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    // Network first so updates arrive, cached shell when there is no coverage.
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put("/index.html", copy));
          return response;
        })
        .catch(() => caches.match("/index.html").then((hit) => hit || caches.match("/"))),
    );
    return;
  }

  // Hashed assets never change under the same name: cache first.
  event.respondWith(
    caches.match(request).then(
      (hit) =>
        hit ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});
