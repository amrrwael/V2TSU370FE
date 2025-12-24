import React, { useEffect, useState } from 'react';

export default function PWARegistration() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Check if running in standalone mode
    const checkStandalone = () => {
      if (
        window.matchMedia('(display-mode: standalone)').matches ||
        ('standalone' in window.navigator && window.navigator.standalone) ||
        document.referrer.includes('android-app://')
      ) {
        setIsStandalone(true);
      }
    };

    // Check for iOS
    const checkIOS = () => {
      const userAgent = window.navigator.userAgent.toLowerCase();
      const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
      setIsIOS(isIOSDevice);
    };

    checkStandalone();
    checkIOS();

    // Handle beforeinstallprompt event
    const handleBeforeInstallPrompt = (e) => {
      console.log('beforeinstallprompt event fired');
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    // Check if app is already installed
    const handleAppInstalled = () => {
      console.log('App was installed');
      setIsInstallable(false);
      setDeferredPrompt(null);
    };

    // Register service worker carefully
    const registerServiceWorker = async () => {
      if ('serviceWorker' in navigator) {
        try {
          const registration = await navigator.serviceWorker.register('/sw.js', {
            scope: '/',
            updateViaCache: 'none'
          });
          console.log('Service Worker registered with scope:', registration.scope);
          
          // Check for updates
          if (registration.waiting) {
            console.log('New service worker waiting');
          }
          
          if (registration.installing) {
            console.log('Service Worker installing');
          }
          
          if (registration.active) {
            console.log('Service Worker active');
          }
        } catch (error) {
          console.error('Service Worker registration failed:', error);
        }
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Delay service worker registration slightly
    setTimeout(() => {
      registerServiceWorker();
    }, 1000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      console.log('No deferred prompt available');
      return;
    }
    
    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      console.log(`User ${outcome} the install prompt`);
      
      if (outcome === 'accepted') {
        console.log('User accepted the PWA installation');
      } else {
        console.log('User dismissed the PWA installation');
      }
    } catch (error) {
      console.error('Error during installation:', error);
    } finally {
      setDeferredPrompt(null);
      setIsInstallable(false);
    }
  };

  const handleDismiss = () => {
    setIsInstallable(false);
    setDeferredPrompt(null);
  };

  // Don't show install prompt in standalone mode
  if (isStandalone) return null;

  return (
    <>
      {isInstallable && (
        <div className="pwa-install-banner">
          <div className="pwa-install-content">
            <span style={{ fontSize: '24px', marginRight: '12px' }}>📱</span>
            <div>
              <strong>Install TSU360 App</strong>
              <p>Get the full app experience with offline access</p>
            </div>
          </div>
          <div className="pwa-install-actions">
            <button 
              onClick={handleInstallClick}
              className="button primary"
            >
              Install
            </button>
            <button 
              onClick={handleDismiss}
              className="button secondary"
            >
              Not Now
            </button>
          </div>
        </div>
      )}

      {isIOS && !isStandalone && (
        <div className="pwa-ios-instructions">
          <p>To install this app on your iPhone:</p>
          <ol>
            <li>Tap the Share button <span style={{margin: '0 4px'}}>⎋</span></li>
            <li>Scroll down and tap "Add to Home Screen"</li>
            <li>Tap "Add" in the top right corner</li>
          </ol>
        </div>
      )}
    </>
  );
}