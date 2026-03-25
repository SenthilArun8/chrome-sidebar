# Class Navigation AI - Project Overview

## What This System Does

An intelligent Chrome extension that monitors your class schedule and notifies you exactly when to leave your current location to arrive on time. Uses AI to learn your walking patterns and optimize departure times.

---

## File Structure

```
chrome-sidebar/
│
├── 📋 Documentation
│   ├── QUICK_START.md         ← Start here! (5 min setup)
│   ├── API_KEYS_NEEDED.md     ← Which keys you need
│   ├── SETUP_GUIDE.md         ← Detailed setup instructions
│   ├── PROJECT_OVERVIEW.md    ← This file
│   ├── README.md              ← Original task manager docs
│   └── INSTALLATION.md        ← Extension installation
│
├── ⚙️ Configuration
│   ├── manifest.json          ← Chrome extension config
│   └── config/
│       └── api-config.js      ← **PASTE YOUR API KEYS HERE**
│
├── 🧠 AI Agent Core
│   └── ai/
│       └── agent-core.js      ← Main orchestration logic
│
├── 🔌 Services (Integrations)
│   └── services/
│       ├── calendar-service.js      ← Google Calendar integration
│       ├── location-service.js      ← Geolocation tracking
│       ├── maps-service.js          ← Google Maps directions
│       ├── vertex-ai-service.js     ← Gemini AI decisions
│       └── notification-service.js  ← Chrome notifications
│
├── 🎨 User Interface
│   ├── sidebar.html           ← Main UI structure
│   ├── sidebar.js             ← UI logic + task manager
│   └── styles.css             ← Styling
│
├── 🔄 Background Service
│   └── background.js          ← Runs when extension is active
│
└── 🎨 Icons
    └── icons/                 ← Extension icons (16-128px)
```

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Chrome Extension                        │
│  ┌────────────┐  ┌─────────────┐  ┌──────────────────┐     │
│  │  Sidebar   │  │ Background  │  │  Notifications   │     │
│  │    UI      │  │   Worker    │  │                  │     │
│  └────────────┘  └─────────────┘  └──────────────────┘     │
└───────────────────────┬─────────────────────────────────────┘
                        │
            ┌───────────┴────────────┐
            │                        │
┌───────────▼──────────┐  ┌──────────▼───────────┐
│   Agent Core         │  │   Services Layer     │
│  (Decision Making)   │  │                      │
│                      │  │  • Calendar          │
│  • Check schedule    │  │  • Location          │
│  • Get location      │  │  • Maps              │
│  • Calculate time    │  │  • Vertex AI         │
│  • Decide notify     │  │  • Notifications     │
└──────────────────────┘  └──────────────────────┘
            │                        │
            │                        │
            └────────────┬───────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
┌───────▼────┐  ┌────────▼────┐  ┌──────▼────────┐
│  Google    │  │   Google    │  │  Vertex AI    │
│  Calendar  │  │    Maps     │  │   (Gemini)    │
│    API     │  │     API     │  │               │
└────────────┘  └─────────────┘  └───────────────┘
```

---

## How It Works - Step by Step

### 1. **Initialization** (When you start the agent)
- Loads your API configuration
- Authenticates with Google Calendar
- Starts location tracking
- Sets up periodic checks (every 5 minutes)

### 2. **Monitoring Loop** (Runs continuously)
```javascript
Every 5 minutes:
  → Fetch upcoming classes from Google Calendar
  → Get your current location
  → For each upcoming class:
      • Calculate walking time using Google Maps
      • Build context (time until class, location, history)
      • Ask Gemini AI: "Should I notify now?"
      • If yes, send departure notification
```

### 3. **AI Decision Making** (Vertex AI)
The AI considers:
- Current time vs class start time
- Calculated walking distance
- Your historical walking speed
- Campus-specific delays (stairs, crowds)
- Your punctuality patterns
- Buffer time preference

Returns:
- Should notify now? (yes/no)
- Recommended departure time
- Custom notification message
- Confidence level

### 4. **Notification**
Sends Chrome notification:
```
🎓 Time to Leave for Class!

Computer Science 101
📍 Engineering Building Room 204
🕐 Starts at 10:00 AM
🚶 8 min walk

[Already Left]  [Snooze 5 min]
```

### 5. **Learning** (Over time)
Tracks:
- Actual vs estimated walking times
- Times you were late vs on time
- Problem locations (where you're often late)
- Optimal buffer times

Adjusts future notifications based on your patterns.

---

## Key Components Explained

### Agent Core (`ai/agent-core.js`)
The brain of the system. Orchestrates all services and makes high-level decisions.

**Main Methods:**
- `initialize()` - Set up with API keys
- `start()` - Begin monitoring
- `checkUpcomingClasses()` - Main monitoring loop
- `processUpcomingClass()` - Handle individual class
- `recordArrival()` - Learn from outcomes

### Calendar Service (`services/calendar-service.js`)
Handles Google Calendar integration.

**Key Functions:**
- `authenticate()` - OAuth login
- `fetchUpcomingEvents()` - Get classes for next N hours
- `getNextEvent()` - Find next class

### Location Service (`services/location-service.js`)
Manages geolocation tracking.

**Features:**
- Continuous location updates
- Caching (don't re-fetch constantly)
- Distance calculations
- Movement detection

### Maps Service (`services/maps-service.js`)
Google Maps integration for travel time.

**Capabilities:**
- Walking time calculation
- Multiple destination support
- Geocoding addresses
- Campus delay adjustments

### Vertex AI Service (`services/vertex-ai-service.js`)
Gemini AI for intelligent decisions.

**What it does:**
- Analyzes notification timing
- Generates custom messages
- Optimizes buffer times
- Learns from patterns

### Notification Service (`services/notification-service.js`)
Chrome notifications management.

**Features:**
- Departure alerts
- Late warnings
- Snooze functionality
- Notification history

---

## Data Flow Example

**Scenario:** You're in the library. CS 101 starts in 15 minutes in Engineering Building.

```
1. Agent checks calendar
   → Found: CS 101 @ Engineering Bldg, starts 10:00 AM

