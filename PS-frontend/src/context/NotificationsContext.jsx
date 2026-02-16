import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../api';
import { useSocket } from './SocketContext';
import { useAuth } from '../components/useAuth';
import { usePWAInstall } from './PWAInstallContext';

// Helper function to convert VAPID key for push subscriptions
function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

const NotificationsContext = createContext({
  // In-app notifications (e.g., friend requests)
  notifications: [],
  newNotificationCount: 0,
  loading: true,
  error: null,
  clearNewNotificationCount: () => {},
  fetchNotifications: () => Promise.resolve(),

  // Push notifications
  pushPermissionStatus: 'default',
  isPushSubscribed: false,
  pushLoading: true,
  showPushPrompt: false,
  subscribeToPush: () => Promise.resolve(),
  unsubscribeFromPush: () => Promise.resolve(),
});

export function useNotifications() {
  return useContext(NotificationsContext);
}

export function NotificationsProvider({ children }) {
  // --- State for In-App Notifications ---
  const [notifications, setNotifications] = useState([]);
  const [newNotificationCount, setNewNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { socket } = useSocket();
  const { isAppInstalled } = usePWAInstall();
  const { isAuthenticated } = useAuth();

  // --- State for Push Notifications ---
  const [pushPermissionStatus, setPushPermissionStatus] = useState('default');
  const [isPushSubscribed, setIsPushSubscribed] = useState(false);
  const [pushLoading, setPushLoading] = useState(true);
  const [showPushPrompt, setShowPushPrompt] = useState(false);

  // --- Logic for In-App Notifications ---
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/user/requests');
      if (Array.isArray(res.data)) {
        const pendingCount = res.data.filter(req => req.status === 'pending').length;
        setNotifications(res.data);
        setNewNotificationCount(pendingCount);
      } else {
        // Handle cases where API doesn't return an array
        setNotifications([]);
        setNewNotificationCount(0);
        setError(new Error("API response is not in the expected format."));
      }
    } catch (err) {
      setError(err);
      setNotifications([]);
      setNewNotificationCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    if (socket) {
      // Listen for events that indicate new notifications
      const handleNewNotification = () => {
        fetchNotifications();
      };
      
      // Note: You might need to adjust these event names based on your backend implementation
      socket.on('new_request', handleNewNotification);
      socket.on('request_update', handleNewNotification);

      return () => {
        socket.off('new_request', handleNewNotification);
        socket.off('request_update', handleNewNotification);
      };
    }
  }, [socket, fetchNotifications]);

  const clearNewNotificationCount = useCallback(() => {
    setNewNotificationCount(0);
  }, []);

  // --- Logic for Push Notifications ---

  // 1. Check initial subscription and permission status
  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.warn('Push messaging is not supported');
      setPushPermissionStatus('unsupported');
      setPushLoading(false);
      return;
    }

    // Set initial permission status
    setPushPermissionStatus(Notification.permission);

    // Check for existing subscription
    navigator.serviceWorker.ready.then(registration => {
      registration.pushManager.getSubscription().then(subscription => {
        setIsPushSubscribed(!!subscription);
        setPushLoading(false);
      });
    });

    // If permission hasn't been asked and user is logged in, show a prompt.
    // PWA users are prompted sooner than browser users.
    if (isAuthenticated && Notification.permission === 'default') {
      const promptDelay = isAppInstalled ? 2000 : 5000; // 2s for PWA, 5s for browser
      const timer = setTimeout(() => {
        // Re-check subscription status to avoid stale closure.
        // Only show prompt if not already granted/denied and not currently subscribed.
        navigator.serviceWorker.ready.then(registration => {
          registration.pushManager.getSubscription().then(subscription => {
            // Also re-check auth status in case user logged out during the delay
            if (isAuthenticated && Notification.permission === 'default' && !subscription) {
              setShowPushPrompt(true);
            }
          });
        });
      }, promptDelay);
      return () => clearTimeout(timer);
    } else {
      // If user is not authenticated, or permission is not default, ensure prompt is hidden.
      setShowPushPrompt(false);
    }
  }, [isAppInstalled, isAuthenticated]);

  // 2. Function to subscribe the user
  const subscribeToPush = useCallback(async () => {
    if (pushPermissionStatus !== 'default' && pushPermissionStatus !== 'granted') {
        console.log('Push permission was not default or granted, it was:', pushPermissionStatus);
        // This could be where you show a help modal on how to re-enable notifications
        return;
    }
    setPushLoading(true);

    try {
        const permission = await Notification.requestPermission();
        setPushPermissionStatus(permission);

        if (permission === 'granted') {
            setShowPushPrompt(false);
            const registration = await navigator.serviceWorker.ready;
            let subscription = await registration.pushManager.getSubscription();

            if (!subscription) {
                const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
                if (!vapidPublicKey) {
                    console.error('VITE_VAPID_PUBLIC_KEY is not defined in your .env file.');
                    throw new Error('VAPID public key is not configured.');
                }
                const applicationServerKey = urlBase64ToUint8Array(vapidPublicKey);
                subscription = await registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey,
                });
            }
            
            await api.post('/notifications/subscribe', { subscription });
            setIsPushSubscribed(true);
            setPushPermissionStatus('granted'); // Update permission status after successful subscription
            console.log('User is subscribed to push notifications.');
        } else {
            console.log('User denied push notification permission.');
        }
    } catch (err) {
        console.error('Failed to subscribe to push notifications:', err);
        // Potentially set a specific push error state
    } finally {
        setPushLoading(false);
    }
  }, [pushPermissionStatus]);

  // 3. Function to unsubscribe (optional but good practice)
  const unsubscribeFromPush = useCallback(async () => {
    setPushLoading(true);
    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
            await subscription.unsubscribe();
            await api.post('/notifications/unsubscribe', { endpoint: subscription.endpoint });
            setIsPushSubscribed(false);
            setPushPermissionStatus(Notification.permission); // Re-check permission status after unsubscribe
            console.log('User unsubscribed.');
        }
    } catch (err) {
        console.error('Failed to unsubscribe:', err);
    } finally {
        setPushLoading(false);
    }
  }, []);

  const value = { 
    notifications, newNotificationCount, fetchNotifications, loading, error, clearNewNotificationCount,
    // Push notification values
    pushPermissionStatus,
    isPushSubscribed,
    pushLoading,
    showPushPrompt,
    subscribeToPush,
    unsubscribeFromPush
  };

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}