/**
 * Notification Service
 * Handles Chrome notifications for class departure alerts
 */

class NotificationService {
  constructor() {
    this.sentNotifications = new Set();
    this.notificationHistory = [];
  }

  /**
   * Send a notification to leave for class
   * @param {Object} classInfo - Information about the class
   * @param {number} travelMinutes - Walking time in minutes
   * @param {string} customMessage - Optional custom message
   * @returns {Promise<string>} Notification ID
   */
  async sendDepartureNotification(classInfo, travelMinutes, customMessage = null) {
    const notificationId = `class-${classInfo.id}-${Date.now()}`;

    // Check if we already sent a notification for this class
    if (this.sentNotifications.has(classInfo.id)) {
      console.log('Notification already sent for this class');
      return null;
    }

    const message = customMessage || this.buildDefaultMessage(classInfo, travelMinutes);

    const options = {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon128.png'),
      title: 'Time to Leave for Class! 🎓',
      message: message,
      priority: 2,
      requireInteraction: true, // Notification stays until user interacts
      buttons: [
        { title: 'Already Left' },
        { title: 'Snooze 5 min' }
      ]
    };

    return new Promise((resolve, reject) => {
      chrome.notifications.create(notificationId, options, (id) => {
        if (chrome.runtime.lastError) {
          console.error('Notification error:', chrome.runtime.lastError);
          reject(chrome.runtime.lastError);
          return;
        }

        console.log('Notification sent:', id);
        this.sentNotifications.add(classInfo.id);
        this.recordNotification(classInfo, travelMinutes, message);

        resolve(id);
      });
    });
  }

  /**
   * Build default notification message
   * @param {Object} classInfo
   * @param {number} travelMinutes
   * @returns {string}
   */
  buildDefaultMessage(classInfo, travelMinutes) {
    const classTime = new Date(classInfo.startTime).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });

    return `${classInfo.title}\n` +
           `📍 ${classInfo.location}\n` +
           `🕐 Starts at ${classTime}\n` +
           `🚶 ${travelMinutes} min walk`;
  }

  /**
   * Send a warning notification (e.g., running late)
   * @param {Object} classInfo
   * @param {number} minutesLate
   * @returns {Promise<string>}
   */
  async sendLateWarning(classInfo, minutesLate) {
    const notificationId = `late-${classInfo.id}-${Date.now()}`;

    const options = {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon128.png'),
      title: '⚠️ Running Late!',
      message: `You might be ${minutesLate} min late to ${classInfo.title}!\n` +
               `Consider leaving now or notifying your instructor.`,
      priority: 2,
      requireInteraction: true
    };

    return new Promise((resolve, reject) => {
      chrome.notifications.create(notificationId, options, (id) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
          return;
        }
        resolve(id);
      });
    });
  }

  /**
   * Send a simple reminder notification
   * @param {string} title
   * @param {string} message
   * @returns {Promise<string>}
   */
  async sendReminder(title, message) {
    const notificationId = `reminder-${Date.now()}`;

    const options = {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon128.png'),
      title: title,
      message: message,
      priority: 1
    };

    return new Promise((resolve, reject) => {
      chrome.notifications.create(notificationId, options, (id) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
          return;
        }
        resolve(id);
      });
    });
  }

  /**
   * Handle notification button clicks
   * @param {string} notificationId
   * @param {number} buttonIndex
   */
  handleButtonClick(notificationId, buttonIndex) {
    if (buttonIndex === 0) {
      // "Already Left" button
      console.log('User already left');
      chrome.notifications.clear(notificationId);
      // Could track this for learning user patterns
    } else if (buttonIndex === 1) {
      // "Snooze 5 min" button
      console.log('Snoozed for 5 minutes');
      chrome.notifications.clear(notificationId);
      // Re-schedule notification in 5 minutes
      this.scheduleSnooze(notificationId, 5);
    }
  }

  /**
   * Schedule a snoozed notification
   * @param {string} originalNotificationId
   * @param {number} minutes
   */
  scheduleSnooze(originalNotificationId, minutes) {
    const delay = minutes * 60 * 1000;

    setTimeout(() => {
      // Extract class ID from notification ID
      const match = originalNotificationId.match(/class-(\d+)/);
      if (match) {
        this.sendReminder(
          'Snoozed Reminder',
          'Your class is starting soon! Time to go.'
        );
      }
    }, delay);
  }

  /**
   * Record notification in history for analysis
   * @param {Object} classInfo
   * @param {number} travelMinutes
   * @param {string} message
   */
  recordNotification(classInfo, travelMinutes, message) {
    this.notificationHistory.push({
      timestamp: Date.now(),
      classId: classInfo.id,
      className: classInfo.title,
      location: classInfo.location,
      travelMinutes: travelMinutes,
      message: message
    });

    // Keep only last 50 notifications
    if (this.notificationHistory.length > 50) {
      this.notificationHistory.shift();
    }

    // Save to storage
    this.saveHistory();
  }

  /**
   * Save notification history to storage
   */
  async saveHistory() {
    return new Promise((resolve) => {
      chrome.storage.local.set({
        notificationHistory: this.notificationHistory
      }, resolve);
    });
  }

  /**
   * Load notification history from storage
   */
  async loadHistory() {
    return new Promise((resolve) => {
      chrome.storage.local.get(['notificationHistory'], (result) => {
        if (result.notificationHistory) {
          this.notificationHistory = result.notificationHistory;
        }
        resolve(this.notificationHistory);
      });
    });
  }

  /**
   * Clear sent notifications tracking (call at end of day)
   */
  clearSentNotifications() {
    this.sentNotifications.clear();
    console.log('Cleared sent notifications tracking');
  }

  /**
   * Get notification statistics
   * @returns {Object}
   */
  getStats() {
    return {
      totalSent: this.notificationHistory.length,
      sentToday: this.notificationHistory.filter(n => {
        const today = new Date().setHours(0, 0, 0, 0);
        return n.timestamp >= today;
      }).length,
      history: this.notificationHistory
    };
  }

  /**
   * Request notification permission if not granted
   * @returns {Promise<string>} Permission status
   */
  async requestPermission() {
    return new Promise((resolve) => {
      chrome.permissions.contains({
        permissions: ['notifications']
      }, (result) => {
        if (result) {
          resolve('granted');
        } else {
          chrome.permissions.request({
            permissions: ['notifications']
          }, (granted) => {
            resolve(granted ? 'granted' : 'denied');
          });
        }
      });
    });
  }

  /**
   * Clear a specific notification
   * @param {string} notificationId
   */
  async clearNotification(notificationId) {
    return new Promise((resolve) => {
      chrome.notifications.clear(notificationId, (wasCleared) => {
        resolve(wasCleared);
      });
    });
  }

  /**
   * Clear all notifications
   */
  async clearAllNotifications() {
    return new Promise((resolve) => {
      chrome.notifications.getAll((notifications) => {
        const ids = Object.keys(notifications);
        Promise.all(ids.map(id => this.clearNotification(id)))
          .then(() => resolve(ids.length));
      });
    });
  }
}

// Create singleton instance
const notificationService = new NotificationService();

// Set up notification click handlers
if (typeof chrome !== 'undefined' && chrome.notifications) {
  chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
    notificationService.handleButtonClick(notificationId, buttonIndex);
  });

  chrome.notifications.onClicked.addListener((notificationId) => {
    console.log('Notification clicked:', notificationId);
    chrome.notifications.clear(notificationId);
  });
}

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.NotificationService = notificationService;
}
