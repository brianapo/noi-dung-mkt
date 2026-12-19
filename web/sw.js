// Service worker của web app: luôn lấy bản mới trên mạng, mất mạng thì mở bản đã lưu. Không lưu dữ liệu Supabase.
const KHO = 'noi-dung-mkt-' + self.registration.scope;
const FILE = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(KHO).then(c => c.addAll(FILE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;      // Supabase, font, CDN: để trình duyệt tự lo
  const khoa = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const ban = r.clone(); e.waitUntil(caches.open(KHO).then(c => c.put(khoa, ban))); }
    return r;
  }).catch(async () => (await (await caches.open(KHO)).match(khoa)) || Response.error()));
});
// thông báo đẩy từ edge function gui-thong-bao, tới cả khi app đã tắt. Cùng tag với chuông trong app nên không hiện hai lần.
self.addEventListener('push', e => {
  const x = e.data?.json() ?? {};
  e.waitUntil(self.registration.showNotification(x.tieu_de || 'Nội dung MKT', {body: x.noi_dung || '', tag: x.tag, icon: 'icon-512.png', data: {url: x.url || './'}}));
});
// bấm vào thông báo: mở lại app đang chạy, đúng order
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const dich = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const ds = await self.clients.matchAll({type: 'window', includeUncontrolled: true}), cu = ds.find(c => c.url.startsWith(self.registration.scope));
    if (!cu) return self.clients.openWindow(dich);
    cu.postMessage({mo: new URL(dich).hash});
    return cu.focus();
  })());
});
