import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../api';
import { useSocket } from './SocketContext';
import { useAuth } from '../components/useAuth';

const publicVapidKey = 'BMIUcZaThws7cxKfRe2iofwHExmh3YisD0mfaWudGJrdbtELHYBdekDB5m6htIaQmKvEfSomDbiLHRhGPicAHYA';

const NotificationsContext = createContext({
  notifications: [],
  newNotificationCount: 0,
  loading: true,
  error: null,
  clearNewNotificationCount: () => {},
  fetchNotifications: () => Promise.resolve(),
  pushPermissionStatus: 'default',
  subscribeToPush: () => Promise.resolve(),
  unsubscribeFromPush: () => Promise.resolve(),
  isPushSubscribed: false,
  showPushPrompt: false,
});

export function useNotifications() {
  return useContext(NotificationsContext);
}

export function NotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [newNotificationCount, setNewNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pushPermissionStatus, setPushPermissionStatus] = useState('default');
  const [isPushSubscribed, setIsPushSubscribed] = useState(false);
  const [showPushPrompt, setShowPushPrompt] = useState(false);
  const { socket } = useSocket();
  const { isAuthenticated, profileStatus } = useAuth();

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

  // Check push notification status on load and listen for changes.
  useEffect(() => {
    if ('permissions' in navigator) {
      navigator.permissions.query({ name: 'notifications' }).then(permissionStatus => {        
        // This maps the browser's 'prompt' state to our app's 'default' state for consistency.
        const state = permissionStatus.state === 'prompt' ? 'default' : permissionStatus.state;
        setPushPermissionStatus(state);

        permissionStatus.onchange = () => {
          const newState = permissionStatus.state === 'prompt' ? 'default' : permissionStatus.state;
          setPushPermissionStatus(newState);
        };
      });
    }
  }, []);

  // Check for an active push subscription when permission is granted
  useEffect(() => {
    if (pushPermissionStatus === 'granted') {
      navigator.serviceWorker.ready.then(registration => {
        registration.pushManager.getSubscription().then(subscription => {
          if (subscription) {
            setIsPushSubscribed(true);
          } else {
            setIsPushSubscribed(false);
          }
        });
      });
    } else {
      setIsPushSubscribed(false);
    }
  }, [pushPermissionStatus]);

  // Show the push notification prompt after a delay if permission is 'default'.
  useEffect(() => {
    // Don't show prompt if permission is not 'default', user is not logged in, or profileStatus is not 'hide'.
    if (pushPermissionStatus !== 'default' || !isAuthenticated || profileStatus !== 'hide') {
      setShowPushPrompt(false); // Ensure it's hidden if user logs out, permission changes, or profileStatus is not 'hide'
      return;
    }

    const timer = setTimeout(() => {
      console.log('TIMER FIRED: Triggering notification prompt.');
      setShowPushPrompt(true);
    }, 5000); // 5 seconds
    return () => clearTimeout(timer); // Cleanup on unmount or if status changes
  }, [pushPermissionStatus, isAuthenticated, profileStatus]);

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

  const subscribeToPush = useCallback(async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.error('Push messaging is not supported on this browser.');
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicVapidKey),
      });

      await api.post('/notifications/subscribe', { subscription });
      setIsPushSubscribed(true);
      console.log('Successfully subscribed to push notifications.');
    } catch (err) {
      console.error('Failed to subscribe to push notifications:', err);
      setIsPushSubscribed(false);
    }
  }, []);

  const unsubscribeFromPush = useCallback(async () => {
    if (!('serviceWorker' in navigator)) {
      console.error('Service Worker not supported.');
      return;
    }
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await api.post('/notifications/unsubscribe', { endpoint: subscription.endpoint });
        await subscription.unsubscribe();
        setIsPushSubscribed(false);
        console.log('Successfully unsubscribed from push notifications.');
      }
    } catch (err) {
      console.error('Failed to unsubscribe from push notifications:', err);
    }
  }, []);

  const value = { notifications, newNotificationCount, fetchNotifications, loading, error, clearNewNotificationCount, pushPermissionStatus, subscribeToPush, unsubscribeFromPush, isPushSubscribed, showPushPrompt };

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

// The below section is to handle web-push-notifications 

// Helper to convert key
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}