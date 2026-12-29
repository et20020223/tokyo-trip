// Only static files from this project belong here. Never cache auth or API calls.
const namePrefix = "tokyo-trip-shell-";
const version = namePrefix + "28";
const shell = [
  "index.html",
  "privacy.html",
  "title.ttf",
  "fuji.svg",
  "apple-touch-icon.png",
  "manifest.webmanifest",
  "assets/icons/tokyo-192.png",
  "assets/icons/tokyo-512.png",
  "places.jpg",
  "trains.jpg",
  "tokyo.jpg",
  "ramen.svg",
  "style.css",
  "rail.css",
  "ramen.css",
  "timetable.css",
  "wishlist.css",
  "app.js",
  "art.js",
  "trip.js",
  "ramen-shops.js",
  "ramen-photos.js",
  "ramen.js",
  "departures.js",
  "timetable.js",
  "rolling-stock.js",
  "rail-live.js",
  "vendor/supabase.js",
  "supabase-config.js",
  "wish-store.js",
  "map-import.js",
  "vendor/leaflet/leaflet.js",
  "vendor/leaflet/leaflet.css",
  "trip-map.js",
  "trip-map.css",
  "wishlist.js",
  "pocket-places.js",
  "pocket-info.js",
  "pocket-hours.js",
  "pocket.js",
  "pocket.css",
];
const files = new Set(
  shell.map((f) => new URL(f, self.registration.scope).pathname),
);
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(
        shell.map(
          (f) =>
            new Request(new URL(f, self.registration.scope), {
              cache: "reload",
            }),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(namePrefix) && key !== version)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const { request } = event,
    url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== location.origin ||
    url.searchParams.has("code") ||
    url.searchParams.has("error")
  )
    return;
  if (url.pathname === new URL(self.registration.scope).pathname)
    url.pathname += "index.html";
  if (!files.has(url.pathname)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      const key = url.origin + url.pathname;
      try {
        const res = await fetch(request);
        if (res.ok && !res.redirected)
          await cache.put(key, res.clone()).catch(() => {});
        return res;
      } catch {
        return (await cache.match(key)) || Response.error();
      }
    })(),
  );
});
