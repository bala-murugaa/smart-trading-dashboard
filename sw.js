var CACHE = "top10-v7";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// Network first (always fresh), fall back to cache when offline.
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.indexOf("/api/") >= 0) return; // never cache the local server's live status
  // data.json is requested as data.json?<timestamp>; store it under one key so the cache
  // does not grow by one copy on every visit.
  var key = url.origin + url.pathname;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(key, copy); });
    }
    return r;
  }).catch(function () { return caches.match(key); }));
});
