self.addEventListener('push', function(event) {
  const data = event.data.json();
  
  console.log('Push Received...');
  
  const options = {
    body: data.body,
    icon: '/pwa-192x192.png', // Your icon
    badge: '/pwa-192x192.png', // Small icon for status bar
    data: { 
      url: data.url || '/' // Use URL from payload, fallback to root
    } 
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});