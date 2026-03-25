/**
 * Mock Data Service
 * Provides test event datasets for the Class Navigator AI
 */

class MockDataService {
  constructor() {
    this.currentScenario = 'urgent-class';
  }

  /**
   * Get all available test scenarios
   * @returns {Object} Map of scenario IDs to descriptions
   */
  getAvailableScenarios() {
    return {
      'urgent-class': 'Urgent Class (needs to leave now)',
      'class-30min': 'Class in 30 minutes',
      'class-far-away': 'Class far away (20+ min)',
      'back-to-back': 'Back-to-back classes',
      'already-late': 'Class already started',
      'multiple-upcoming': 'Multiple classes today',
      'all-day-event': 'All-day event',
      'close-by-class': 'Class nearby (5 min)',
      'complex-schedule': 'Complex schedule with gaps',
      'custom': 'Custom scenario'
    };
  }

  /**
   * Set the current test scenario
   * @param {string} scenarioId - The scenario to use
   */
  setScenario(scenarioId) {
    this.currentScenario = scenarioId;
    console.log(`Mock data scenario set to: ${scenarioId}`);
  }

  /**
   * Get the current scenario ID
   * @returns {string}
   */
  getCurrentScenario() {
    return this.currentScenario;
  }

  /**
   * Generate mock events based on the current scenario
   * @returns {Array} Array of mock calendar events
   */
  generateMockEvents() {
    const now = new Date();

    switch(this.currentScenario) {
      case 'urgent-class':
        return this.createUrgentClassScenario(now);

      case 'class-30min':
        return this.createClass30MinScenario(now);

      case 'class-far-away':
        return this.createFarAwayClassScenario(now);

      case 'back-to-back':
        return this.createBackToBackScenario(now);

      case 'already-late':
        return this.createAlreadyLateScenario(now);

      case 'multiple-upcoming':
        return this.createMultipleUpcomingScenario(now);

      case 'all-day-event':
        return this.createAllDayEventScenario(now);

      case 'close-by-class':
        return this.createCloseByClassScenario(now);

      case 'complex-schedule':
        return this.createComplexScheduleScenario(now);

      case 'custom':
        return this.loadCustomScenario();

      default:
        console.warn(`Unknown scenario: ${this.currentScenario}, using urgent-class`);
        return this.createUrgentClassScenario(now);
    }
  }

  /**
   * Urgent Class - Needs to leave immediately
   */
  createUrgentClassScenario(now) {
    const classStart = new Date(now.getTime() + 12 * 60 * 1000); // 12 minutes from now
    const classEnd = new Date(classStart.getTime() + 60 * 60 * 1000);

    return [{
      id: 'mock-urgent-1',
      summary: 'CS 101 - Data Structures',
      location: 'Engineering Building Room 204',
      description: 'Midterm exam - must not be late!',
      start: { dateTime: classStart.toISOString() },
      end: { dateTime: classEnd.toISOString() }
    }];
  }

  /**
   * Class in 30 minutes - Comfortable time buffer
   */
  createClass30MinScenario(now) {
    const classStart = new Date(now.getTime() + 30 * 60 * 1000);
    const classEnd = new Date(classStart.getTime() + 90 * 60 * 1000);

    return [{
      id: 'mock-30min-1',
      summary: 'MATH 205 - Linear Algebra',
      location: 'Science Hall Room 101',
      description: 'Lecture on eigenvalues and eigenvectors',
      start: { dateTime: classStart.toISOString() },
      end: { dateTime: classEnd.toISOString() }
    }];
  }

  /**
   * Far Away Class - Requires significant travel time
   */
  createFarAwayClassScenario(now) {
    const classStart = new Date(now.getTime() + 40 * 60 * 1000);
    const classEnd = new Date(classStart.getTime() + 60 * 60 * 1000);

    return [{
      id: 'mock-far-1',
      summary: 'BIO 301 - Molecular Biology',
      location: 'Medical Center Auditorium',
      description: 'Guest lecture on CRISPR technology',
      start: { dateTime: classStart.toISOString() },
      end: { dateTime: classEnd.toISOString() }
    }];
  }

