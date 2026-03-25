# Class Navigation AI - Setup Guide

Welcome! This guide will help you set up your agentic AI system for campus class navigation.

## Overview

This system uses:
- **Google Calendar API** - Fetch your class schedule
- **Google Maps API** - Calculate walking time between locations
- **Vertex AI (Gemini)** - Make intelligent decisions about when to notify you
- **Chrome Extension** - Run everything in your browser sidebar

---

## Step 1: Get Your API Keys

### 1.1 Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable these APIs:
   - Maps JavaScript API
   - Directions API
   - Distance Matrix API
   - Geocoding API
4. Go to **Credentials** → **Create Credentials** → **API Key**
5. Copy your API key (it will look like: `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`)

### 1.2 Vertex AI API Key

1. In the same Google Cloud project
2. Enable **Generative Language API** (for Gemini)
3. Go to **APIs & Services** → **Credentials**
4. Create an API key or use the same one from Maps
5. Note your **Project ID** (found in project settings)

### 1.3 Google Calendar OAuth

1. Still in Google Cloud Console
2. Enable **Google Calendar API**
3. Go to **Credentials** → **Create Credentials** → **OAuth client ID**
4. Choose **Chrome Extension** as application type
5. Add your extension ID (we'll get this later)
6. Copy the **Client ID** (looks like: `XXXXXXXXX.apps.googleusercontent.com`)

---

## Step 2: Configure API Keys

Open this file: **`config/api-config.js`**

Replace the placeholder values:

```javascript
// GOOGLE MAPS API
GOOGLE_MAPS_API_KEY: 'YOUR_GOOGLE_MAPS_API_KEY_HERE',

// VERTEX AI CONFIGURATION
VERTEX_AI_PROJECT_ID: 'YOUR_GCP_PROJECT_ID_HERE',
VERTEX_AI_MODEL: 'gemini-1.5-pro',
VERTEX_AI_API_KEY: 'YOUR_API_KEY_HERE',

// GOOGLE CALENDAR OAUTH
GOOGLE_CLIENT_ID: 'YOUR_CLIENT_ID.apps.googleusercontent.com',
```

**Where to paste your keys:**
1. Open `config/api-config.js` in a text editor
2. Find each line with `PASTE_YOUR_...`
3. Replace with your actual API key (keep the quotes!)
4. Save the file

---

## Step 3: Install the Chrome Extension

### 3.1 Load the Extension

1. Open Chrome and go to: `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right)
3. Click **Load unpacked**
4. Select the `chrome-sidebar` folder
5. The extension should now appear in your extensions list

### 3.2 Get Extension ID

1. After loading, you'll see an extension ID (looks like: `abcdefghijklmnopqrstuvwxyz123456`)
2. Copy this ID

### 3.3 Update OAuth Settings

1. Go back to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **Credentials**
3. Edit your OAuth client ID
4. Under "Authorized JavaScript origins", add: `chrome-extension://YOUR_EXTENSION_ID`
5. Save

### 3.4 Update manifest.json

Open `manifest.json` and update line 13:

```json
"client_id": "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com",
```

Paste your actual Google Client ID here.

---

## Step 4: Grant Permissions

When you first use the extension:

1. Click the extension icon to open the sidebar
2. Navigate to the **Classes** tab (graduation cap icon)
3. Click **Sync Calendar**
4. You'll be prompted to:
   - Grant location access
   - Sign in to Google
   - Allow calendar access

Accept all permissions.

---

## Step 5: Configure Settings

In the **Classes** view:

1. **Buffer Time**: How many extra minutes before class (default: 5)
2. **Check Interval**: How often to check for classes (default: 5 min)
3. Click **Save Settings**

---

## Step 6: Start the Agent

1. In the **Classes** tab
2. Click the **Start** button
3. The agent will now:
   - Monitor your Google Calendar
   - Track your location on campus
   - Calculate walking times
   - Send notifications when it's time to leave

---

## How It Works

### The AI Decision Process

For each upcoming class:

1. **Fetch Event** - Gets class details from your calendar
2. **Get Location** - Determines your current campus position
3. **Calculate Route** - Uses Google Maps for accurate walking time
4. **AI Analysis** - Vertex AI considers:
   - Your walking speed patterns
   - Campus delays (stairs, crowds)
   - Your punctuality history
   - Weather conditions (future)
5. **Smart Notification** - Sends alert at optimal departure time

### Notification Example

```
🎓 Time to Leave for Class!

Computer Science 101
📍 Engineering Building Room 204
🕐 Starts at 10:00 AM
🚶 8 min walk

[Already Left]  [Snooze 5 min]
```

---

## Testing the System

### Test Your Location

1. Go to **Classes** tab
2. Click **Test Current Location**
3. Should show your latitude/longitude

### Manual Class Check

1. Click **Manual Class Check**
2. Check the browser console (F12) for detailed logs
3. Verify it finds your calendar events

### Add Test Event

Create a Google Calendar event:
- Title: "Test Class"
- Location: Any building on campus
- Time: 30 minutes from now

The agent should notify you ~15 minutes before.

---

## Troubleshooting

### "Error: API key not set"
- Check that you pasted keys in `config/api-config.js`
- Make sure you saved the file
- Reload the extension

### "Calendar sync failed"
- Verify Google Calendar API is enabled
- Check OAuth client ID is correct in manifest.json
- Try signing out and signing in again

### "Location unavailable"
- Allow location access in browser settings
- Make sure you're on campus (for testing, any location works)

### "No upcoming classes"
- Make sure calendar events have a **location** field
- Check that events are within the next 4 hours
- Verify calendar is set to your primary Google account

### Agent not sending notifications
- Ensure the agent is started (green "Running" status)
- Check notification permissions in Chrome settings
- Verify buffer time settings are reasonable

---

## Tips for Best Results

### Calendar Event Format

Create events like this:
```
Title: CS 101 - Data Structures
Location: Engineering Building Room 204
Time: 10:00 AM - 11:30 AM
```

The location should be specific enough for Google Maps to find.

### Campus Building Mapping

For better accuracy, you can add building coordinates in `config/campus-locations.js` (create this file):

```javascript
const CAMPUS_BUILDINGS = {
  'Engineering Building': { lat: 37.8719, lng: -122.2585 },
  'Student Center': { lat: 37.8720, lng: -122.2595 },
  // Add more buildings...
};
```

### Learning Over Time

The AI learns your patterns:
- How fast you typically walk
- Which locations you're often late to
- Your preferred buffer time

After ~10 classes, it will optimize notifications for you.

---

## Privacy & Data

- **All data stays local** in your browser
- Location is only used for calculating walking time
- Calendar events are fetched but not stored permanently
- No data is sent to external servers except:
  - Google Maps (for directions)
  - Vertex AI (for decision-making)
  - Google Calendar (to fetch events)

---

## Advanced Configuration

### Adjust Campus Delay Factor

In `config/api-config.js`:

```javascript
CAMPUS_DELAY_FACTOR: 0.15,  // 15% extra time for stairs, crowds, etc.
```

Increase if you're often cutting it close.

### Change AI Model

```javascript
VERTEX_AI_MODEL: 'gemini-1.5-pro',  // Or 'gemini-pro'
```

Pro version is more accurate but costs more.

### Custom Notification Messages

Edit `services/vertex-ai-service.js` to customize AI prompts.

---

## Cost Estimate

Based on typical usage (5 classes/day):

- **Google Maps API**: ~$0.02/day (50 requests)
- **Vertex AI**: ~$0.10/day (20 AI calls)
- **Google Calendar**: Free

**Total: ~$3.60/month**

Google Cloud offers $300 free credit for new users.

---

## Need Help?

1. Check browser console (F12) for error messages
2. Review logs in the Classes tab
3. Make sure all APIs are enabled in Google Cloud Console
4. Verify API keys are correct and have no extra spaces

---

## What's Next?

Once it's working, the agent will:
- ✅ Run automatically in the background
- ✅ Send notifications when you need to leave
- ✅ Learn your walking patterns
- ✅ Optimize buffer times
- ✅ Keep you on time for every class!

Enjoy never being late again! 🎓
