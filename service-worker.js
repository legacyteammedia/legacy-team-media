const CACHE_NAME = "legacy-media-pwa-v6"; // refreshed circular Legacy Media app identity
const BASE_PATH = new URL("./", self.registration.scope).pathname;
const APP_SHELL = [
  BASE_PATH,
  BASE_PATH + "index.html",
  BASE_PATH + "offline.html",
  BASE_PATH + "stories.json",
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

  // Cache the small same-origin feed and scripts after their first download.
  // The cache version is bumped whenever this optimization changes.
  const isLocalStatic = url.pathname.endsWith("/stories.json") ||
    url.pathname.endsWith(".js") || url.pathname.endsWith(".css");
  if (isLocalStatic) {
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

self.addEventListener("push", event => {
  event.waitUntil((async () => {
    let payload = {};
    try {
      payload = event.data ? event.data.json() : {};
    } catch (_) {
      payload = { body: event.data ? event.data.text() : "" };
    }
    const title = String(payload.title || "Legacy Media");
    const options = {
      body: String(payload.body || "There is a new update from Legacy Media."),
      icon: BASE_PATH + "assets/legacy-media-app-icon.svg",
      badge: BASE_PATH + "assets/legacy-media-app-icon.svg",
      tag: String(payload.tag || "legacy-media-news"),
      renotify: Boolean(payload.renotify),
      data: { url: payload.url || BASE_PATH }
    };
    await self.registration.showNotification(title, options);
  })());
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil((async () => {
    let target;
    try {
      target = new URL(event.notification.data?.url || BASE_PATH, self.location.origin);
    } catch (_) {
      target = new URL(BASE_PATH, self.location.origin);
    }
    if (target.origin !== self.location.origin || !target.pathname.startsWith(BASE_PATH)) {
      target = new URL(BASE_PATH, self.location.origin);
    }
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(self.location.origin + BASE_PATH) && "focus" in client) {
        await client.navigate(target.href);
        return client.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target.href);
  })());
});