2. Gets current location
   → You're at: Library (37.8719°N, 122.2585°W)

3. Asks Google Maps
   → Walking time: 8 minutes

4. Adds campus delay (+15%)
   → Adjusted time: 9 minutes

5. Builds AI context
   {
     timeUntilClass: 15 min,
     walkingTime: 9 min,
     bufferTime: 5 min,
     userHistory: "Usually on time, walks at 80m/min"
   }

6. Asks Gemini AI
   → Decision: "Notify in 1 minute" (15 - 9 - 5 = 1)
   → Confidence: 85%

7. Waits 1 minute, then sends notification
   "Time to head to CS 101! 9 min walk"
```

---

## Configuration Options

In `config/api-config.js`:

```javascript
CHECK_INTERVAL_MINUTES: 5,        // How often to check
DEFAULT_BUFFER_TIME: 5,            // Extra cushion (minutes)
LOOKAHEAD_HOURS: 4,                // How far ahead to check
MIN_NOTIFICATION_TIME: 3,          // Don't notify if <3 min left
MAX_NOTIFICATION_TIME: 30,         // Don't notify if >30 min left
AVERAGE_WALKING_SPEED: 80,         // Meters per minute
CAMPUS_DELAY_FACTOR: 0.15,         // Add 15% for obstacles
```

---

## API Usage & Costs

**Per Day (5 classes):**
- Google Calendar: ~10 API calls (FREE)
- Google Maps: ~50 API calls (~$0.02)
- Vertex AI: ~20 AI calls (~$0.10)

**Monthly: ~$3.60**

Google Cloud gives $300 free credit for new users.

---

## Privacy & Security

**What data is collected:**
- Your calendar events (only with locations)
- Your location (only when app is active)
- Notification history (last 50)
- Walking patterns (anonymous)

**What's NOT collected:**
- Your actual routes taken
- Exact home/dorm location
- Personal information
- Calendar events without locations

**Where data goes:**
- Browser local storage (encrypted)
- Google Maps (coordinates only for directions)
- Vertex AI (anonymized context for decisions)

**What's never shared:**
- Your data never leaves Google services
- No third-party analytics
- No data sold or shared
- All processing is real-time (not stored on servers)

---

## Extending the System

### Add Custom Campus Buildings

Create `config/campus-locations.js`:

```javascript
const CAMPUS_BUILDINGS = {
  'Engineering': { lat: 37.8719, lng: -122.2585 },
  'Student Center': { lat: 37.8720, lng: -122.2595 },
  'Library': { lat: 37.8718, lng: -122.2580 }
};
```

### Customize AI Prompts

Edit `services/vertex-ai-service.js`:

```javascript
buildNotificationPrompt(context) {
  return `You are my campus assistant...
    [Customize the prompt here]
  `;
}
```

### Add Weather Integration

In `ai/agent-core.js`, add weather API:

```javascript
const weather = await fetch(`weather-api-url`);
context.weather = weather.raining ? 'Add 2 min for rain' : 'Clear';
```

---

## Debugging

**Enable detailed logging:**

Open browser console (F12) and look for:
- `"Agent initialized"` - Setup successful
- `"Checking for upcoming classes..."` - Monitoring loop
- `"Travel time to X: Y min"` - Maps calculation
- `"AI Decision: ..."` - What Gemini decided

**Common issues:**

| Error | Cause | Fix |
|-------|-------|-----|
| "API key not set" | Keys missing | Check `config/api-config.js` |
| "Calendar sync failed" | OAuth issue | Re-authenticate |
| "Location unavailable" | Permission denied | Allow location in Chrome |
| No notifications | Agent not started | Click "Start" in Classes tab |

---

## Development Roadmap

**Current Features:**
- ✅ Google Calendar integration
- ✅ Real-time location tracking
- ✅ Google Maps travel time
- ✅ AI-powered notifications
- ✅ Pattern learning

**Future Enhancements:**
- [ ] Weather-aware timing
- [ ] Traffic conditions
- [ ] Multi-campus support
- [ ] Group study coordination
- [ ] Bike/transit routing options
- [ ] Class attendance tracking
- [ ] Study time recommendations

---

## Tech Stack

**Frontend:**
- Vanilla JavaScript (ES6+)
- Chrome Extensions API
- HTML5 Geolocation

**APIs:**
- Google Calendar API v3
- Google Maps Directions API
- Google Gemini (Vertex AI)
- Chrome Notifications API

**Architecture:**
- Service-oriented design
- Singleton pattern for services
- Event-driven notifications
- Background service workers

---

## Credits

Built with:
- Chrome Extensions Manifest V3
- Google Cloud Platform
- Vertex AI (Gemini 1.5 Pro)

---

## Support

**Need help?**
1. Check [SETUP_GUIDE.md](SETUP_GUIDE.md)
2. See [QUICK_START.md](QUICK_START.md)
3. Review browser console errors (F12)
4. Verify all API keys are correct

**Everything working?**
Enjoy never being late to class again! 🎓🎉