  /**
   * Back-to-back Classes - No break between classes
   */
  createBackToBackScenario(now) {
    const class1Start = new Date(now.getTime() + 15 * 60 * 1000);
    const class1End = new Date(class1Start.getTime() + 50 * 60 * 1000);
    const class2Start = new Date(class1End.getTime()); // Immediately after
    const class2End = new Date(class2Start.getTime() + 50 * 60 * 1000);

    return [
      {
        id: 'mock-b2b-1',
        summary: 'PHYS 202 - Mechanics',
        location: 'Physics Building Room 301',
        description: 'Lab session on projectile motion',
        start: { dateTime: class1Start.toISOString() },
        end: { dateTime: class1End.toISOString() }
      },
      {
        id: 'mock-b2b-2',
        summary: 'CHEM 201 - Organic Chemistry',
        location: 'Chemistry Lab Building Room 105',
        description: 'Lab work on synthesis reactions',
        start: { dateTime: class2Start.toISOString() },
        end: { dateTime: class2End.toISOString() }
      }
    ];
  }

  /**
   * Already Late - Class has already started
   */
  createAlreadyLateScenario(now) {
    const classStart = new Date(now.getTime() - 5 * 60 * 1000); // Started 5 min ago
    const classEnd = new Date(classStart.getTime() + 60 * 60 * 1000);

    return [{
      id: 'mock-late-1',
      summary: 'ECON 101 - Microeconomics',
      location: 'Business School Room 215',
      description: 'Quiz at the beginning of class',
      start: { dateTime: classStart.toISOString() },
      end: { dateTime: classEnd.toISOString() }
    }];
  }

  /**
   * Multiple Upcoming Classes - Full day schedule
   */
  createMultipleUpcomingScenario(now) {
    const class1Start = new Date(now.getTime() + 20 * 60 * 1000);
    const class1End = new Date(class1Start.getTime() + 60 * 60 * 1000);

    const class2Start = new Date(class1End.getTime() + 30 * 60 * 1000);
    const class2End = new Date(class2Start.getTime() + 90 * 60 * 1000);

    const class3Start = new Date(class2End.getTime() + 120 * 60 * 1000);
    const class3End = new Date(class3Start.getTime() + 60 * 60 * 1000);

    return [
      {
        id: 'mock-multi-1',
        summary: 'CS 201 - Algorithms',
        location: 'Computer Science Building Room 120',
        description: 'Dynamic programming lecture',
        start: { dateTime: class1Start.toISOString() },
        end: { dateTime: class1End.toISOString() }
      },
      {
        id: 'mock-multi-2',
        summary: 'ENG 304 - Technical Writing',
        location: 'Humanities Building Room 205',
        description: 'Workshop on documentation',
        start: { dateTime: class2Start.toISOString() },
        end: { dateTime: class2End.toISOString() }
      },
      {
        id: 'mock-multi-3',
        summary: 'STAT 301 - Probability Theory',
        location: 'Mathematics Building Room 410',
        description: 'Bayesian inference',
        start: { dateTime: class3Start.toISOString() },
        end: { dateTime: class3End.toISOString() }
      }
    ];
  }

  /**
   * All-Day Event - Conference or special event
   */
  createAllDayEventScenario(now) {
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return [{
      id: 'mock-allday-1',
      summary: 'Tech Conference 2024',
      location: 'Student Union Center',
      description: 'Annual technology conference with keynote speakers',
      start: { date: today.toISOString().split('T')[0] },
      end: { date: tomorrow.toISOString().split('T')[0] }
    }];
  }

  /**
   * Close By Class - Very short travel time
   */
  createCloseByClassScenario(now) {
    const classStart = new Date(now.getTime() + 15 * 60 * 1000);
    const classEnd = new Date(classStart.getTime() + 60 * 60 * 1000);

    return [{
      id: 'mock-close-1',
      summary: 'ART 201 - Digital Design',
      location: 'Library Room 102',
      description: 'Photoshop workshop',
      start: { dateTime: classStart.toISOString() },
      end: { dateTime: classEnd.toISOString() }
    }];
  }

