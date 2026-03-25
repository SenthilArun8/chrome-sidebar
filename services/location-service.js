/**
 * Location Service
 * Handles geolocation tracking and caching current position
 */

class LocationService {
  constructor() {
    this.currentPosition = null;
    this.lastUpdateTime = null;
    this.watchId = null;
    this.updateCallbacks = [];

    // Cache duration in milliseconds (5 minutes)
    this.CACHE_DURATION = 5 * 60 * 1000;

    // Geolocation options
    this.geoOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 30000 // Accept cached position up to 30 seconds old
    };
  }

  /**
   * Get current location
   * @param {boolean} forceRefresh - Force a new location fetch
   * @returns {Promise<Object>} Position object with lat/lng
   */
  async getCurrentLocation(forceRefresh = false) {
    // Return cached position if still valid
    if (!forceRefresh && this.isCacheValid()) {
      console.log('Using cached location');
      return this.currentPosition;
    }

    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      console.log('Fetching current location...');

      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.currentPosition = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp
          };
          this.lastUpdateTime = Date.now();

          console.log('Location updated:', this.currentPosition);

          // Notify any registered callbacks
          this.notifyCallbacks(this.currentPosition);

          resolve(this.currentPosition);
        },
        (error) => {
          console.error('Error getting location:', error);
          reject(this.handleLocationError(error));
        },
        this.geoOptions
      );
    });
  }

  /**
   * Check if cached position is still valid
   * @returns {boolean}
   */
  isCacheValid() {
    if (!this.currentPosition || !this.lastUpdateTime) {
      return false;
    }
    return (Date.now() - this.lastUpdateTime) < this.CACHE_DURATION;
  }

  /**
   * Start continuous location tracking
   * Updates position periodically
   * @param {Function} callback - Called when position updates
   */
  startTracking(callback) {
    if (this.watchId !== null) {
      console.log('Location tracking already active');
      return;
    }

    if (callback) {
      this.updateCallbacks.push(callback);
    }

    console.log('Starting location tracking...');

    this.watchId = navigator.geolocation.watchPosition(
      (position) => {
        this.currentPosition = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        };
        this.lastUpdateTime = Date.now();

        console.log('Location tracking update:', this.currentPosition);
        this.notifyCallbacks(this.currentPosition);
      },
      (error) => {
        console.error('Location tracking error:', error);
      },
      this.geoOptions
    );
  }

  /**
   * Stop continuous location tracking
   */
  stopTracking() {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
      console.log('Location tracking stopped');
    }
  }

  /**
   * Register a callback for location updates
   * @param {Function} callback
   */
  onLocationUpdate(callback) {
    if (typeof callback === 'function') {
      this.updateCallbacks.push(callback);
    }
  }

  /**
   * Notify all registered callbacks
   * @param {Object} position
   */
  notifyCallbacks(position) {
    this.updateCallbacks.forEach(callback => {
      try {
        callback(position);
      } catch (error) {
        console.error('Error in location callback:', error);
      }
    });
  }

  /**
   * Handle geolocation errors
   * @param {GeolocationPositionError} error
   * @returns {Error}
   */
  handleLocationError(error) {
    switch (error.code) {
      case error.PERMISSION_DENIED:
        return new Error('Location permission denied. Please enable location access in your browser settings.');
      case error.POSITION_UNAVAILABLE:
        return new Error('Location information unavailable.');
      case error.TIMEOUT:
        return new Error('Location request timed out.');
      default:
        return new Error('An unknown error occurred while getting location.');
    }
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   * @param {Object} coord1 - {lat, lng}
   * @param {Object} coord2 - {lat, lng}
   * @returns {number} Distance in meters
   */
  calculateDistance(coord1, coord2) {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = coord1.lat * Math.PI / 180;
    const φ2 = coord2.lat * Math.PI / 180;
    const Δφ = (coord2.lat - coord1.lat) * Math.PI / 180;
    const Δλ = (coord2.lng - coord1.lng) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  /**
   * Get cached location without fetching new one
   * @returns {Object|null}
   */
  getCachedLocation() {
    return this.currentPosition;
  }

  /**
   * Clear cached location
   */
  clearCache() {
    this.currentPosition = null;
    this.lastUpdateTime = null;
    console.log('Location cache cleared');
  }

  /**
   * Check if user has moved significantly since last check
   * @param {number} thresholdMeters - Distance threshold in meters
   * @returns {Promise<boolean>}
   */
  async hasMovedSignificantly(thresholdMeters = 50) {
    const oldPosition = this.currentPosition;
    if (!oldPosition) return true;

    const newPosition = await this.getCurrentLocation(true);
    const distance = this.calculateDistance(oldPosition, newPosition);

    return distance > thresholdMeters;
  }
}

// Create singleton instance
const locationService = new LocationService();

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.LocationService = locationService;
}
