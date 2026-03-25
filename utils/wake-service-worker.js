/**
 * Wake Service Worker Helper
 * Ensures the background service worker is awake before sending messages
 */

async function wakeServiceWorker() {
  return new Promise((resolve) => {
    // Send a ping to wake up the service worker
    chrome.runtime.sendMessage({ action: 'ping' }, (response) => {
      if (chrome.runtime.lastError) {
        // Service worker might be starting, wait a bit
        setTimeout(() => {
          resolve();
        }, 100);
      } else {
        resolve();
      }
    });
  });
}

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.wakeServiceWorker = wakeServiceWorker;
}
