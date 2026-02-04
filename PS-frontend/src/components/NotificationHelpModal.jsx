import React from 'react';

const getPlatform = () => {
  const ua = navigator.userAgent;

  // Mobile OS detection is a priority for PWA context
  if (/android/i.test(ua)) {
    return "Android";
  }
  // This is a common way to detect iOS
  if (/iPad|iPhone|iPod/.test(ua) && !window.MSStream) {
    return "iOS";
  }

  // Desktop browser detection
  if (ua.includes("Firefox")) {
    return "Firefox";
  } else if (ua.includes("Edge")) {
    return "Edge";
  } else if (ua.includes("Chrome")) {
    return "Chrome";
  } else if (ua.includes("Safari") && !ua.includes("Chrome")) { // Ensure it's Safari and not a Chromium-based browser
    return "Safari";
  }

  return "Unknown";
};

const NotificationHelpModal = ({ show, onHide }) => {
  const platform = getPlatform();

  const renderInstructions = () => {
    switch (platform) {
      case 'Android':
        return (
          <>
            <h5>For Android</h5>
            <p className="small">Since the app may be installed on your home screen, you can manage permissions in your device settings:</p>
            <ol className="ps-3">
              <li>Go to your device's <strong>Settings</strong>.</li>
              <li>Tap on <strong>Apps</strong> or <strong>Apps & notifications</strong>.</li>
              <li>Find and tap on <strong>PurposeSync</strong> (or the name you gave the app).</li>
              <li>Tap on <strong>Notifications</strong>.</li>
              <li>Ensure notifications are turned <strong>on</strong>.</li>
            </ol>
          </>
        );
      case 'iOS':
        return (
          <>
            <h5>For iPhone / iPad</h5>
            <p className="small">You can manage notifications for websites added to your Home Screen in your device settings:</p>
            <ol className="ps-3">
              <li>Go to your device's <strong>Settings</strong>.</li>
              <li>Tap on <strong>Notifications</strong>.</li>
              <li>Find and tap on <strong>PurposeSync</strong> in the app list.</li>
              <li>Ensure <strong>Allow Notifications</strong> is toggled on.</li>
            </ol>
          </>
        );
      case 'Chrome':
        return (
          <>
            <h5>For Chrome (Desktop)</h5>
            <ol className="ps-3">
              <li>Click the <strong>lock icon</strong> (🔒) in the address bar.</li>
              <li>Find "Notifications" and change the setting from "Block" to <strong>"Allow"</strong>.</li>
              <li>Reload the page.</li>
            </ol>
            <p className="small text-white-50">You can also go to <code>chrome://settings/content/notifications</code> to manage all sites.</p>
          </>
        );
      case 'Firefox':
        return (
          <>
            <h5>For Firefox (Desktop)</h5>
            <ol className="ps-3">
              <li>Click the <strong>lock icon</strong> (🔒) in the address bar.</li>
              <li>Next to "Send Notifications", click the <strong>"x"</strong> to remove the "Blocked" setting.</li>
              <li>Reload the page. The site will ask for permission again.</li>
            </ol>
          </>
        );
      case 'Safari':
        return (
          <>
            <h5>For Safari (Desktop)</h5>
            <ol className="ps-3">
              <li>Go to <strong>Safari &gt; Settings...</strong> from the menu bar.</li>
              <li>Click on the <strong>"Websites"</strong> tab.</li>
              <li>Select <strong>"Notifications"</strong> from the sidebar.</li>
              <li>Find this website in the list and change its permission to <strong>"Allow"</strong>.</li>
            </ol>
          </>
        );
      default:
        return (
          <p>
            We can't detect your specific browser or OS, but you can generally find notification settings by clicking the lock icon (🔒) in your address bar or by looking in your device's main settings menu under "Apps" or "Notifications".
          </p>
        );
    }
  };

  if (!show) {
    return null;
  }

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onHide}></div>
      <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }} onClick={onHide}>
        <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
          <div className="modal-content" style={{ backgroundColor: '#1E1E2E', color: 'white', border: '1px solid #3a3a5a' }}>
            <div className="modal-header border-bottom-0">
              <h5 className="modal-title">How to Re-enable Notifications</h5>
              <button type="button" className="btn-close btn-close-white" onClick={onHide}></button>
            </div>
            <div className="modal-body">
              {renderInstructions()}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotificationHelpModal;