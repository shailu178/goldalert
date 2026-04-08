// Gold Price Alert - Service Worker
const CACHE_NAME = 'gold-alert-v1';
const ASSETS = ['./index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(clients.claim());
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow('./index.html'));
});

// Handle messages from main thread
self.addEventListener('message', e => {
  if (e.data.type === 'PRICE_CHECK') {
    const { currentPrice, targetPrice, targetType, karatLabel } = e.data;
    let shouldAlert = false;
    let message = '';

    if (targetType === 'above' && currentPrice >= targetPrice) {
      shouldAlert = true;
      message = `🚀 Gold (${karatLabel}) hit $${currentPrice.toFixed(2)}/oz — above your $${targetPrice} target!`;
    } else if (targetType === 'below' && currentPrice <= targetPrice) {
      shouldAlert = true;
      message = `📉 Gold (${karatLabel}) dropped to $${currentPrice.toFixed(2)}/oz — below your $${targetPrice} target!`;
    }

    if (shouldAlert) {
      self.registration.showNotification('🥇 Gold Price Alert', {
        body: message,
        icon: './icon-192.png',
        badge: './icon-192.png',
        vibrate: [200, 100, 200],
        tag: 'gold-price-target',
        requireInteraction: true,
        data: { url: './index.html' }
      });
    }
  }

  if (e.data.type === 'HOURLY_UPDATE') {
    const { currentPrice, karatLabel } = e.data;
    self.registration.showNotification('🥇 Gold Price Update', {
      body: `${karatLabel} gold is currently $${currentPrice.toFixed(2)}/oz`,
      icon: './icon-192.png',
      tag: 'gold-price-hourly',
      vibrate: [100],
      data: { url: './index.html' }
    });
  }
});
