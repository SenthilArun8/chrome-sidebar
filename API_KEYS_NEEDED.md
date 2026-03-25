# API Keys Needed - Quick Reference

## Where to Paste Your API Keys

Open this file: **`config/api-config.js`**

---

## ✅ COMPLETED

- [x] **Google Maps API Key** - Already added!

---

## ⚠️ STILL NEEDED

### 1. Vertex AI Configuration

Find these lines in `config/api-config.js` and replace:

**Line 26:**
```javascript
VERTEX_AI_PROJECT_ID: 'PASTE_YOUR_GCP_PROJECT_ID_HERE',
```
👉 Replace with your Google Cloud Project ID (e.g., 'my-campus-ai-123456')

**Line 35:**
```javascript
VERTEX_AI_API_KEY: 'PASTE_YOUR_VERTEX_AI_API_KEY_HERE',
```
👉 Replace with your Gemini API key (starts with 'AIza...')

---

### 2. Google Calendar OAuth

**Line 43:**
```javascript
GOOGLE_CLIENT_ID: 'PASTE_YOUR_CLIENT_ID.apps.googleusercontent.com',
```
👉 Replace with your OAuth Client ID

**Also update `manifest.json` line 13:**
```json
"client_id": "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com",
```
👉 Use the same Client ID

---

## How to Get These Keys

### Vertex AI API Key
1. Go to: https://aistudio.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key (starts with AIza...)

### Project ID
1. Go to: https://console.cloud.google.com/
2. Look at the top of the page - your project name is shown
3. Click the project dropdown - the ID is shown in parentheses

### OAuth Client ID
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click "Create Credentials" → "OAuth client ID"
3. Application type: "Chrome Extension"
4. Copy the Client ID

---

## Quick Test

After pasting all keys:

1. Reload the Chrome extension
2. Open the sidebar
3. Go to "Classes" tab
4. Click "Test Current Location" - should show your coordinates
5. Click "Sync Calendar" - should ask for Google sign-in

---

## Current Status

```
✅ Google Maps API Key - DONE
⚠️  Vertex AI Project ID - NEEDED
⚠️  Vertex AI API Key - NEEDED
⚠️  Google OAuth Client ID - NEEDED
```

Once you have all keys, you're ready to go! 🚀
