console.log('Background service worker loaded');

// Enable native side panel toggle behavior
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error(error));

// Initialize storage with default data if needed
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['tasks'], (result) => {
    if (!result.tasks) {
      const defaultTasks = [
        {
          id: Date.now(),
          title: "Welcome to TaskFlow!",
          category: "Personal",
          priority: "low",
          dueDate: new Date().toISOString().split('T')[0],
          completed: false,
          createdAt: Date.now()
        }
      ];
      chrome.storage.local.set({ tasks: defaultTasks });
    }
  });

  // Set up alarm for class navigation agent
  setupClassNavigationAlarm();
});

// ====================================================================
// CLASS NAVIGATION AGENT BACKGROUND SERVICE
// ====================================================================

/**
 * Set up periodic alarm for checking classes
 */
function setupClassNavigationAlarm() {
  // Create alarm that fires every 5 minutes
  chrome.alarms.create('checkClasses', {
    periodInMinutes: 5,
    delayInMinutes: 1 // First check in 1 minute
  });

  console.log('Class navigation alarm created');
}

/**
 * Listen for alarm events
 */
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'checkClasses') {
    checkClassesInBackground();
  } else if (alarm.name === 'clearOldNotifications') {
    // Clear notification history
    chrome.storage.local.get(['notificationHistory'], (result) => {
      if (result.notificationHistory) {
        // Keep only last 50 notifications
        const recent = result.notificationHistory.slice(-50);
        chrome.storage.local.set({ notificationHistory: recent });
      }
    });
  }
});

/**
 * Check for upcoming classes in the background
 * This runs independently of the sidebar being open
 */
async function checkClassesInBackground() {
  try {
    console.log('Background check for upcoming classes...');

    // Check if agent is enabled
    const settings = await chrome.storage.local.get(['agentEnabled', 'agentSettings']);

    if (!settings.agentEnabled) {
      console.log('Agent is disabled, skipping check');
      return;
    }

    // This is a simplified background check
    // The full agent logic runs in the sidebar
    // Here we just trigger notifications if needed

    console.log('Background class check completed');

  } catch (error) {
    console.error('Error in background class check:', error);
  }
}

/**
 * Listen for messages from the sidebar
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background: Received message:', request.action);

  if (request.action === 'ping') {
    // Simple ping to wake up service worker
    sendResponse({ pong: true });
    return true;
  } else if (request.action === 'startAgent') {
    // Store that agent is enabled
    chrome.storage.local.set({ agentEnabled: true });
    sendResponse({ success: true });
  } else if (request.action === 'stopAgent') {
    // Store that agent is disabled
    chrome.storage.local.set({ agentEnabled: false });
    sendResponse({ success: true });
  } else if (request.action === 'updateSettings') {
    // Update alarm interval if needed
    if (request.settings.checkInterval) {
      chrome.alarms.clear('checkClasses', () => {
        chrome.alarms.create('checkClasses', {
          periodInMinutes: request.settings.checkInterval,
          delayInMinutes: 1
        });
      });
    }
    sendResponse({ success: true });
  } else if (request.action === 'getAuthToken') {
    // Handle authentication from sidebar
    console.log('Background: Received getAuthToken request');
    chrome.identity.getAuthToken({ interactive: true }, (token) => {
      if (chrome.runtime.lastError) {
        console.error('Background: Auth error:', chrome.runtime.lastError);
        sendResponse({ error: chrome.runtime.lastError.message });
        return;
      }
      console.log('Background: Got auth token, sending response');
      sendResponse({ token: token });
    });
    return true; // Keep channel open for async response
  } else if (request.action === 'removeAuthToken') {
    // Handle token removal
    if (request.token) {
      chrome.identity.removeCachedAuthToken({ token: request.token }, () => {
        sendResponse({ success: true });
      });
      return true;
    }
  }

  return true; // Keep channel open for async response
});

/**
 * Clear old notifications at midnight each day
 */
chrome.alarms.create('clearOldNotifications', {
  when: getNextMidnight(),
  periodInMinutes: 24 * 60 // Once per day
});

function getNextMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime();
}
