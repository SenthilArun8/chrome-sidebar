/**
 * Google Calendar Service
 * Handles authentication and fetching calendar events
 */

class CalendarService {
  constructor() {
    this.accessToken = null;
    this.tokenExpiry = null;
    this.mockMode = false; // Enable to use mock data for testing
  }

  /**
   * Enable or disable mock mode
   * @param {boolean} enabled - Whether to use mock data
   */
  setMockMode(enabled) {
    this.mockMode = enabled;
    console.log(`Calendar mock mode ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Check if mock mode is enabled
   * @returns {boolean}
   */
  isMockMode() {
    return this.mockMode;
  }

  /**
   * Authenticate with Google Calendar using Chrome Identity API
   * @returns {Promise<string>} Access token
   */
  async authenticate() {
    return new Promise((resolve, reject) => {
      // Check if extension API is available
      if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
        console.warn('Chrome Extension API not available. Using mock mode for UI testing.');
        // Mock token for file:// testing
        this.accessToken = 'mock_token_for_testing';
        this.tokenExpiry = Date.now() + 3600000;
        resolve(this.accessToken);
        return;
      }

      // Send message to background script to get auth token
      try {
        chrome.runtime.sendMessage(
          { action: 'getAuthToken' },
          (response) => {
            if (chrome.runtime.lastError) {
              const msg = chrome.runtime.lastError.message;
              console.error('Auth connection error:', msg);

              if (msg.includes('Receiving end does not exist')) {
                reject(new Error('Extension disconnected. Please RELOAD the extension in chrome://extensions.'));
              } else {
                reject(new Error(msg));
              }
              return;
            }

            if (!response) {
              reject(new Error('No response from background script'));
              return;
            }

            if (response.error) {
              console.error('Auth logic error:', response.error);
              reject(new Error(response.error));
              return;
            }

            if (!response.token) {
              reject(new Error('No token received from authentication'));
              return;
            }

            this.accessToken = response.token;
            this.tokenExpiry = Date.now() + (3600 * 1000); // Token valid for 1 hour
            console.log('Successfully authenticated with Google Calendar');
            resolve(response.token);
          }
        );
      } catch (e) {
        console.error('Runtime message failed:', e);
        reject(new Error('Failed to send message to extension background.'));
      }
    });
  }

  /**
   * Check if we have a valid access token
   * @returns {boolean}
   */
  isAuthenticated() {
    return this.accessToken && this.tokenExpiry > Date.now();
  }

  /**
   * Ensure we have a valid access token
   * @returns {Promise<string>}
   */
  async ensureAuthenticated() {
    if (!this.isAuthenticated()) {
      await this.authenticate();
    }
    return this.accessToken;
  }

  /**
   * Fetch calendar events for today and upcoming days
   * @param {number} lookaheadHours - How many hours ahead to fetch events
   * @returns {Promise<Array>} Array of calendar events
   */
  async fetchUpcomingEvents(lookaheadHours = 4) {
    // Use mock data if mock mode is enabled
    if (this.mockMode) {
      console.log('📋 Using mock calendar data');
      if (typeof window !== 'undefined' && window.MockDataService) {
        const mockEvents = await window.MockDataService.getParsedMockEvents();
        console.log('Mock events:', mockEvents);
        return mockEvents;
      } else {
        console.error('MockDataService not loaded');
        return [];
      }
    }

    await this.ensureAuthenticated();

    const now = new Date();
    const timeMin = now.toISOString();

    const futureTime = new Date(now.getTime() + (lookaheadHours * 60 * 60 * 1000));
    const timeMax = futureTime.toISOString();

    console.log('Fetching events from', timeMin, 'to', timeMax);

    const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
      `timeMin=${encodeURIComponent(timeMin)}&` +
      `timeMax=${encodeURIComponent(timeMax)}&` +
      `singleEvents=true&` +
      `orderBy=startTime&` +
      `maxResults=20`;

    try {
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Calendar API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Raw calendar data:', data);
      console.log('Number of items from API:', data.items ? data.items.length : 0);

      const parsed = this.parseEvents(data.items || []);
      console.log('Parsed events (with location):', parsed);

      return parsed;
    } catch (error) {
      console.error('Error fetching calendar events:', error);
      throw error;
    }
  }

  /**
   * Parse raw calendar events into our format
   * @param {Array} rawEvents - Events from Google Calendar API
   * @returns {Array} Parsed events with location data
   */
  parseEvents(rawEvents) {
    return rawEvents
      .filter(event => {
        // Only include events with a location and start time
        return event.location && (event.start.dateTime || event.start.date);
      })
      .map(event => {
        const startTime = event.start.dateTime || event.start.date;
        const endTime = event.end.dateTime || event.end.date;

        return {
          id: event.id,
          title: event.summary || 'Untitled Event',
          location: event.location,
          description: event.description || '',
          startTime: new Date(startTime),
          endTime: new Date(endTime),
          isAllDay: !event.start.dateTime,
          rawEvent: event
        };
      })
      .sort((a, b) => a.startTime - b.startTime);
  }

  /**
   * Get the next upcoming event
   * @returns {Promise<Object|null>} Next event or null
   */
  async getNextEvent() {
    const events = await this.fetchUpcomingEvents(24); // Look 24 hours ahead
    return events.length > 0 ? events[0] : null;
  }

  /**
   * Get all events happening today
   * @returns {Promise<Array>} Events for today
   */
  async getTodayEvents() {
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    const events = await this.fetchUpcomingEvents(24);

    return events.filter(event => {
      return event.startTime >= now && event.startTime <= endOfDay;
    });
  }

  /**
   * Find events by location (useful for finding all classes in a specific building)
   * @param {string} locationQuery - Location to search for
   * @returns {Promise<Array>} Matching events
   */
  async findEventsByLocation(locationQuery) {
    const events = await this.fetchUpcomingEvents(24 * 7); // Look 7 days ahead
    const query = locationQuery.toLowerCase();

    return events.filter(event =>
      event.location.toLowerCase().includes(query)
    );
  }

  /**
   * Revoke the current authentication token (logout)
   * @returns {Promise<void>}
   */
  async revokeAuth() {
    return new Promise((resolve, reject) => {
      if (!this.accessToken) {
        resolve();
        return;
      }

      chrome.runtime.sendMessage(
        { action: 'removeAuthToken', token: this.accessToken },
        (response) => {
          this.accessToken = null;
          this.tokenExpiry = null;
          console.log('Authentication token revoked');
          resolve();
        }
      );
    });
  }
}

// Create singleton instance
const calendarService = new CalendarService();

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.CalendarService = calendarService;
}
