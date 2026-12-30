/* Service Worker: macht die App offline nutzbar.
 * Jede Version lädt ALLE Dateien vorab (frisch vom Server) und liefert danach nur aus ihrem eigenen Cache.
 * So können sich alte und neue Dateien nie mischen (wichtig bei schwachem Hallen-WLAN).
 * Eine neue Version installiert sich im Hintergrund und gilt erst nach „Aktivieren“ in der App.
 * Diese Datei ist eine Vorlage: scripts/build-sw.mjs setzt VERSION und die Dateiliste ein. */
const VERSION = 'g1-trainer-v28';
const ASSETS = [
 "./",
 "./assets/PitchView-Cdbbe0F2.js",
 "./assets/archivo-latin-700-normal-D9cHMWGj.woff2",
 "./assets/archivo-latin-700-normal-lT5TFe7H.woff",
 "./assets/archivo-latin-800-normal-DZa_k145.woff",
 "./assets/archivo-latin-800-normal-cB6v3kRN.woff2",
 "./assets/index-1UowuPWi.css",
 "./assets/index-9ivl2XXw.js",
 "./assets/inter-latin-400-normal-C38fXH4l.woff2",
 "./assets/inter-latin-400-normal-CyCys3Eg.woff",
 "./assets/inter-latin-500-normal-BL9OpVg8.woff",
 "./assets/inter-latin-500-normal-Cerq10X2.woff2",
 "./assets/inter-latin-600-normal-CiBQ2DWP.woff",
 "./assets/inter-latin-600-normal-LgqL8muc.woff2",
 "./assets/pitch3d-yvCIp17F.js",
 "./assets/plays-Cw39ZuMt.js",
 "./assets/scene-Dul2fgm6.js",
 "./assets/three.module-YLxqwLq7.js",
 "./assets/wappen-CXhUNkNn.png",
 "./changelog.json",
 "./icons/favicon.png",
 "./icons/icon-180.png",
 "./icons/icon-192.png",
 "./icons/icon-512.png",
 "./icons/icon-maskable-512.png",
 "./index.html",
 "./manifest.webmanifest"
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' }))))
    .then(() => caches.keys())
    .then((keys) => {
      // Übergang: Versionen bis v14 hatten noch keinen Update-Knopf – dort sofort übernehmen
      const old = keys.filter((k) => k !== VERSION && /^g1-trainer-v\d+$/.test(k)).map((k) => +(k.match(/v(\d+)$/) || [0, 0])[1]);
      if (old.length && Math.max(...old) <= 14) return self.skipWaiting();
    }));
});
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => /^g1-trainer-v/.test(k) && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Ausdrücklich frische Anfragen (z. B. „Was ist neu“ beim Update) gehen ans Netz
  if (req.cache === 'no-store' || req.cache === 'reload') { e.respondWith(fetch(req).catch(() => caches.match(req, { ignoreSearch: true }))); return; }
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await cache.match('./index.html') : null);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      return Response.error();
    }
  })());
});
