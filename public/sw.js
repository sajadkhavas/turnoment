const OFFLINE_CACHE = "tournomatch-offline-v1";
const OFFLINE_PAGE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(OFFLINE_CACHE)
    .then((cache) => cache.add(OFFLINE_PAGE))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || request.mode !== "navigate" ||
      url.origin !== self.location.origin ||
      !["/", "/tournaments"].includes(url.pathname)) return;

  // Keep live competition and account data network-only.
  event.respondWith(fetch(request).catch(async () =>
    (await caches.match(OFFLINE_PAGE, { cacheName: OFFLINE_CACHE })) || Response.error()
  ));
});

self.addEventListener("push", (event) => {
  let payload;
  try { payload = event.data.json(); } catch { return; }
  event.waitUntil(self.registration.showNotification(payload.title || "تورنو مچ", {
    body: payload.body || "", tag: payload.tag,
    icon: "/brand/tournomatch-app-v4-192.png", data: { url: payload.url },
  }));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  let target = new URL("/dashboard/notifications", self.location.origin);
  try {
    const requested = new URL(event.notification.data.url, self.location.origin);
    if (requested.origin === self.location.origin) target = requested;
  } catch {}
  event.waitUntil(self.clients.openWindow(target.href));
});
