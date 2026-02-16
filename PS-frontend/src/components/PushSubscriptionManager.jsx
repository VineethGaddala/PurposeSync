import React, { useState } from 'react';
import { useNotifications } from '../context/NotificationsContext';

const PushSubscriptionManager = () => {
  const { pushPermissionStatus, subscribeToPush, showPushPrompt } = useNotifications();
  const [isDismissed, setIsDismissed] = useState(false);

  const handleSubscribeClick = () => {
    subscribeToPush(); // The banner will hide automatically when the permission status changes.
  };

  const handleDismiss = () => {
    setIsDismissed(true);
  };

  // Conditions to not show the banner:
  // 1. Permission is not 'default' (already granted or denied).
  // 2. The 5-second timer hasn't finished (showPushPrompt is false).
  // 3. The user has manually dismissed it.
  if (pushPermissionStatus !== 'default' || !showPushPrompt || isDismissed) {
    return null;
  }

  return (
    <div 
      className="push-notification-banner text-center p-2 mx-1 mx-md-5 shadow-sm d-flex justify-content-center align-items-center gap-2" 
      style={{ 
        position: 'fixed', 
        top: '90px', 
        left: 0, 
        right: 0, 
        zIndex: 1050, 
        backgroundColor: '#000000', 
        color: 'white',
        border: '2px solid #ffffff',
        boxShadow: '0 -4px 15px rgba(0, 0, 0, 0.3)',
        borderRadius: '8px'
      }}
    >
      <p className="mb-0 me-3">Stay updated with real-time notifications!</p>
      
      <button className="btn btn-outline-secondary btn-sm" onClick={handleDismiss}>Dismiss</button>
      <button 
        className="btn btn-primary btn-sm me-2" 
        style={{ backgroundColor: '#7f6edc', border: 'none' }} 
        onClick={handleSubscribeClick}
      >
        Enable
      </button>
    </div>
  );
};

export default PushSubscriptionManager;
