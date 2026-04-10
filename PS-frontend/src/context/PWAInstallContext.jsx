import React, { createContext, useState, useEffect, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../components/useAuth';

const PWAInstallContext = createContext(null);

export function usePWAInstall() {
  const context = useContext(PWAInstallContext);
  if (context === null) {
    throw new Error("usePWAInstall must be used within a PWAInstallProvider");
  }
  return context;
}

export function PWAInstallProvider({ children }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const beforeInstallHandler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const appInstalledHandler = () => {
      setIsAppInstalled(true);
      setDeferredPrompt(null);
      localStorage.setItem('purposeSyncPWAInstalled', 'true');
    };

    const wasPreviouslyInstalled = localStorage.getItem('purposeSyncPWAInstalled') === 'true';
    if (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone || window.matchMedia('(display-mode: fullscreen)').matches ||
      window.navigator.fullscreen ||
      wasPreviouslyInstalled
    ) {
      setIsAppInstalled(true);
    }

    window.addEventListener('beforeinstallprompt', beforeInstallHandler);
    window.addEventListener('appinstalled', appInstalledHandler);

    
    return () => {
      window.removeEventListener('beforeinstallprompt', beforeInstallHandler);
      window.removeEventListener('appinstalled', appInstalledHandler);
    };
  }, []);

  // Show the PWA install prompt after a delay if possible and user is logged in.
  useEffect(() => {
    const canInstall = deferredPrompt && !isAppInstalled;

    // Don't show prompt if it's not possible to install, or user is not logged in.
    if (!canInstall || !isAuthenticated) {
      setShowInstallPrompt(false); // Ensure it's hidden if user logs out or conditions change
      return;
    }

    const timer = setTimeout(() => {
      setShowInstallPrompt(true);
    }, 30000); // 30-second delay

    return () => clearTimeout(timer); // Cleanup on unmount or if dependencies change
  }, [deferredPrompt, isAppInstalled, isAuthenticated]);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setShowInstallPrompt(false); // Hide prompt after user interaction
  };

  // We should not show any install prompts on the public-facing landing page.
  const isLoginPage = location.pathname === '/auth/login';
  const isSignugPage = location.pathname === '/auth/signup';

  const value = {
    showInstallButton: !!deferredPrompt && !isAppInstalled  && !isLoginPage && !isSignugPage,
    showInstallPrompt, 
    isAppInstalled, // Make installation status available to consumers 
    handleInstallClick,
  };

  return (
    <PWAInstallContext.Provider value={value}>
      {children}
    </PWAInstallContext.Provider>
  );
}