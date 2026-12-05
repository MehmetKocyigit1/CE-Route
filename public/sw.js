// CE-Route service worker: yalnızca bağlantı yokken basit bir "çevrimdışısın" sayfası gösterir.
// Sayfalar kişisel veri içerdiği için önbelleğe alınmaz; her istek ağa gider.
const CACHE = "ce-route-v1";
const OFFLINE = "/cevrimdisi.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll([OFFLINE, "/icons/icon-192.png"])));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE)));
});
