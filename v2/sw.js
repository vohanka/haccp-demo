// Service worker V2 (zkušební verze, jen pro /v2/): aplikace funguje i bez internetu.
// Stránka se bere ze sítě (aby se hned projevily nové verze), při výpadku z mezipaměti.
const CACHE = 'haccp-v2-1';
const ASSETS = ['./', './index.html', './manifest.webmanifest',
  '../icons/icon-192.png', '../icons/icon-512.png', '../icons/maskable-512.png', '../icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('haccp-v2') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});

// Testovací notifikace z dema (bez serveru): stránka pošle zprávu, service worker ji případně se zpožděním zobrazí.
self.addEventListener('message', e => {
  const m = e.data || {};
  if (m.type !== 'notify') return;
  e.waitUntil(new Promise(r => setTimeout(r, m.delay || 0))
    .then(() => self.registration.showNotification(m.title, m.options)));
});

// Klepnutí na notifikaci otevře aplikaci na správné obrazovce.
// Tlačítko „Vím o tom“ v notifikaci ztlumí upozornění na dané vaky v mrazáku.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || {}, open = data.open || '';
  const mute = e.action === 'mute' && data.mute ? data.mute : null;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const c = list.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.postMessage(mute ? { type: 'mute', ids: mute } : { type: 'open', open }); return c.focus(); }
    return self.clients.openWindow(self.registration.scope + (mute ? '?mute=' + mute.join(',') : open ? '?open=' + open : ''));
  }));
});
