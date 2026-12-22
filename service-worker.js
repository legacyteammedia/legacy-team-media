const CACHE_NAME = "legacy-media-pwa-v1";
const BASE_PATH = new URL("./", self.registration.scope).pathname;
const APP_SHELL = [
  BASE_PATH,
  BASE_PATH + "index.html",
  BASE_PATH + "videos.html",
  BASE_PATH + "article.html",
  BASE_PATH + "about.html",
  BASE_PATH + "editorial-policy.html",
  BASE_PATH + "corrections.html",
  BASE_PATH + "privacy.html",
  BASE_PATH + "terms.html",
  BASE_PATH + "offline.html",
  BASE_PATH + "assets/legacy-media-app-icon.svg",
  BASE_PATH + "assets/legacy-media-group-logo.svg"
];
const PUBLIC_NAVIGATION = new Set([
  "index.html", "videos.html", "article.html", "about.html",
  "editorial-policy.html", "corrections.html", "privacy.html", "terms.html"
]);

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith("legacy-media-pwa-") && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE_PATH)) return;

  if (request.mode === "navigate") {
    const page = url.pathname.slice(BASE_PATH.length);
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && (PUBLIC_NAVIGATION.has(page) || page === "")) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch (_) {
        const cached = await caches.match(request);
        if (cached) return cached;
        const shell = await caches.match(BASE_PATH + "index.html");
        if (shell && (PUBLIC_NAVIGATION.has(page) || page === "")) return shell;
        return (await caches.match(BASE_PATH + "offline.html")) || Response.error();
      }
    })());
    return;
  }

  if (["image", "font"].includes(request.destination)) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch (_) {
        return cached || Response.error();
      }
    })());
  }
});

self.addEventListener("message", event => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});