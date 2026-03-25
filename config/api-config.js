/**
 * API Configuration File
 *
 * INSTRUCTIONS:
 * Replace the placeholder values below with your actual API keys and credentials.
 *
 * Required APIs:
 * 1. Google Maps API - Get it from: https://console.cloud.google.com/google/maps-apis
 * 2. Vertex AI API - Set up from: https://console.cloud.google.com/vertex-ai
 * 3. Google Calendar OAuth - Configure at: https://console.cloud.google.com/apis/credentials
 */

const API_CONFIG = {
  // ============================================
  // GOOGLE MAPS API
  // ============================================
  // Get your API key from: https://console.cloud.google.com/google/maps-apis
  // Enable: Maps JavaScript API, Directions API, Distance Matrix API
  GOOGLE_MAPS_API_KEY: 'AIzaSyC36Z86KdTZh4mTxdrMNkt274QfosUA__Y',


  // ============================================
  // GEMINI AI API CONFIGURATION
  // ============================================
  // Your Gemini API Key from: https://aistudio.google.com/app/apikey
  VERTEX_AI_API_KEY: 'AIzaSyC08zh9GoUSmAOKVQROPJGCgedSv6vadUY',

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
  GOOGLE_CLIENT_ID: '429243991629-9h96tpkmqa8d9iqsibsipnt9bi9jiq6r.apps.googleusercontent.com',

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

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = API_CONFIG;
}
