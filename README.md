# TaskFlow Sidebar - Chrome Extension with AI Class Navigator

A powerful Chrome sidebar extension that combines task management with an intelligent AI agent that helps you get to your classes on time.

## 🎯 Features

### 📋 Task Management
- Create, view, and delete tasks
- Categorize tasks (Work, Personal, Shopping, Health, Study)
- Set due dates with visual indicators
- Mark tasks as complete/incomplete
- Drag-and-drop reordering
- Overdue task indicators
- Built-in Pomodoro timer

### 🤖 AI Class Navigation Agent (NEW!)
- **Smart Calendar Integration**: Syncs with Google Calendar to track your class schedule
- **Location Awareness**: Uses real-time geolocation to know where you are on campus
- **Intelligent Travel Time**: Calculates walking time using Google Maps API
- **AI-Powered Notifications**: Uses Gemini AI to decide the optimal time to notify you
- **Pattern Learning**: Learns your walking speed and punctuality patterns over time
- **Campus Adjustments**: Accounts for stairs, crowds, and campus-specific delays

## 🚀 How It Works

The AI agent continuously:
1. Monitors your Google Calendar for upcoming classes
2. Tracks your current location on campus
3. Calculates walking time to your next class using Google Maps
4. Asks Gemini AI to analyze when you should leave
5. Sends you a notification at the perfect departure time

**Example Notification:**
```
🎓 Time to Leave for Class!

Computer Science 101
📍 Engineering Building Room 204
🕐 Starts at 10:00 AM
🚶 8 min walk

[Already Left]  [Snooze 5 min]
```

## 📦 Installation

### Quick Start

1. **Clone or download** this repository
2. **Configure API keys** (see Configuration section below)
3. **Load extension** in Chrome:
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `chrome-sidebar` folder
4. **Set up OAuth** and add yourself as a test user (see Setup Guide)

For detailed setup instructions, see **[QUICK_START.md](QUICK_START.md)**.

## ⚙️ Configuration

### Required API Keys

You'll need three API keys to use the AI Class Navigator:

1. **Google Maps API Key**
   - Get it from: https://console.cloud.google.com/google/maps-apis
   - Enable: Maps JavaScript API, Directions API, Distance Matrix API

2. **Gemini AI API Key**
   - Get it from: https://aistudio.google.com/app/apikey
   - Model used: Gemini 2.5 Pro

3. **Google Calendar OAuth**
   - Create OAuth credentials for Chrome Extension
   - Enable Google Calendar API
   - Add yourself as a test user

### Where to Add Keys

Open **`config/api-config.js`** and fill in:

```javascript
GOOGLE_MAPS_API_KEY: 'your-maps-api-key-here',
VERTEX_AI_API_KEY: 'your-gemini-api-key-here',
GOOGLE_CLIENT_ID: 'your-oauth-client-id.apps.googleusercontent.com',
```

Also update **`manifest.json`** line 19 with the same OAuth Client ID.

For complete setup instructions, see **[SETUP_GUIDE.md](SETUP_GUIDE.md)**.

## 📖 Documentation

- **[QUICK_START.md](QUICK_START.md)** - Get started in 5 minutes
- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Detailed setup instructions
- **[PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)** - Technical architecture and system design
- **[API_KEYS_NEEDED.md](API_KEYS_NEEDED.md)** - Quick reference for required API keys

## 🎨 User Interface

### Task Manager View (Home)
- Clean, glass-morphism design
- Categorized task lists
- Due date management
- Overdue task rescheduling

### Timer View
- Pomodoro-style countdown timer
- Customizable duration
- Start, pause, and reset controls

### Classes View (AI Navigator)
- **Agent Status**: Shows if the AI is actively monitoring
- **Upcoming Classes**: Displays events from your calendar with location and countdown
- **Settings**: Configure buffer time and check intervals
- **Test Features**: Manual location check and calendar sync

## 🧠 How the AI Agent Works

### Decision Process

For each upcoming class, the AI:

1. **Fetches** the event from Google Calendar
2. **Gets** your current GPS location
3. **Calculates** walking time via Google Maps (with campus delay factor)
4. **Analyzes** using Gemini AI:
   - Current time vs class start time
   - Estimated travel time
   - Your historical walking patterns
   - Your punctuality rate
   - Buffer time preferences
