/* Service Worker: macht die App offline nutzbar.
 * Jede Version lädt ALLE Dateien vorab (frisch vom Server) und liefert danach nur aus ihrem eigenen Cache.
 * So können sich alte und neue Dateien nie mischen (wichtig bei schwachem Hallen-WLAN).
 * Bei Änderungen an einer Datei: VERSION erhöhen – dann installiert sich die neue Version im Hintergrund
 * und gilt ab dem nächsten Öffnen der App. */
const VERSION = 'g1-trainer-v15';
const ASSETS = [
  './js/version.js', './changelog.json',
  './', './index.html', './styles.css', './manifest.webmanifest',
  './js/app.js', './js/store.js', './js/generator.js', './js/animator.js', './js/keepawake.js', './js/dfb-info.js',
  './data/exercises-halle.js', './data/exercises-draussen.js', './data/exercises-funino.js', './data/exercises-extra.js', './data/exercises-verteilen.js',
  './icons/icon.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
];
self.addEventListener('install', (e) => {
  // Schlägt eine Datei fehl, bricht die Installation ab und die bisherige Version bleibt aktiv.
  // Danach wartet die neue Version, bis du sie in der App aktivierst („Jetzt aktivieren“).
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' }))))
    .then(() => caches.keys())
    .then((keys) => {
      // Übergang: Versionen bis v14 hatten noch keinen Update-Knopf – dort sofort übernehmen
      const old = keys.filter((k) => k !== VERSION).map((k) => +(k.match(/v(\d+)$/) || [0, 0])[1]);
      if (old.length && Math.max(...old) <= 14) return self.skipWaiting();
    }));
});
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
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
