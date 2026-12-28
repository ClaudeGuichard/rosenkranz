// Offline-Speicher der Rosenkranz-App. Version wird beim Bauen gesetzt.
// Kern (Seite, Code, Schriften, Symbole) wird bei der Installation komplett gespeichert.
// Bilder liegen in einem eigenen Speicher und werden einzeln nachgeladen; ein
// Abbruch (z. B. App geschlossen) setzt beim nächsten Start dort fort.
var CORE_CACHE = 'rosenkranz-kern-6f4f1b08dc';
var IMG_CACHE = 'rosenkranz-bilder-1';
var CORE = [
"./",
"app.js",
"fonts/eb-garamond-latin-400-italic.woff2",
"fonts/eb-garamond-latin-400-normal.woff2",
"fonts/eb-garamond-latin-500-normal.woff2",
"fonts/eb-garamond-latin-ext-400-italic.woff2",
"fonts/eb-garamond-latin-ext-400-normal.woff2",
"fonts/eb-garamond-latin-ext-500-normal.woff2",
"fonts/source-sans-3-latin-400-normal.woff2",
"fonts/source-sans-3-latin-500-normal.woff2",
"fonts/source-sans-3-latin-ext-400-normal.woff2",
"fonts/source-sans-3-latin-ext-500-normal.woff2",
"icons/apple-touch-icon.png",
"icons/favicon-32.png",
"icons/icon-192.png",
"icons/icon-512.png",
"icons/icon.svg",
"index.html",
"manifest.webmanifest"
];
var IMGS = [
"img/freud-1-a.webp",
"img/freud-1-b.webp",
"img/freud-1-c.webp",
"img/freud-2-a.webp",
"img/freud-2-b.webp",
"img/freud-2-c.webp",
"img/freud-3-a.webp",
"img/freud-3-b.webp",
"img/freud-3-c.webp",
"img/freud-4-a.webp",
"img/freud-4-b2.webp",
"img/freud-4-c.webp",
"img/freud-5-a.webp",
"img/freud-5-b.webp",
"img/freud-5-c.webp",
"img/glor-1-a.webp",
"img/glor-1-b.webp",
"img/glor-1-c.webp",
"img/glor-2-a.webp",
"img/glor-2-b.webp",
"img/glor-2-c.webp",
"img/glor-3-a.webp",
"img/glor-3-b.webp",
"img/glor-3-c.webp",
"img/glor-4-a.webp",
"img/glor-4-b.webp",
"img/glor-4-c.webp",
"img/glor-5-a.webp",
"img/glor-5-b.webp",
"img/glor-5-c.webp",
"img/heilige/00.jpg",
"img/heilige/01.jpg",
"img/heilige/02.jpg",
"img/heilige/03.jpg",
"img/heilige/04.jpg",
"img/heilige/05.jpg",
"img/heilige/06.jpg",
"img/heilige/07.jpg",
"img/heilige/08.jpg",
"img/heilige/09.jpg",
"img/heilige/10.jpg",
"img/heilige/11.jpg",
"img/heilige/12.jpg",
"img/heilige/13.jpg",
"img/heilige/14.jpg",
"img/heilige/15.jpg",
"img/heilige/16.jpg",
"img/heilige/17.jpg",
"img/heilige/18.jpg",
"img/heilige/19.jpg",
"img/heilige/20.jpg",
"img/heilige/21.jpg",
"img/heilige/22.jpg",
"img/heilige/23.jpg",
"img/heilige/24.jpg",
"img/heilige/25.jpg",
"img/heilige/26.jpg",
"img/heilige/27.jpg",
"img/heilige/28.jpg",
"img/heilige/29.jpg",
"img/heilige/30.jpg",
"img/heilige/31.jpg",
"img/heilige/32.jpg",
"img/heilige/33.jpg",
"img/heilige/34.jpg",
"img/heilige/35.jpg",
"img/heilige/36.jpg",
"img/heilige/37.jpg",
"img/heilige/38.jpg",
"img/heilige/39.jpg",
"img/heilige/40.jpg",
"img/heilige/41.jpg",
"img/heilige/42.jpg",
"img/heilige/43.jpg",
"img/heilige/44.jpg",
"img/heilige/45.jpg",
"img/heilige/46.jpg",
"img/heilige/47.jpg",
"img/heilige/48.jpg",
"img/heilige/gross/00.jpg",
"img/heilige/gross/01.jpg",
"img/heilige/gross/02.jpg",
"img/heilige/gross/03.jpg",
"img/heilige/gross/04.jpg",
"img/heilige/gross/05.jpg",
"img/heilige/gross/06.jpg",
"img/heilige/gross/07.jpg",
"img/heilige/gross/08.jpg",
"img/heilige/gross/09.jpg",
"img/heilige/gross/10.jpg",
"img/heilige/gross/11.jpg",
"img/heilige/gross/12.jpg",
"img/heilige/gross/13.jpg",
"img/heilige/gross/14.jpg",
"img/heilige/gross/15.jpg",
"img/heilige/gross/16.jpg",
"img/heilige/gross/17.jpg",
"img/heilige/gross/18.jpg",
"img/heilige/gross/19.jpg",
"img/heilige/gross/20.jpg",
"img/heilige/gross/21.jpg",
"img/heilige/gross/22.jpg",
"img/heilige/gross/23.jpg",
"img/heilige/gross/24.jpg",
"img/heilige/gross/25.jpg",
"img/heilige/gross/26.jpg",
"img/heilige/gross/27.jpg",
"img/heilige/gross/28.jpg",
"img/heilige/gross/29.jpg",
"img/heilige/gross/30.jpg",
"img/heilige/gross/31.jpg",
"img/heilige/gross/32.jpg",
"img/heilige/gross/33.jpg",
"img/heilige/gross/34.jpg",
"img/heilige/gross/35.jpg",
"img/heilige/gross/36.jpg",
"img/heilige/gross/37.jpg",
"img/heilige/gross/38.jpg",
"img/heilige/gross/39.jpg",
"img/heilige/gross/40.jpg",
"img/heilige/gross/41.jpg",
"img/heilige/gross/42.jpg",
"img/heilige/gross/43.jpg",
"img/heilige/gross/44.jpg",
"img/heilige/gross/45.jpg",
"img/heilige/gross/46.jpg",
"img/heilige/gross/47.jpg",
"img/heilige/gross/48.jpg",
"img/licht-1-a.webp",
"img/licht-1-b.webp",
"img/licht-1-c.webp",
"img/licht-2-a.webp",
"img/licht-2-b.webp",
"img/licht-2-c.webp",
"img/licht-3-a.webp",
"img/licht-3-b.webp",
"img/licht-3-c.webp",
"img/licht-4-a.webp",
"img/licht-4-b.webp",
"img/licht-4-c.webp",
"img/licht-5-a.webp",
"img/licht-5-b.webp",
"img/licht-5-c.webp",
"img/schmerz-1-a.webp",
"img/schmerz-1-b.webp",
"img/schmerz-1-c.webp",
"img/schmerz-2-a.webp",
"img/schmerz-2-b.webp",
"img/schmerz-2-c.webp",
"img/schmerz-3-a.webp",
"img/schmerz-3-b.webp",
"img/schmerz-3-c.webp",
"img/schmerz-4-a.webp",
"img/schmerz-4-b.webp",
"img/schmerz-4-c.webp",
"img/schmerz-5-a.webp",
"img/schmerz-5-b.webp",
"img/schmerz-5-c.webp"
];
var HDS = [
"img/hd/freud-1-a.jpg",
"img/hd/freud-1-b.jpg",
"img/hd/freud-1-c.jpg",
"img/hd/freud-2-a.jpg",
"img/hd/freud-2-b.jpg",
"img/hd/freud-2-c.jpg",
"img/hd/freud-3-a.jpg",
"img/hd/freud-3-b.jpg",
"img/hd/freud-3-c.jpg",
"img/hd/freud-4-a.jpg",
"img/hd/freud-4-b2.jpg",
"img/hd/freud-4-c.jpg",
"img/hd/freud-5-b.jpg",
"img/hd/freud-5-c.jpg",
"img/hd/glor-1-a.webp",
"img/hd/glor-1-b.jpg",
"img/hd/glor-1-c.webp",
"img/hd/glor-2-b.webp",
"img/hd/glor-2-c.jpg",
"img/hd/glor-3-b.jpg",
"img/hd/glor-3-c.jpg",
"img/hd/glor-4-a.jpg",
"img/hd/glor-4-b.jpg",
"img/hd/glor-4-c.jpg",
"img/hd/glor-5-a.jpg",
"img/hd/glor-5-b.jpg",
"img/hd/glor-5-c.jpg",
"img/hd/licht-1-a.webp",
"img/hd/licht-1-b.jpg",
"img/hd/licht-2-a.jpg",
"img/hd/licht-2-c.jpg",
"img/hd/licht-3-a.jpg",
"img/hd/licht-3-b.webp",
"img/hd/licht-3-c.jpg",
"img/hd/licht-4-a.jpg",
"img/hd/licht-4-b.jpg",
"img/hd/licht-4-c.webp",
"img/hd/licht-5-a.jpg",
"img/hd/licht-5-b.jpg",
"img/hd/licht-5-c.jpg",
"img/hd/schmerz-1-a.jpg",
"img/hd/schmerz-1-b.jpg",
"img/hd/schmerz-1-c.jpg",
"img/hd/schmerz-2-a.jpg",
"img/hd/schmerz-2-b.jpg",
"img/hd/schmerz-2-c.jpg",
"img/hd/schmerz-3-a.jpg",
"img/hd/schmerz-3-b.jpg",
"img/hd/schmerz-3-c.jpg",
"img/hd/schmerz-4-a.jpg",
"img/hd/schmerz-4-b.webp",
"img/hd/schmerz-4-c.jpg",
"img/hd/schmerz-5-a.jpg",
"img/hd/schmerz-5-b.jpg",
"img/hd/schmerz-5-c.webp"
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CORE_CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return k.indexOf('rosenkranz-') === 0 && k !== CORE_CACHE && k !== IMG_CACHE;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return aufraeumen(); }).then(function () { return self.clients.claim(); }).then(function () { fill(); }));
});
// Ersetzte Bilder vom Gerät löschen, damit der Speicher nicht mit jeder Version wächst
function aufraeumen() {
  return caches.open(IMG_CACHE).then(function (cache) {
    var gut = {}; IMGS.concat(HDS).forEach(function (u) { gut[new URL(u, self.registration.scope).pathname] = 1; });
    return cache.keys().then(function (rs) {
      return Promise.all(rs.map(function (r) { return gut[new URL(r.url).pathname] ? null : cache.delete(r); }));
    });
  }).catch(function () {});
}

