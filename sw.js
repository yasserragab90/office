/* عامل الخدمة: بيخزّن ملفات الخط بس. الصفحة نفسها تفضل من الشبكة. */
var CACHE = 'cr-fonts-v1';
var FONTS = [
  'fonts/plexar-ar-400.woff2',
  'fonts/plexar-ar-500.woff2',
  'fonts/plexar-ar-600.woff2',
  'fonts/plexar-lat-400.woff2',
  'fonts/plexar-lat-500.woff2',
  'fonts/plexar-lat-600.woff2'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(FONTS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  var isFont = req.destination === 'font' || /\/fonts\/[^/]+\.woff2$/.test(url.pathname);
  if (!isFont) return;
  e.respondWith(
    caches.open(CACHE).then(function (c) {
      return c.match(req, { ignoreVary: true }).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok) c.put(req, res.clone());
          return res;
        });
      });
    })
  );
});
