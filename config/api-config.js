/**
 * API Configuration File
 *
 * Sensitive values are loaded from `.env` at runtime:
 * - GOOGLE_MAPS_API_KEY
 * - VERTEX_AI_API_KEY
 * - GOOGLE_CLIENT_ID (optional, used if you want to keep OAuth client ID out of source)
 */

const API_CONFIG = {
  // ============================================
  // GOOGLE MAPS API
  // ============================================
  // Get your API key from: https://console.cloud.google.com/google/maps-apis
  // Enable: Maps JavaScript API, Directions API, Distance Matrix API
  GOOGLE_MAPS_API_KEY: '',


  // ============================================
  // GEMINI AI API CONFIGURATION
  // ============================================
  // Your Gemini API Key from: https://aistudio.google.com/app/apikey
  VERTEX_AI_API_KEY: '',

  // Model to use (gemini-pro, gemini-1.5-pro, gemini-2.0-flash-exp, gemini-2.5-pro)
  VERTEX_AI_MODEL: 'gemini-2.5-pro',

  // Project ID - NOT NEEDED for Gemini API (only for Vertex AI)
  // Leave as empty string if using Gemini API from AI Studio
  VERTEX_AI_PROJECT_ID: '',

  // These are not used with Gemini API (only legacy Vertex AI)
  VERTEX_AI_LOCATION: 'us-central1',
  VERTEX_AI_ENDPOINT: 'https://us-central1-aiplatform.googleapis.com',


  // ============================================
  // GOOGLE CALENDAR OAUTH
  // ============================================
  // These values should also be added to manifest.json oauth2 section
  // Get from: https://console.cloud.google.com/apis/credentials
  GOOGLE_CLIENT_ID: '',

  // Calendar API scope (already set, don't change)
  CALENDAR_SCOPE: 'https://www.googleapis.com/auth/calendar.readonly',


  // ============================================
  // AGENT SETTINGS
  // ============================================
  // How often to check for upcoming classes (in minutes)
  CHECK_INTERVAL_MINUTES: 5,

  // Default buffer time before class (in minutes)
  DEFAULT_BUFFER_TIME: 5,

  // How far ahead to look for classes (in hours)
  LOOKAHEAD_HOURS: 24,

  // Minimum time before class to send notification (in minutes)
  // Won't notify if class is less than this many minutes away
  MIN_NOTIFICATION_TIME: 3,

  // Maximum time before class to send notification (in minutes)
  // Won't notify if class is more than this many minutes away
  MAX_NOTIFICATION_TIME: 30,


  // ============================================
  // CAMPUS SETTINGS
  // ============================================
  // Average walking speed on campus (meters per minute)
  // Default: 80 m/min (about 3 mph, typical walking pace)
  AVERAGE_WALKING_SPEED: 80,

  // Add extra time for stairs, crowds, etc. (percentage)
  // 0.15 = add 15% extra time
  CAMPUS_DELAY_FACTOR: 0.15,
};

/**
 * Parse simple KEY=VALUE lines from a .env file.
 * Supports optional quotes and ignores blank/comment lines.
 * @param {string} envText
 * @returns {Object}
 */
function parseEnvText(envText) {
  const result = {};

  envText.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      return;
    }

    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) {
      return;
    }

    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();

    // Remove wrapping single or double quotes.
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    result[key] = value;
  });

  return result;
}

/**
 * Load .env values and apply supported keys to API_CONFIG.
 * Chrome extension pages can fetch packaged files through runtime.getURL.
 */
async function loadEnvConfig() {
  try {
    if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.getURL) {
      return;
    }

    const response = await fetch(chrome.runtime.getURL('.env'));
    if (!response.ok) {
      return;
    }

    const envText = await response.text();
    const env = parseEnvText(envText);

    API_CONFIG.GOOGLE_MAPS_API_KEY = env.GOOGLE_MAPS_API_KEY || API_CONFIG.GOOGLE_MAPS_API_KEY;
    API_CONFIG.VERTEX_AI_API_KEY = env.VERTEX_AI_API_KEY || API_CONFIG.VERTEX_AI_API_KEY;
    API_CONFIG.GOOGLE_CLIENT_ID = env.GOOGLE_CLIENT_ID || API_CONFIG.GOOGLE_CLIENT_ID;
  } catch (error) {
    console.warn('Could not load .env config file:', error);
  }
}

loadEnvConfig();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = API_CONFIG;
}