var filling = null;
function notify() {
  self.clients.matchAll().then(function (cs) { cs.forEach(function (c) { c.postMessage({ type: 'progress' }); }); });
}
function fill() {
  if (filling) return filling;
  filling = caches.open(IMG_CACHE).then(function (cache) {
    var todo = [];
    return Promise.all(IMGS.map(function (u) {
      return cache.match(u).then(function (hit) { if (!hit) todo.push(u); });
    })).then(function () {
      var i = 0;
      function worker() {
        if (i >= todo.length) return Promise.resolve();
        var u = todo[i++];
        var ctl = self.AbortController ? new AbortController() : null;
        var t = ctl ? setTimeout(function () { ctl.abort(); }, 30000) : null;
        return fetch(u, ctl ? { cache: 'no-cache', signal: ctl.signal } : { cache: 'no-cache' }).then(function (r) {
          clearTimeout(t);
          if (r.ok) return cache.put(u, r).then(notify);
        }).catch(function () { clearTimeout(t); }).then(worker);
      }
      return Promise.all([worker(), worker(), worker()]);
    });
  }).then(function () { filling = null; notify(); }, function () { filling = null; });
  return filling;
}

self.addEventListener('message', function (e) {
  if (e.data === 'fill') e.waitUntil(fill());
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (/\.ics$/.test(url.pathname)) return;
  if (e.request.mode === 'navigate') {
    // Ganze App aus einem Guss: neue Versionen gelten ab dem nächsten Start
    e.respondWith(caches.match('./').then(function (hit) { return hit || fetch(e.request); }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(e.request).then(function (r) {
      // Angeschaute Bilder sofort mitspeichern
      if (r.ok && url.pathname.indexOf('/img/') !== -1) {
        var copy = r.clone();
        caches.open(IMG_CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return r;
    });
  }));
});
