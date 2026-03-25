# Quick Start Guide - 5 Minutes to Setup

## Step 1: Get API Keys (3 minutes)

### Vertex AI / Gemini API Key
1. Visit: https://aistudio.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key

### Google Cloud Project ID
1. The website above shows your project name
2. Note the project ID (or create a new project)

### Google OAuth for Calendar
1. Visit: https://console.cloud.google.com/apis/credentials
2. Enable "Google Calendar API" first
3. Create Credentials → OAuth client ID → Chrome Extension
4. Copy the Client ID

---

## Step 2: Paste Your Keys (1 minute)

Open **[config/api-config.js](config/api-config.js)**

Find and replace these 3 lines:

```javascript
Line 26: VERTEX_AI_PROJECT_ID: 'your-project-id-here',
Line 35: VERTEX_AI_API_KEY: 'AIza...',
Line 43: GOOGLE_CLIENT_ID: 'xxxxx.apps.googleusercontent.com',
```

**Also update [manifest.json](manifest.json) line 13** with the same Client ID.

---

## Step 3: Load Extension (1 minute)

1. Open Chrome: `chrome://extensions/`
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select the `chrome-sidebar` folder
5. Click the extension icon to open sidebar

---

## Step 4: Test It

1. Click "Classes" tab (graduation cap icon)
2. Click "Sync Calendar" → Sign in to Google
3. Click "Test Current Location" → Should show coordinates
4. Click "Start" to activate the agent

---

## Step 5: Add a Test Event

In Google Calendar, create:
- **Title**: Test Class
- **Location**: Any campus building or address
- **Time**: 30 minutes from now

The agent should notify you when to leave!

---

## What You've Built

You now have an AI agent that:
- ✅ Monitors your Google Calendar
- ✅ Tracks your campus location
- ✅ Calculates walking time via Google Maps
- ✅ Uses Gemini AI to decide when to notify you
- ✅ Learns your patterns over time
- ✅ Sends smart departure notifications

---

## Troubleshooting

**"Error loading config"**
→ Make sure you saved `config/api-config.js` after pasting keys

**"Calendar sync failed"**
→ Check that Google Calendar API is enabled in Cloud Console

**"Location unavailable"**
→ Allow location access when Chrome asks

**Need more help?**
→ See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed instructions

---

## Files You Modified

- [config/api-config.js](config/api-config.js) - Added your API keys
- [manifest.json](manifest.json) - Added OAuth Client ID

That's it! You're all set. 🎓🚀
