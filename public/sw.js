/* Unstack Learning service worker: offline fallback, static asset cache, and
 * web-push display + tap-to-open.
 *
 * Served from /sw.js (scope "/"), no build step. Deliberately narrow:
 * - navigations: network-first, falling back to the cached /offline page
 * - immutable build assets and same-origin images/fonts: cache-first
 * - everything else (RSC payloads, Clerk, backend API, cross-origin): untouched
 * No HTML or API responses are cached, so deploys and auth state can never go
 * stale. Bump CACHE_VERSION when the precache list or caching rules change. */

const CACHE_VERSION = "v1";
const STATIC_CACHE = `unstack-static-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline";

const PRECACHE_URLS = [
  OFFLINE_URL,
  "/android-chrome-192x192.png",
  "/icon-maskable-512x512.png",
  "/badge-96x96.png",
  "/favicon-32x32.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      // Bypass the HTTP cache so an updated worker never precaches stale copies.
      await cache.addAll(
        PRECACHE_URLS.map((url) => new Request(url, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("unstack-static-") && key !== STATIC_CACHE,
          )
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

const STATIC_ASSET_PATTERN =
  /\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?)$/i;

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch {
          const cache = await caches.open(STATIC_CACHE);
          const offline = await cache.match(OFFLINE_URL);
          if (offline) return offline;
          return new Response("You are offline.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }
      })(),
    );
    return;
  }

  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    request.destination === "image" ||
    request.destination === "font" ||
    STATIC_ASSET_PATTERN.test(url.pathname);
  if (!isStaticAsset) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
      }
      return response;
    })(),
  );
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  const title = typeof data.title === "string" ? data.title : "Unstack Learning";
  // Optional display/behavior overrides come from the backend payload.
  // Anything absent falls back to the platform defaults below.
  const vibrate = Array.isArray(data.vibrate)
    ? data.vibrate.filter((n) => typeof n === "number" && Number.isFinite(n))
    : [];
  const options = {
    body: typeof data.body === "string" ? data.body : "",
    icon:
      typeof data.icon === "string" ? data.icon : "/android-chrome-192x192.png",
    badge: "/badge-96x96.png",
    data: {
      url: typeof data.url === "string" ? data.url : "/notifications",
    },
    ...(vibrate.length > 0 ? { vibrate } : {}),
    ...(typeof data.tag === "string" ? { tag: data.tag } : {}),
    ...(typeof data.renotify === "boolean" ? { renotify: data.renotify } : {}),
    ...(typeof data.requireInteraction === "boolean"
      ? { requireInteraction: data.requireInteraction }
      : {}),
    ...(data.silent === true ? { silent: true } : {}),
    ...(typeof data.image === "string" ? { image: data.image } : {}),
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url =
    event.notification.data && typeof event.notification.data.url === "string"
      ? event.notification.data.url
      : "/notifications";
  event.waitUntil(
    (async () => {
      const windows = await clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of windows) {
        if ("focus" in client) {
          try {
            await client.focus();
          } catch {
            // Focus can fail on some platforms; opening still works below.
          }
          if ("navigate" in client && typeof client.navigate === "function") {
            try {
              await client.navigate(url);
              return;
            } catch {
              // Fall through to openWindow.
            }
          } else {
            return;
          }
        }
      }
      await clients.openWindow(url);
    })(),
  );
});
