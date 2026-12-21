const cacheName = "dkfit-16.0.0";
const core = [
  "./",
  "./index.html",
  "./qr16.js",
  "./pair16.js",
  "./fit13.css",
  "./fit13.js",
  "./studio14.js",
  "./audio14.js",
  "./ko14.mp3",
  "./sync14.js",
  "./coach13.js",
  "./storage13.js",
  "./routines13.js",
];
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(cacheName).then((c) => c.addAll(core))),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("dkfit-") && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (
    url.origin !== location.origin ||
    e.request.method !== "GET" ||
    !(
      core.some((p) => new URL(p, location.href).pathname === url.pathname) ||
      /\.(gif|webp)$/.test(url.pathname)
    )
  )
    return;
  e.respondWith(
    caches.open(cacheName).then(async (c) => {
      try {
        let r = await fetch(e.request);
        if (r.ok) await c.put(e.request, r.clone());
        return r;
      } catch {
        return (
          (await c.match(e.request, { ignoreSearch: true })) || Response.error()
        );
      }
    }),
  );
});