  /**
   * Complex Schedule - Mix of urgent, far, and spaced classes
   */
  createComplexScheduleScenario(now) {
    const class1Start = new Date(now.getTime() + 10 * 60 * 1000); // Urgent
    const class1End = new Date(class1Start.getTime() + 50 * 60 * 1000);

    const class2Start = new Date(now.getTime() + 90 * 60 * 1000); // Later
    const class2End = new Date(class2Start.getTime() + 60 * 60 * 1000);

    const class3Start = new Date(now.getTime() + 180 * 60 * 1000); // Much later
    const class3End = new Date(class3Start.getTime() + 120 * 60 * 1000);

    return [
      {
        id: 'mock-complex-1',
        summary: 'PHY 101 - Physics Lab',
        location: 'Science Complex Building A Room 205',
        description: 'Must arrive on time for lab safety briefing',
        start: { dateTime: class1Start.toISOString() },
        end: { dateTime: class1End.toISOString() }
      },
      {
        id: 'mock-complex-2',
        summary: 'PSY 201 - Cognitive Psychology',
        location: 'Psychology Building Room 301',
        description: 'Research methods discussion',
        start: { dateTime: class2Start.toISOString() },
        end: { dateTime: class2End.toISOString() }
      },
      {
        id: 'mock-complex-3',
        summary: 'MUS 101 - Music Theory',
        location: 'Music Hall Concert Room',
        description: 'Performance practice session',
        start: { dateTime: class3Start.toISOString() },
        end: { dateTime: class3End.toISOString() }
      }
    ];
  }

  /**
   * Load custom scenario from storage
   */
  loadCustomScenario() {
    // Check if custom scenario is stored
    if (typeof chrome !== 'undefined' && chrome.storage) {
      return new Promise((resolve) => {
        chrome.storage.local.get(['customMockEvents'], (result) => {
          if (result.customMockEvents) {
            resolve(result.customMockEvents);
          } else {
            // Default custom scenario if none saved
            resolve(this.createClass30MinScenario(new Date()));
          }
        });
      });
    }
    return this.createClass30MinScenario(new Date());
  }

  /**
   * Save a custom scenario
   * @param {Array} events - Array of custom events
   */
  saveCustomScenario(events) {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.set({ customMockEvents: events }, () => {
        console.log('Custom mock scenario saved');
      });
    }
  }

  /**
   * Create a custom event (helper for building custom scenarios)
   * @param {Object} options - Event options
   * @returns {Object} Mock calendar event
   */
  createCustomEvent({
    id = `mock-custom-${Date.now()}`,
    title = 'Custom Event',
    location = 'Custom Location',
    description = '',
    startMinutesFromNow = 30,
    durationMinutes = 60,
    isAllDay = false
  }) {
    const now = new Date();
    const startTime = new Date(now.getTime() + startMinutesFromNow * 60 * 1000);
    const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);

    if (isAllDay) {
      return {
        id,
        summary: title,
        location,
        description,
        start: { date: startTime.toISOString().split('T')[0] },
        end: { date: endTime.toISOString().split('T')[0] }
      };
    }

    return {
      id,
      summary: title,
      location,
      description,
      start: { dateTime: startTime.toISOString() },
      end: { dateTime: endTime.toISOString() }
    };
  }

  /**
   * Get mock events in the parsed format (matching CalendarService output)
   * @returns {Array} Parsed mock events
   */
  getParsedMockEvents() {
    const rawEvents = this.generateMockEvents();

    // Handle async custom scenario
    if (rawEvents instanceof Promise) {
      return rawEvents.then(events => this.parseRawEvents(events));
    }

    return this.parseRawEvents(rawEvents);
  }

  /**
   * Parse raw mock events (same format as CalendarService.parseEvents)
   * @param {Array} rawEvents - Raw event objects
   * @returns {Array} Parsed events
   */
  parseRawEvents(rawEvents) {
    return rawEvents
      .filter(event => {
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
}

// Create singleton instance
const mockDataService = new MockDataService();

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.MockDataService = mockDataService;
}
