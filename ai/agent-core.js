/**
 * AI Agent Core
 * Main orchestrator for the class navigation agent
 * Coordinates calendar, location, maps, AI, and notifications
 */

class ClassNavigationAgent {
  constructor() {
    this.isRunning = false;
    this.checkInterval = null;
    this.config = null;
    this.userPatterns = {
      bufferTime: 5,
      punctualityRate: 100,
      avgMinutesEarly: 5,
      lateCount: 0,
      onTimeCount: 0,
      problemLocations: []
    };
  }

  /**
   * Initialize the agent with configuration
   * @param {Object} config - API configuration
   */
  async initialize(config) {
    console.log('Initializing Class Navigation Agent...');

    this.config = config;

    // Initialize all services
    window.MapsService.setApiKey(config.GOOGLE_MAPS_API_KEY);
    window.VertexAIService.initialize(config);

    // Load user patterns from storage
    await this.loadUserPatterns();

    // Load notification history
    await window.NotificationService.loadHistory();

    console.log('Agent initialized successfully');
  }

  /**
   * Start the agent monitoring
   */
  async start() {
    if (this.isRunning) {
      console.log('Agent already running');
      return;
    }

    console.log('Starting Class Navigation Agent...');
    this.isRunning = true;

    // Do initial check immediately
    await this.checkUpcomingClasses();

    // Set up periodic checks
    const intervalMs = (this.config.CHECK_INTERVAL_MINUTES || 5) * 60 * 1000;
    this.checkInterval = setInterval(() => {
      this.checkUpcomingClasses();
    }, intervalMs);

    // Start location tracking
    window.LocationService.startTracking((position) => {
      console.log('Location updated:', position);
    });

    console.log(`Agent started. Checking every ${this.config.CHECK_INTERVAL_MINUTES} minutes.`);
  }

  /**
   * Stop the agent monitoring
   */
  stop() {
    if (!this.isRunning) {
      return;
    }

    console.log('Stopping Class Navigation Agent...');

    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }

    window.LocationService.stopTracking();

