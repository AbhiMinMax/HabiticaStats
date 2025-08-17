/**
 * Habitica API Integration Module
 * Handles all communication with Habitica's REST API
 */

const HabiticaAPI = {
  BASE_URL: 'https://habitica.com/api/v3',
  
  /**
   * Get API credentials from PropertiesService
   */
  getCredentials() {
    const userProperties = PropertiesService.getUserProperties();
    const userId = userProperties.getProperty('HABITICA_USER_ID');
    const apiToken = userProperties.getProperty('HABITICA_API_TOKEN');
    
    if (!userId || !apiToken) {
      throw new Error('Habitica API credentials not configured. Please run setup first.');
    }
    
    return { userId, apiToken };
  },
  
  /**
   * Set API credentials in PropertiesService
   */
  setCredentials(userId, apiToken) {
    const userProperties = PropertiesService.getUserProperties();
    userProperties.setProperties({
      'HABITICA_USER_ID': userId,
      'HABITICA_API_TOKEN': apiToken
    });
  },
  
  /**
   * Make authenticated request to Habitica API
   */
  makeRequest(endpoint, method = 'GET', payload = null) {
    const credentials = this.getCredentials();
    const url = `${this.BASE_URL}${endpoint}`;
    
    const options = {
      method: method,
      headers: {
        'x-api-user': credentials.userId,
        'x-api-key': credentials.apiToken,
        'Content-Type': 'application/json'
      }
    };
    
    if (payload && (method === 'POST' || method === 'PUT')) {
      options.payload = JSON.stringify(payload);
    }
    
    try {
      const response = UrlFetchApp.fetch(url, options);
      const responseCode = response.getResponseCode();
      const responseText = response.getContentText();
      
      if (responseCode !== 200) {
        throw new Error(`API request failed with code ${responseCode}: ${responseText}`);
      }
      
      return JSON.parse(responseText);
    } catch (error) {
      Logger.log(`API Request Error: ${error.toString()}`);
      throw error;
    }
  },
  
  /**
   * Get user profile and stats
   */
  getUser() {
    return this.makeRequest('/user');
  },
  
  /**
   * Get all user tasks
   */
  getTasks() {
    return this.makeRequest('/tasks/user');
  },
  
  /**
   * Get user tags
   */
  getTags() {
    return this.makeRequest('/tags');
  },
  
  /**
   * Get task by ID
   */
  getTask(taskId) {
    return this.makeRequest(`/tasks/${taskId}`);
  },
  
  /**
   * Rate limiting helper - ensures we don't exceed API limits
   */
  rateLimitedRequest(endpoint, method = 'GET', payload = null) {
    const lastRequestTime = PropertiesService.getUserProperties().getProperty('LAST_API_REQUEST');
    const now = new Date().getTime();
    
    if (lastRequestTime) {
      const timeSinceLastRequest = now - parseInt(lastRequestTime);
      const minInterval = 2000; // 2 seconds between requests (well under 30/minute limit)
      
      if (timeSinceLastRequest < minInterval) {
        Utilities.sleep(minInterval - timeSinceLastRequest);
      }
    }
    
    const result = this.makeRequest(endpoint, method, payload);
    PropertiesService.getUserProperties().setProperty('LAST_API_REQUEST', now.toString());
    
    return result;
  },
  
  /**
   * Batch request multiple endpoints with rate limiting
   */
  batchRequests(endpoints) {
    const results = {};
    
    for (const [key, endpoint] of Object.entries(endpoints)) {
      try {
        results[key] = this.rateLimitedRequest(endpoint);
        Logger.log(`Successfully fetched ${key}`);
      } catch (error) {
        Logger.log(`Failed to fetch ${key}: ${error.toString()}`);
        results[key] = { error: error.toString() };
      }
    }
    
    return results;
  }
};