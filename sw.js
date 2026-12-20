const C = 'abpfiff-v4';
const FILES = ['./', './index.html', './app.js', './manifest.json', './icon-192.png', './icon-512.png',
  './audio/mailbox_selina_0219.mp3', './audio/sprachmemo_florian_2310.mp3', './audio/notruf_0753.mp3', './audio/mailbox_sandra_3110.mp3'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin) { const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
    return res;
  }).catch(() => r)));
});
