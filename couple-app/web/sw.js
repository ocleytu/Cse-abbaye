// Service worker : app hors ligne (coquille) + notifications push
const VERSION = "mavie-v3";
const SHELL = ["/", "/index.html", "/app.css", "/manifest.webmanifest", "/js/app.js", "/js/core.js", "/js/config.js", "/js/scene.js", "/js/push.js",
  "/js/views/home.js", "/js/views/missions.js", "/js/views/map.js", "/js/views/budget.js", "/js/views/agenda.js", "/js/views/profile.js",
  "/icons/icon-192.png", "/icons/apple-touch-icon.png"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Réseau d'abord pour nos fichiers (toujours la dernière version), cache en secours ; le reste passe directement.
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("/index.html")))
  );
});

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch { d = { title: "Ma Vie", body: e.data?.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Ma Vie", {
    body: d.body || "", icon: "/icons/icon-192.png", badge: "/icons/icon-192.png", tag: d.tag, data: { url: d.url || "/" },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = e.notification.data?.url || "/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    for (const c of cs) if ("focus" in c) { c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
