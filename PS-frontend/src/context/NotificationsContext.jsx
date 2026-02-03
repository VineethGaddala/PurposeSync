import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../api';
import { useSocket } from './SocketContext';

const publicVapidKey = 'BMIUcZaThws7cxKfRe2iofwHExmh3YisD0mfaWudGJrdbtELHYBdekDB5m6htIaQmKvEfSomDbiLHRhGPicAHYA';

const NotificationsContext = createContext({
  notifications: [],
  newNotificationCount: 0,
  loading: true,
  error: null,
  clearNewNotificationCount: () => {},
  fetchNotifications: () => Promise.resolve(),
});

export function useNotifications() {
  return useContext(NotificationsContext);
}

export function NotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [newNotificationCount, setNewNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { socket } = useSocket();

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

  const value = { notifications, newNotificationCount, fetchNotifications, loading, error, clearNewNotificationCount };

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

export async function subscribeToPush() {
  if ('serviceWorker' in navigator) {
    const register = await navigator.serviceWorker.ready; // Wait for SW to be ready

    const subscription = await register.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicVapidKey)
    });

    // Send to Backend
    await fetch('/subscribe', {
      method: 'POST',
      body: JSON.stringify(subscription),
      headers: {
        'content-type': 'application/json'
      }
    });
    console.log('Subscribed!');
  }
}