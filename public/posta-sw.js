// YSN Posta PWA service worker (kapsam: /posta).
// Önemli yeni e-posta geldiğinde anlık bildirim gösterir ve mobilde uygulama ikonu sayacını (App Badge) artan şekilde günceller;
// uygulama içinden mail okunduğunda gelen SET_BADGE mesajıyla sayacı düşürür veya 0 olunca sıfırlar.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

async function rozetAyarla(sayi) {
  if (!self.navigator || !('setAppBadge' in self.navigator)) return;
  try {
    const n = Number(sayi) || 0;
    if (n > 0) await self.navigator.setAppBadge(n);
    else if ('clearAppBadge' in self.navigator) await self.navigator.clearAppBadge();
  } catch {
    // desteklemeyen cihazlarda sessiz geç
  }
}

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: 'YSN Posta', body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'YSN Posta';
  event.waitUntil(
    (async () => {
      if (typeof data.badgeCount === 'number') {
        await rozetAyarla(data.badgeCount);
      }
      await self.registration.showNotification(title, {
        body: data.body || '',
        tag: data.tag || undefined,
        renotify: Boolean(data.tag),
        icon: '/posta-icon-192.png',
        badge: '/posta-icon-192.png',
        data: { url: data.url || '/posta' },
      });
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SET_BADGE') {
    event.waitUntil(rozetAyarla(event.data.count));
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/posta', self.location.origin).href;
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const same = wins.find((w) => w.url.startsWith(new URL('/posta', self.location.origin).href));
      if (same) return same.focus();
      return self.clients.openWindow(url);
    })(),
  );
});
