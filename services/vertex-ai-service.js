/**
 * Vertex AI Service
 * Handles communication with Google Vertex AI for intelligent decision making
 */

class VertexAIService {
  constructor() {
    this.projectId = null;
    this.location = null;
    this.model = null;
    this.apiKey = null;
    this.endpoint = null;
  }

  /**
   * Initialize the service with configuration
   * @param {Object} config
   */
  initialize(config) {
    this.projectId = config.VERTEX_AI_PROJECT_ID;
    this.location = config.VERTEX_AI_LOCATION;
    this.model = config.VERTEX_AI_MODEL;
    this.apiKey = config.VERTEX_AI_API_KEY;
    this.endpoint = config.VERTEX_AI_ENDPOINT;

    console.log('Vertex AI Service initialized');
  }

  /**
   * Make a decision about when to send notification
   * @param {Object} context - All relevant information
   * @returns {Promise<Object>} Decision and reasoning
   */
  async decideNotificationTiming(context) {
    const prompt = this.buildNotificationPrompt(context);

    try {
      const response = await this.generateContent(prompt);
      return this.parseNotificationDecision(response);
    } catch (error) {
      console.error('Error getting AI decision:', error);
      // Fallback to simple logic if AI fails
      return this.fallbackDecision(context);
    }
  }

  /**
   * Build the prompt for notification timing decision
   * @param {Object} context
   * @returns {string}
   */
  buildNotificationPrompt(context) {
    return `You are a campus navigation assistant helping a student arrive at class on time.

CURRENT SITUATION:
- Current time: ${context.currentTime}
- Next class: "${context.nextClass.title}"
- Class location: ${context.nextClass.location}
- Class starts at: ${context.classStartTime}
- Current location: ${context.currentLocation || 'Unknown'}
- Estimated walking time: ${context.travelTimeMinutes} minutes
- User's preferred buffer time: ${context.bufferMinutes} minutes
- Minutes until class starts: ${context.minutesUntilClass}

USER HISTORY:
- Average time this user takes for similar routes: ${context.userAverageTime || 'No data'} minutes
- User's punctuality rate: ${context.punctualityRate || 'No data'}%
- Has been late to this location: ${context.hasBeenLate ? 'Yes' : 'No'}

YOUR TASK:
Decide whether to send a "time to leave" notification NOW, or wait.

Consider:
1. The walking time might be affected by campus factors (stairs, crowds, etc.)
2. The user's past behavior and patterns
3. Better to notify slightly early than risk being late
4. Don't notify too early (annoying) or too late (stressful)

Respond in this EXACT JSON format:
{
  "shouldNotifyNow": true or false,
  "recommendedDepartureMinutes": number (minutes from now when user should leave),
  "notificationMessage": "A helpful, friendly message to the user",
  "reasoning": "Brief explanation of your decision",
  "confidence": number (0-100, how confident you are in this decision)
}`;
  }

  /**
   * Generate content using Vertex AI
   * @param {string} prompt
   * @returns {Promise<Object>}
   */
  async generateContent(prompt) {
    if (!this.apiKey || !this.projectId) {
      throw new Error('Vertex AI not configured. Please set API key and project ID.');
    }

    // Using Gemini API endpoint
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;

    const requestBody = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: 0.4, // Lower temperature for more consistent decisions
        topK: 32,
        topP: 1,
        maxOutputTokens: 1024,
      }
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Vertex AI API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error calling Vertex AI:', error);
      throw error;
    }
  }

  /**
   * Parse AI response for notification decision
   * @param {Object} response
   * @returns {Object}
   */
  parseNotificationDecision(response) {
    try {
      // Extract text from Vertex AI response
      const text = response.candidates[0].content.parts[0].text;

      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in AI response');
      }

      const decision = JSON.parse(jsonMatch[0]);

      return {
        shouldNotifyNow: decision.shouldNotifyNow || false,
        recommendedDepartureMinutes: decision.recommendedDepartureMinutes || 5,
        notificationMessage: decision.notificationMessage || 'Time to head to class!',
        reasoning: decision.reasoning || 'AI decision',
        confidence: decision.confidence || 50
      };
    } catch (error) {
      console.error('Error parsing AI decision:', error);
      throw error;
    }
  }

  /**
   * Fallback decision logic if AI is unavailable
   * @param {Object} context
   * @returns {Object}
   */
  fallbackDecision(context) {
    const departureTime = context.travelTimeMinutes + context.bufferMinutes;
    const shouldNotify = context.minutesUntilClass <= departureTime &&
                        context.minutesUntilClass >= 3; // At least 3 min before class

    return {
      shouldNotifyNow: shouldNotify,
      recommendedDepartureMinutes: departureTime,
      notificationMessage: `Time to head to ${context.nextClass.title}! Walk time: ${context.travelTimeMinutes} min`,
      reasoning: 'Simple calculation: travel time + buffer',
      confidence: 70,
      isFallback: true
    };
  }

  /**
   * Ask AI to optimize buffer time based on user history
   * @param {Object} historyData
   * @returns {Promise<number>} Recommended buffer time in minutes
   */
  async optimizeBufferTime(historyData) {
    const prompt = `Analyze this user's class attendance history and recommend an optimal buffer time.

HISTORY DATA:
- Times the user was late: ${historyData.lateCount}
- Times the user was on time: ${historyData.onTimeCount}
- Average minutes early when on time: ${historyData.avgMinutesEarly}
- Locations where user is frequently late: ${historyData.problemLocations.join(', ')}

Current buffer time: ${historyData.currentBuffer} minutes

Recommend a new buffer time (in minutes) that balances:
1. Reducing stress and lateness
2. Not being excessively early (wasting time)
3. User's demonstrated patterns

Respond with just a number (the recommended buffer time in minutes).`;

    try {
      const response = await this.generateContent(prompt);
      const text = response.candidates[0].content.parts[0].text;
      const minutes = parseInt(text.match(/\d+/)[0]);
      return Math.max(3, Math.min(15, minutes)); // Clamp between 3-15 minutes
    } catch (error) {
      console.error('Error optimizing buffer time:', error);
      return historyData.currentBuffer; // Keep current if AI fails
    }
  }

  /**
   * Generate a contextual notification message
   * @param {Object} classInfo
   * @param {number} travelMinutes
   * @returns {Promise<string>}
   */
  async generateNotificationMessage(classInfo, travelMinutes) {
    const prompt = `Generate a brief, friendly notification message for a student.

Class: ${classInfo.title}
Location: ${classInfo.location}
Walking time: ${travelMinutes} minutes

Keep it under 50 characters, helpful and encouraging.
Examples: "Time for CS101! 8 min walk 🚶" or "Head to Engineering Bldg now!"

Your message:`;

    try {
      const response = await this.generateContent(prompt);
      const text = response.candidates[0].content.parts[0].text.trim();
      return text.substring(0, 100); // Limit length
    } catch (error) {
      return `Time for ${classInfo.title}! ${travelMinutes} min walk`;
    }
  }
}

// Create singleton instance
const vertexAIService = new VertexAIService();

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.VertexAIService = vertexAIService;
}
