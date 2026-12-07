// 電波がなくても開けるように、画面のファイルだけを手元に置いておく（家計の数字はここでは扱わない）
const CACHE = 'kakeibo-v10';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'kakeibo-ocr-v1').map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // 読み取りの道具（大きいファイル）は一度取ったら手元のものを使う
  if (new URL(e.request.url).pathname.includes('/ocr/')) {
    e.respondWith(caches.open('kakeibo-ocr-v1').then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  // それ以外は、まずネットから最新を取り、つながらないときは手元のものを使う
  e.respondWith(
    fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
