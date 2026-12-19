/**
 * LingoJam PWA service worker (Part B item 3).
 *
 * Update strategy — no stale-HTML trap:
 * - HTML navigations are NETWORK-FIRST: online visitors always get fresh
 *   HTML (and therefore fresh hashed chunk references); the cached copy is
 *   only an offline fallback. Pages are cached by pathname so share-link
 *   query strings (?text=&style=) never pollute the cache.
 * - Hashed build assets, fonts and images are CACHE-FIRST (immutable by
 *   hash / stable paths) and filled from the network on first use.
 * - The SW script itself is registered with updateViaCache:"none" and
 *   served no-cache, so strategy updates are picked up promptly; a new
 *   worker skipWaiting()s, deletes old-version caches, and claims clients.
 * - Core pages are precached at install; every visited tool page is then
 *   available offline via the runtime page cache.
 */

// v2: purge v1 caches, which could hold a poisoned static entry (an HTML
// fallback cached under a JS/CSS URL) that made chunk recovery loop.
const VERSION = "v3"; // v3: purge caches so new logo favicon/icons load
const STATIC_CACHE = `lingojam-static-${VERSION}`;
const PAGE_CACHE = `lingojam-pages-${VERSION}`;
const KNOWN_CACHES = [STATIC_CACHE, PAGE_CACHE];

const PRECACHE_URLS = [
  "/",
  "/fancy-text-generator",
  "/tools",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/favicon.ico",
];

const STATIC_PATH_PREFIXES = [
  "/_next/static/",
  "/fonts/",
  "/icons/",
  "/images/",
  "/og/",
];
const STATIC_EXTENSIONS =
  /\.(?:css|js|mjs|woff2?|ttf|otf|png|jpe?g|gif|webp|avif|svg|ico)$/i;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const pageCache = await caches.open(PAGE_CACHE);
      const staticCache = await caches.open(STATIC_CACHE);
      // Individual adds: one missing URL must not fail the whole install.
      await Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          (url.endsWith(".png") || url.endsWith(".ico")
            ? staticCache
            : pageCache
          ).add(url),
        ),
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
          .filter((key) => !KNOWN_CACHES.includes(key))
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

function isStaticAsset(url, request) {
  return (
    STATIC_PATH_PREFIXES.some((prefix) => url.pathname.startsWith(prefix)) ||
    STATIC_EXTENSIONS.test(url.pathname) ||
    ["style", "script", "font", "image"].includes(request.destination)
  );
}

async function networkFirstPage(request, url) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    // Chunk-recovery navigations carry __lingojam_refresh: bypass the HTTP
    // cache entirely so stale HTML (with dead chunk references) cannot be
    // served again.
    const response = url.searchParams.has("__lingojam_refresh")
      ? await fetch(url.pathname + url.search, {
          cache: "no-store",
          credentials: "same-origin",
          headers: { accept: "text/html" },
        })
      : await fetch(request);
    if (response.ok) {
      // Cache by pathname only: ?text=/&style= variants share one entry.
      cache.put(url.pathname, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached =
      (await cache.match(url.pathname)) ||
      (await cache.match("/fancy-text-generator")) ||
      (await cache.match("/"));
    if (cached) {
      return cached;
    }
    throw new Error("Offline and page not cached");
  }
}

function isHtmlResponse(response) {
  return (response.headers.get("content-type") || "").includes("text/html");
}

async function cacheFirstStatic(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request, { ignoreSearch: false });
  if (cached) {
    // Poison guard: an HTML document cached under a script/style/font/image
    // URL (e.g. an SPA fallback for a deleted chunk) breaks every load.
    // Drop it and fall through to the network instead of serving it forever.
    if (!isHtmlResponse(cached)) {
      return cached;
    }
    await cache.delete(request).catch(() => {});
  }
  const response = await fetch(request);
  // Never cache an HTML fallback as a static asset.
  if (response.ok && !isHtmlResponse(response)) {
    cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    return;
  }
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }
  // Never intercept the service worker script itself.
  if (url.pathname === "/sw.js") {
    return;
  }

  const isNavigation =
    request.mode === "navigate" ||
    (request.headers.get("accept") || "").includes("text/html");
  if (isNavigation) {
    event.respondWith(networkFirstPage(request, url));
    return;
  }

  if (isStaticAsset(url, request)) {
    event.respondWith(cacheFirstStatic(request));
    return;
  }

  // Everything else (RSC payloads, API, analytics beacons): network only,
  // never cached, so soft navigations can never serve stale data.
});
