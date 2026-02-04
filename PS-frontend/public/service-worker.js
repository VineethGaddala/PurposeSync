/*
  PurposeSync Service Worker
  This file handles background tasks like push notifications.
*/

// Event: install
// Fired when the service worker is first installed.
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  // self.skipWaiting() forces the waiting service worker to become the active service worker.
  // This ensures that updates to the SW are applied immediately.
  event.waitUntil(self.skipWaiting());
});

// Event: activate
// Fired when the service worker is activated.
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  // self.clients.claim() allows an active service worker to take control of all clients
  // within its scope without needing to reload them.
  event.waitUntil(self.clients.claim());
});

// Event: push
// Fired when a push message is received from a push service.
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push Received.');

  let data;
  try {
    // Push data is expected to be a JSON string.
    data = event.data.json();
  } catch (e) {
    console.error('Push event data is not valid JSON:', e);
    // Provide a fallback notification if data is not as expected.
    data = {
      title: 'New Notification',
      body: 'You have a new message from PurposeSync.',
      url: '/',
    };
  }

  const title = data.title || 'PurposeSync';
  const options = {
    body: data.body,
    icon: data.icon || '/icon-192x192.png', // Ensure this icon exists in /public
    badge: data.badge || '/badge-72x72.png',   // Ensure this badge exists in /public
    tag: data.tag || 'general-notification', // Groups notifications, so a new one replaces an old one.
    data: {
      url: data.url || '/', // The URL to open on click
    },
  };

  // Show the notification.
  const notificationPromise = self.registration.showNotification(title, options);
  event.waitUntil(notificationPromise);
});

// Event: notificationclick
// Fired when a user clicks on a displayed notification.
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked.');

  // Close the notification pop-up.
  event.notification.close();

  const urlToOpen = new URL(event.notification.data.url || '/', self.location.origin).href;

  // Check if there's already a tab/window open with the target URL.
  const promiseChain = clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  }).then((windowClients) => {
    // Check for an existing window and focus it.
    for (const client of windowClients) {
      if (client.url === urlToOpen && 'focus' in client) {
        return client.focus();
      }
    }

    // If no window is found, open a new one.
    if (clients.openWindow) {
      return clients.openWindow(urlToOpen);
    }
  });

  event.waitUntil(promiseChain);
});