5. **Decides** the optimal notification time
6. **Sends** a Chrome notification when it's time to leave

### Learning Over Time

The agent tracks:
- How fast you typically walk
- Which locations you're often late to
- Optimal buffer times for you
- Your punctuality patterns

After ~10 classes, it automatically optimizes notifications based on your behavior.

## 🔒 Privacy & Data

- **All data stored locally** in Chrome's storage
- **No external servers** - everything runs in your browser
- **Location used only** for calculating walking time
- **Calendar events** fetched but not stored permanently
- **Data sent only to:**
  - Google Maps (for directions)
  - Gemini AI (for decision-making)
  - Google Calendar (to fetch events)

## 💰 Cost Estimate

Based on typical usage (5 classes/day):

- **Google Maps API**: ~$0.02/day (50 requests)
- **Gemini AI API**: ~$0.10/day (20 AI calls)
- **Google Calendar API**: Free

**Total: ~$3.60/month**

Google Cloud offers $300 free credit for new users.

## 🛠️ Tech Stack

**Frontend:**
- Vanilla JavaScript (ES6+)
- Chrome Extensions Manifest V3
- HTML5 Geolocation API

**APIs:**
- Google Calendar API v3
- Google Maps Directions API
- Google Gemini 2.5 Pro (Generative AI)
- Chrome Notifications API
- Chrome Identity API

**Architecture:**
- Service-oriented design
- Background service workers
- Event-driven notifications
- Singleton pattern for services

## 📂 File Structure

```
chrome-sidebar/
├── manifest.json              # Extension configuration
├── background.js              # Background service worker
├── sidebar.html               # Main UI
├── sidebar.js                 # UI logic & interactions
├── styles.css                 # Glass-morphism styling
├── config/
│   └── api-config.js         # API keys (YOU CONFIGURE THIS)
├── services/
│   ├── calendar-service.js   # Google Calendar integration
│   ├── location-service.js   # Geolocation tracking
│   ├── maps-service.js       # Google Maps integration
│   ├── vertex-ai-service.js  # Gemini AI integration
│   └── notification-service.js # Chrome notifications
├── ai/
│   └── agent-core.js         # Main AI agent orchestration
└── docs/
    ├── QUICK_START.md
    ├── SETUP_GUIDE.md
    └── PROJECT_OVERVIEW.md
```

## 🎓 Use Case

Perfect for university students who:
- Have classes in different buildings across campus
- Want to avoid being late
- Need accurate walking time estimates
- Want an AI assistant to manage their schedule
- Prefer proactive notifications over manual time tracking

## 🚧 Troubleshooting

**"Calendar sync failed"**
- Make sure Google Calendar API is enabled
- Verify OAuth Client ID is correct
- Check that you're added as a test user

**"Location unavailable"**
- Allow location access in Chrome settings
- Make sure you're using HTTPS or localhost

**"No classes showing"**
- Calendar events must have a **location** field
- Events must be within the lookahead window (default 24 hours)
- Check console (F12) for detailed logs

**AI not notifying**
- Make sure agent is "Running" (green status)
- Check that class is within notification window (3-30 min before)
- Verify Gemini API key is valid

For more help, see [SETUP_GUIDE.md](SETUP_GUIDE.md).

## 🔮 Future Enhancements

Planned features:
- Weather-aware timing (add extra time for rain/snow)
- Traffic conditions for driving routes
- Multi-campus support
- Bike and transit routing options
- Study time recommendations
- Group coordination (meet friends before class)
- Attendance tracking
- Task editing and subtasks

## 📝 License

MIT License - Feel free to modify and use for your own purposes!

## 🙏 Credits

Built with:
- Chrome Extensions API
- Google Cloud Platform
- Gemini 2.5 Pro AI
- Google Maps API
- Google Calendar API

Created as an intelligent productivity tool for students who want to be on time, every time.

---

**Never be late to class again!** 🎓⏰

For setup instructions, see **[QUICK_START.md](QUICK_START.md)** or **[SETUP_GUIDE.md](SETUP_GUIDE.md)**.
