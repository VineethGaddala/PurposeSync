import React, { useState, useEffect } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { usePWAInstall } from '../context/PWAInstallContext';
import '../styles/PWAInstallPrompt.css';

const PWAInstallPrompt = () => {
  // `showInstallButton` is true if the browser is ready to install.
  // `showInstallPrompt` becomes true after a 30-second delay for logged-in users.
  const { showInstallButton, showInstallPrompt, handleInstallClick } = usePWAInstall();
  const [isDismissed, setIsDismissed] = useState(false);
  const controls = useAnimation();

  // This effect will run when the prompt becomes visible to animate the circle
  useEffect(() => {
    if (showInstallButton && showInstallPrompt && !isDismissed) {
      controls.start({
        strokeDashoffset: 0,
        transition: { duration: 1.5, ease: "easeInOut" },
      });
    }
  }, [showInstallButton, showInstallPrompt, isDismissed, controls]);

  const handleDismiss = () => {
    setIsDismissed(true); // Remember that the user dismissed it for this session.
  };

  const onInstallClick = async () => {
    await handleInstallClick();
    setIsDismissed(true);
  };

  // Conditions to show the prompt:
  // 1. The browser is ready to install (showInstallButton is true).
  // 2. The 30-second timer has fired (showInstallPrompt is true).
  // 3. The user has not dismissed it in this session.
  if (!showInstallButton || !showInstallPrompt || isDismissed) {
    return null;
  }

  const radius = 40;
  const strokeWidth = 5;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;

  return (
    <div className="pwa-install-prompt-wrapper">
      <div className="pwa-install-prompt">
        <div className="pwa-install-icon-section">
          <svg
            height={radius * 2}
            width={radius * 2}
            className="pwa-install-circle"
          >
            {/* Background circle */}
            <circle
              stroke="#3a3a5a"
              fill="transparent"
              strokeWidth={strokeWidth}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            {/* Animated progress circle */}
            <motion.circle
              stroke="#958cf7"
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference, transform: "rotate(-90deg)", transformOrigin: "center" }}
              animate={controls}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
          </svg>
          {/* Download Icon inside the circle */}
          <div className="pwa-install-inner-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
          </div>
        </div>
        <div className="pwa-install-content-section">
          <div className="pwa-install-header">
            <h5 className="pwa-install-title">Install PurposeSync</h5>
            <button type="button" className="btn-close btn-close-white" aria-label="Close" onClick={handleDismiss}></button>
          </div>
          <div className="pwa-install-body">
            <p>Add to your home screen for a better experience.</p>
            <div className="pwa-install-actions">
                <button onClick={handleDismiss} className="btn btn-secondary">Dismiss</button>
                <button onClick={onInstallClick} className="btn btn-primary">Install</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;