    this.isRunning = false;
    console.log('Agent stopped');
  }

  /**
   * Main logic: Check for upcoming classes and decide on notifications
   */
  async checkUpcomingClasses() {
    console.log('Checking for upcoming classes...');

    try {
      // 1. Get upcoming events from calendar
      const events = await window.CalendarService.fetchUpcomingEvents(
        this.config.LOOKAHEAD_HOURS
      );

      if (events.length === 0) {
        console.log('No upcoming classes found');
        return;
      }

      console.log(`Found ${events.length} upcoming events`);

      // 2. Get current location
      let currentLocation;
      try {
        currentLocation = await window.LocationService.getCurrentLocation();
      } catch (error) {
        console.warn('Could not get location:', error.message);
        // Continue without location - will use conservative estimates
        currentLocation = null;
      }

      // 3. Process each upcoming class
      for (const event of events) {
        await this.processUpcomingClass(event, currentLocation);
      }

    } catch (error) {
      console.error('Error checking upcoming classes:', error);
    }
  }

  /**
   * Process a single upcoming class
   * @param {Object} classEvent - Calendar event
   * @param {Object|null} currentLocation - Current position
   */
  async processUpcomingClass(classEvent, currentLocation) {
    const now = new Date();
    const minutesUntilClass = Math.floor((classEvent.startTime - now) / 60000);

    console.log(`Processing: ${classEvent.title} in ${minutesUntilClass} minutes`);

    // Skip if class is too far away or already started
    if (minutesUntilClass > this.config.MAX_NOTIFICATION_TIME ||
        minutesUntilClass < this.config.MIN_NOTIFICATION_TIME) {
      return;
    }

    try {
      // Get travel time to class location
      let travelTime;

      if (currentLocation && classEvent.location) {
        // Use Google Maps for accurate travel time
        const travelInfo = await window.MapsService.getWalkingTime(
          currentLocation,
          classEvent.location
        );

        // Add campus delay factor
        const baseMinutes = travelInfo.duration.minutes;
        travelTime = window.MapsService.addCampusDelay(
          baseMinutes,
          this.config.CAMPUS_DELAY_FACTOR
        );

        console.log(`Travel time to ${classEvent.location}: ${travelTime} min (base: ${baseMinutes} min)`);
      } else {
        // Fallback: estimate based on average campus walking time
        travelTime = 10; // Conservative estimate
        console.log('Using estimated travel time (no location available)');
      }

      // Build context for AI decision
      const context = {
        currentTime: now.toLocaleTimeString(),
        nextClass: classEvent,
        classStartTime: classEvent.startTime.toLocaleTimeString(),
        currentLocation: currentLocation ? 'Current campus location' : 'Unknown',
        travelTimeMinutes: travelTime,
        bufferMinutes: this.userPatterns.bufferTime,
        minutesUntilClass: minutesUntilClass,
        userAverageTime: this.getUserAverageTimeForLocation(classEvent.location),
        punctualityRate: this.userPatterns.punctualityRate,
        hasBeenLate: this.userPatterns.problemLocations.includes(classEvent.location)
      };

      // Ask AI agent for decision
      const decision = await window.VertexAIService.decideNotificationTiming(context);

      console.log('AI Decision:', decision);

      // Act on decision
      if (decision.shouldNotifyNow) {
        await this.sendDepartureNotification(classEvent, travelTime, decision);
      } else {
        console.log(`Not notifying yet. Recommended departure in ${decision.recommendedDepartureMinutes} min`);
      }

    } catch (error) {
      console.error('Error processing class:', error);

      // Fallback: simple notification logic
      const shouldNotify = minutesUntilClass <= (10 + this.userPatterns.bufferTime);
      if (shouldNotify) {
        await this.sendDepartureNotification(classEvent, 10, {
          notificationMessage: `Time to head to ${classEvent.title}!`
        });
      }
    }
  }

  /**
   * Send departure notification
   * @param {Object} classEvent
   * @param {number} travelMinutes
   * @param {Object} decision - AI decision object
   */
  async sendDepartureNotification(classEvent, travelMinutes, decision) {
    try {
      const message = decision.notificationMessage ||
                     `Time to leave for ${classEvent.title}!\nWalk time: ${travelMinutes} min`;

      await window.NotificationService.sendDepartureNotification(
        classEvent,
        travelMinutes,
        message
      );

      console.log('Notification sent successfully');

      // Record this for pattern learning
      this.recordDeparture(classEvent, travelMinutes);

    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  /**
   * Record a departure notification for learning
   * @param {Object} classEvent
   * @param {number} travelMinutes
   */
  recordDeparture(classEvent, travelMinutes) {
    // Store departure data for future pattern analysis
    const departure = {
      timestamp: Date.now(),
      classId: classEvent.id,
      location: classEvent.location,
      travelMinutes: travelMinutes,
      classStartTime: classEvent.startTime.getTime()
    };

    // Save to storage
    chrome.storage.local.get(['departures'], (result) => {
      const departures = result.departures || [];
      departures.push(departure);

      // Keep only last 100 departures
      if (departures.length > 100) {
        departures.shift();
      }

      chrome.storage.local.set({ departures });
    });
  }

  /**
   * Get user's average time to a specific location
   * @param {string} location
   * @returns {number|null}
   */
  getUserAverageTimeForLocation(location) {
    // TODO: Analyze past departures to this location
    return null; // Return null if no data yet
  }

  /**
   * Record arrival at class (for learning)
   * @param {string} classId
   * @param {boolean} wasOnTime
   * @param {number} minutesEarlyOrLate
   */
  async recordArrival(classId, wasOnTime, minutesEarlyOrLate) {
    if (wasOnTime) {
      this.userPatterns.onTimeCount++;
      this.userPatterns.avgMinutesEarly =
        (this.userPatterns.avgMinutesEarly + minutesEarlyOrLate) / 2;
    } else {
      this.userPatterns.lateCount++;
    }

    // Update punctuality rate
    const total = this.userPatterns.onTimeCount + this.userPatterns.lateCount;
    this.userPatterns.punctualityRate =
      Math.round((this.userPatterns.onTimeCount / total) * 100);

    await this.saveUserPatterns();

    // Periodically optimize buffer time based on patterns
    if (total % 10 === 0) {
      await this.optimizeBufferTime();
    }
  }

  /**
   * Use AI to optimize buffer time based on user patterns
   */
  async optimizeBufferTime() {
    try {
      const newBuffer = await window.VertexAIService.optimizeBufferTime(this.userPatterns);

      if (newBuffer !== this.userPatterns.bufferTime) {
        console.log(`Buffer time optimized: ${this.userPatterns.bufferTime} → ${newBuffer} minutes`);
        this.userPatterns.bufferTime = newBuffer;
        await this.saveUserPatterns();
      }
    } catch (error) {
      console.error('Error optimizing buffer time:', error);
    }
  }

  /**
   * Load user patterns from storage
   */
  async loadUserPatterns() {
    return new Promise((resolve) => {
      chrome.storage.local.get(['userPatterns'], (result) => {
        if (result.userPatterns) {
          this.userPatterns = { ...this.userPatterns, ...result.userPatterns };
        }
        console.log('User patterns loaded:', this.userPatterns);
        resolve();
      });
    });
  }

  /**
   * Save user patterns to storage
   */
  async saveUserPatterns() {
    return new Promise((resolve) => {
      chrome.storage.local.set({ userPatterns: this.userPatterns }, resolve);
    });
  }

  /**
   * Get agent status
   * @returns {Object}
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      userPatterns: this.userPatterns,
      lastCheck: this.lastCheckTime,
      config: {
        checkInterval: this.config?.CHECK_INTERVAL_MINUTES,
        bufferTime: this.config?.DEFAULT_BUFFER_TIME,
        lookahead: this.config?.LOOKAHEAD_HOURS
      }
    };
  }

  /**
   * Manually trigger a check (for testing)
   */
  async manualCheck() {
    console.log('Manual check triggered');
    await this.checkUpcomingClasses();
  }
}

// Create singleton instance
const classNavigationAgent = new ClassNavigationAgent();

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.ClassNavigationAgent = classNavigationAgent;
}
