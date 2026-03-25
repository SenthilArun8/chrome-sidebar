/**
 * Google Maps Service
 * Handles travel time calculation and directions
 */

class MapsService {
  constructor() {
    this.apiKey = null;
    this.initializeConfig();
  }

  /**
   * Initialize with API key from config
   */
  async initializeConfig() {
    // In a Chrome extension, we need to load the config
    // This will be set when the service is used
    try {
      const response = await fetch(chrome.runtime.getURL('config/api-config.js'));
      const text = await response.text();
      // Extract API key from the config file
      // For now, we'll set it via a method
    } catch (error) {
      console.error('Could not load config:', error);
    }
  }

  /**
   * Set API key manually
   * @param {string} apiKey
   */
  setApiKey(apiKey) {
    this.apiKey = apiKey;
  }

  /**
   * Calculate travel time between two locations
   * @param {Object} origin - {lat, lng} or address string
   * @param {Object} destination - {lat, lng} or address string
   * @param {string} mode - 'walking', 'driving', 'transit', 'bicycling'
   * @returns {Promise<Object>} Travel time and distance info
   */
  async calculateTravelTime(origin, destination, mode = 'walking') {
    if (!this.apiKey) {
      throw new Error('Google Maps API key not set. Please configure it in api-config.js');
    }

    const originStr = this.formatLocation(origin);
    const destStr = this.formatLocation(destination);

    const url = `https://maps.googleapis.com/maps/api/directions/json?` +
      `origin=${encodeURIComponent(originStr)}&` +
      `destination=${encodeURIComponent(destStr)}&` +
      `mode=${mode}&` +
      `key=${this.apiKey}`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Maps API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error(`Maps API returned status: ${data.status}`);
      }

      return this.parseDirectionsResponse(data);
    } catch (error) {
      console.error('Error calculating travel time:', error);
      throw error;
    }
  }

  /**
   * Calculate walking time specifically (most common for campus)
   * @param {Object} origin
   * @param {Object} destination
   * @returns {Promise<Object>}
   */
  async getWalkingTime(origin, destination) {
    return this.calculateTravelTime(origin, destination, 'walking');
  }

  /**
   * Calculate travel time using Distance Matrix API (faster for multiple destinations)
   * @param {Object} origin - {lat, lng}
   * @param {Array} destinations - Array of {lat, lng} objects
   * @param {string} mode - Travel mode
   * @returns {Promise<Array>} Array of travel time results
   */
  async calculateMultipleDestinations(origin, destinations, mode = 'walking') {
    if (!this.apiKey) {
      throw new Error('Google Maps API key not set');
    }

    const originStr = this.formatLocation(origin);
    const destStr = destinations.map(d => this.formatLocation(d)).join('|');

    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?` +
      `origins=${encodeURIComponent(originStr)}&` +
      `destinations=${encodeURIComponent(destStr)}&` +
      `mode=${mode}&` +
      `key=${this.apiKey}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error(`Distance Matrix API error: ${data.status}`);
      }

      return this.parseDistanceMatrixResponse(data);
    } catch (error) {
      console.error('Error calculating multiple destinations:', error);
      throw error;
    }
  }

  /**
   * Format location for API request
   * @param {Object|string} location
   * @returns {string}
   */
  formatLocation(location) {
    if (typeof location === 'string') {
      return location;
    }
    if (location.lat && location.lng) {
      return `${location.lat},${location.lng}`;
    }
    throw new Error('Invalid location format');
  }

  /**
   * Parse Directions API response
   * @param {Object} data - API response
   * @returns {Object} Parsed travel info
   */
  parseDirectionsResponse(data) {
    const route = data.routes[0];
    const leg = route.legs[0];

    return {
      duration: {
        value: leg.duration.value, // Duration in seconds
        text: leg.duration.text,   // Human-readable (e.g., "15 mins")
        minutes: Math.ceil(leg.duration.value / 60) // Duration in minutes
      },
      distance: {
        value: leg.distance.value, // Distance in meters
        text: leg.distance.text    // Human-readable (e.g., "1.2 km")
      },
      startAddress: leg.start_address,
      endAddress: leg.end_address,
      steps: leg.steps.map(step => ({
        instruction: step.html_instructions.replace(/<[^>]*>/g, ''), // Strip HTML
        distance: step.distance.text,
        duration: step.duration.text
      })),
      rawResponse: data
    };
  }

  /**
   * Parse Distance Matrix API response
   * @param {Object} data
   * @returns {Array}
   */
  parseDistanceMatrixResponse(data) {
    const results = [];
    const row = data.rows[0];

    row.elements.forEach((element, index) => {
      if (element.status === 'OK') {
        results.push({
          destinationIndex: index,
          duration: {
            value: element.duration.value,
            text: element.duration.text,
            minutes: Math.ceil(element.duration.value / 60)
          },
          distance: {
            value: element.distance.value,
            text: element.distance.text
          }
        });
      } else {
        results.push({
          destinationIndex: index,
          error: element.status
        });
      }
    });

    return results;
  }

  /**
   * Geocode an address to coordinates
   * @param {string} address
   * @returns {Promise<Object>} {lat, lng}
   */
  async geocodeAddress(address) {
    if (!this.apiKey) {
      throw new Error('Google Maps API key not set');
    }

    const url = `https://maps.googleapis.com/maps/api/geocode/json?` +
      `address=${encodeURIComponent(address)}&` +
      `key=${this.apiKey}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.status !== 'OK' || !data.results.length) {
        throw new Error(`Geocoding failed: ${data.status}`);
      }

      const location = data.results[0].geometry.location;
      return {
        lat: location.lat,
        lng: location.lng,
        formattedAddress: data.results[0].formatted_address
      };
    } catch (error) {
      console.error('Error geocoding address:', error);
      throw error;
    }
  }

  /**
   * Reverse geocode coordinates to address
   * @param {Object} coords - {lat, lng}
   * @returns {Promise<string>}
   */
  async reverseGeocode(coords) {
    if (!this.apiKey) {
      throw new Error('Google Maps API key not set');
    }

    const url = `https://maps.googleapis.com/maps/api/geocode/json?` +
      `latlng=${coords.lat},${coords.lng}&` +
      `key=${this.apiKey}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.status !== 'OK' || !data.results.length) {
        throw new Error(`Reverse geocoding failed: ${data.status}`);
      }

      return data.results[0].formatted_address;
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      throw error;
    }
  }

  /**
   * Add campus-specific delay factor (stairs, crowds, etc.)
   * @param {number} baseMinutes - Base travel time
   * @param {number} delayFactor - Percentage to add (0.15 = 15%)
   * @returns {number} Adjusted travel time
   */
  addCampusDelay(baseMinutes, delayFactor = 0.15) {
    return Math.ceil(baseMinutes * (1 + delayFactor));
  }
}

// Create singleton instance
const mapsService = new MapsService();

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.MapsService = mapsService;
}
