/* Service Worker: macht die App offline nutzbar.
 * Jede Version lädt ALLE Dateien vorab (frisch vom Server) und liefert danach nur aus ihrem eigenen Cache.
 * So können sich alte und neue Dateien nie mischen (wichtig bei schwachem Hallen-WLAN).
 * Eine neue Version installiert sich im Hintergrund und gilt erst nach „Aktivieren“ in der App.
 * Diese Datei ist eine Vorlage: scripts/build-sw.mjs setzt VERSION und die Dateiliste ein. */
const VERSION = '__VERSION__';
const ASSETS = __ASSETS__;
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
