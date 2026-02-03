self.addEventListener('push', function(event) {
  const data = event.data.json();
  
  console.log('Push Received...');
  
  self.registration.showNotification(data.title, {
    body: data.body,
    icon: '/pwa-192x192.png', // Your icon
    badge: '/pwa-192x192.png', // Small icon for status bar
    data: { url: '/' } // URL to open on click
  });
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  // Open the app when clicked
  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});