/// <reference types="@sveltejs/kit" />
/// <reference lib="webworker" />

import { assets, immutable, prerendered } from "$app/manifest";
import { version } from "$app/env";

declare let self: ServiceWorkerGlobalScope;

if (typeof globalThis === "undefined") {
  (self as unknown as { globalThis: typeof self }).globalThis = self;
}

const CACHE_PREFIX = "adhan-cache-";
const CACHE_NAME = `${CACHE_PREFIX}${version}`;

function resolveManifestPath(entry: string | { path: string }): string {
  const raw = typeof entry === "string" ? entry : entry.path;
  const cleaned = raw.replace(/^\/+/, "");
  return new URL(cleaned, self.location.href).pathname;
}

const ROOT_PATH = new URL("./", self.location.href).pathname;
const PRERENDERED_PATHS = prerendered.map(resolveManifestPath);
const PRECACHE_ASSETS = Array.from(
  new Set([
    ROOT_PATH,
    ...immutable.map(resolveManifestPath),
    ...assets.map(resolveManifestPath),
    ...PRERENDERED_PATHS,
  ]),
);
const PRECACHE_SET = new Set(PRECACHE_ASSETS);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Serve versioned app shell & static assets (including photos) cache-first.
  if (PRECACHE_SET.has(url.pathname) && request.mode !== "navigate") {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;

        const response = await fetch(request);
        if (response.ok) {
          await cache.put(request, response.clone());
        }
        return response;
      }),
    );
    return;
  }

  // For navigations, prefer network when online so version updates are picked up,
  // and fall back to the cached root/page when offline.
  if (request.mode === "navigate") {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        try {
          const response = await fetch(request);
          if (response.ok) {
            await cache.put(request, response.clone());
          }
          return response;
        } catch {
          const cachedPage = await cache.match(request);
          if (cachedPage) return cachedPage;

          for (const fallback of PRERENDERED_PATHS) {
            const match = await cache.match(fallback);
            if (match) return match;
          }

          return (await cache.match(ROOT_PATH)) ?? Response.error();
        }
      }),
    );
    return;
  }

  // Runtime cache fallback for any other same-origin GET requests.
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      try {
        const response = await fetch(request);
        if (response.status === 200 && response.type === "basic") {
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        return (await cache.match(request)) ?? Response.error();
      }
    }),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    void self.skipWaiting();
  }
});
