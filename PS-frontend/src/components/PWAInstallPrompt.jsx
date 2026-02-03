import React, { useState, useEffect } from 'react';
import { usePWAInstall } from '../context/PWAInstallContext';
import '../styles/PWAInstallPrompt.css';

const PWAInstallPrompt = () => {
  const { showInstallButton, handleInstallClick } = usePWAInstall();
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    let timer;
    // Only set the timer if the button should be shown and the user hasn't dismissed it.
    if (showInstallButton && !isDismissed) {
      timer = setTimeout(() => {
        setIsVisible(true);
      }, 5000); // 5-second delay
    }

    // Cleanup the timer if the component unmounts or dependencies change.
    return () => clearTimeout(timer);
  }, [showInstallButton, isDismissed]);

  const handleDismiss = () => {
    setIsVisible(false);
    setIsDismissed(true); // Remember that the user dismissed it for this session.
  };

  const onInstallClick = async () => {
    // The handleInstallClick from context will trigger the browser's prompt.
    await handleInstallClick();
    // Hide our custom prompt after the user interacts with the browser prompt.
    setIsVisible(false);
  };

  if (!isVisible || !showInstallButton) {
    return null;
  }

  return (
    <div className="pwa-install-prompt-wrapper">
      <div className="pwa-install-prompt">
        <div className="pwa-install-header">
          <h5 className="pwa-install-title">Install PurposeSync</h5>
          <button type="button" className="btn-close btn-close-white" aria-label="Close" onClick={handleDismiss}></button>
        </div>
        <div className="pwa-install-body">
          <p>For a better experience, add PurposeSync to your home screen.</p>
          <button onClick={onInstallClick} className="btn btn-primary w-100">Install App</button>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;