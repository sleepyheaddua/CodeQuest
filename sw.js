/* Offline use and push notifications for the self-hosted version. */
const V = 'codequest-12', SHELL = ['./', 'index.html', 'manifest.webmanifest', 'js/ui.js', 'js/engine.js', 'js/store.js', 'js/runner.js', 'js/resources.js', 'js/art.js', 'js/lessons.js', 'js/cloud.js', 'js/config.js', 'vendor/firebase.js', 'js/game.js', 'data/curriculum.json', 'data/diagnostic.json', 'vendor/codemirror.css', 'vendor/codemirror.js', 'vendor/python.js', 'vendor/sql.js', 'vendor/matchbrackets.js', 'vendor/closebrackets.js', 'vendor/comment.js', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  const keep = r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then(x => x.put(e.request, c))); } return r; };
  if (u.pathname.includes('/py/')) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(keep))); // large and versioned: cache first
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch {} e.waitUntil(self.registration.showNotification('CodeQuest', { body: d.body || 'CodeQuest', tag: d.tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: d.url || './#today' })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs[0] ? cs[0].focus() : self.clients.openWindow(e.notification.data))); });
