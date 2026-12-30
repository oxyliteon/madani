self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  const tab = await self.clients.matchAll({ type: 'window' });
  if (tab.some(t => t.focused)) return; // halaman sedang dibuka
  await self.registration.showNotification('Graha Madani', {
    body: 'Admin sudah membalas pesan Anda.', icon: '/icon-192.png', tag: 'balasan', renotify: true
  });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const tab = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    return tab.length ? tab[0].focus() : self.clients.openWindow('/');
  })());
});
