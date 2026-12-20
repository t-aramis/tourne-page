/* Tournepage hors ligne : le réseau d'abord (pour recevoir tes mises à jour), la copie locale sinon. */
const CACHE = 'tournepage-35';
const FICHIERS = ['./', 'index.html', 'style.css', 'donnees.js', 'themes.js', 'sources.js', 'couvertures.js', 'sagas.js', 'genres.js', 'bd.js', 'coeur.js', 'etageres.js', 'app.js', 'zxing.min.js', 'manifest.webmanifest', 'polices/caprasimo.woff2', 'polices/onest.woff2', 'polices/onest-ext.woff2', 'polices/didot.woff2', 'polices/cinzel.woff2', 'polices/anton.woff2', 'icones/icone.svg', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tournepage-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try { const r = await Promise.race([fetch(e.request, { cache: 'no-cache' }), new Promise((_, ko) => setTimeout(() => ko(new Error('lent')), 4000))]); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch { return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? c.match('index.html') : Response.error()); }
  })());
});
