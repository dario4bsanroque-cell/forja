// Forja Gym: permite abrir la app sin cobertura (en el gimnasio). Siempre intenta la versión nueva primero.
// La versión la pone sola el paso de compilación (resumen del contenido de index.html).
const CACHE = 'forja-__VERSION__';
const FUENTES = ['barlow-latin-400-normal', 'barlow-latin-500-normal', 'barlow-latin-600-normal', 'barlow-latin-700-normal',
  'barlow-condensed-latin-600-normal', 'barlow-condensed-latin-700-normal', 'barlow-condensed-latin-800-normal',
  'barlow-condensed-latin-600-italic', 'barlow-condensed-latin-700-italic', 'barlow-condensed-latin-800-italic', 'barlow-condensed-latin-900-italic']
  .map(f => './fonts/' + f + '.woff2');
const BASE = ['./', './index.html', './config.js', './manifest.json', './icon-192.png', './apple-touch-icon.png',
  './supabase.js?v=2.45.4', './591.supabase.js'].concat(FUENTES);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(BASE.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'forja-fijos').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.hostname.endsWith('supabase.co')) return;   // los datos van siempre a la nube
  const propio = url.origin === location.origin, cdn = url.hostname === 'cdn.jsdelivr.net';
  if (!propio && !cdn) return;
  // fuentes y fotos de ejercicios no cambian: primero la caché (más rápido y sin gastar datos)
  if (propio && /\/(fonts|ej)\//.test(url.pathname)) {
    e.respondWith(caches.open('forja-fijos').then(c => c.match(req).then(r => r || fetch(req).then(n => { if (n && n.ok) c.put(req, n.clone()); return n; }))));
    return;
  }
  e.respondWith(fetch(req).then(r => {
    if (r && (r.ok || r.type === 'opaque')) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
    return r;
  }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
// Avisos push (fin del descanso, revisión mensual)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = { titulo: 'Forja', cuerpo: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Forja', { body: d.cuerpo || '', tag: d.tag || 'forja', renotify: true, icon: './icon-192.png', badge: './icon-192.png', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) { if ('focus' in w) { w.navigate(url).catch(() => {}); return w.focus(); } }
    return clients.openWindow(url);
  }));
});
