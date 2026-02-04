self.addEventListener('push', function(event) {
  const payload = event.data.json();
  
  console.log('Push Received...', payload);
  
  const options = {
    // Standard options
    body: payload.body,
    icon: payload.icon || '/icon-192x192.png', // Use sender's avatar or fallback
    badge: '/apple-touch-icon-72x72.png', // A small, monochrome badge icon is recommended
    
    // Custom behavior options
    vibrate: payload.vibrate || [200, 100, 200], // Vibration pattern
    tag: payload.tag, // Groups notifications
    renotify: true, // Vibrate/play sound for a new notification that replaces an old one
    
    // Custom data to be used on notification click
    data: payload.data || { url: '/' }
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();

  const urlToOpen = event.notification.data.url;

  // This looks for an existing window and focuses it.
  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then((clientList) => {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url.includes(urlToOpen) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});