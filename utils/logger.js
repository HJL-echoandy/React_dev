/**
 * Enhanced Logger for React Native + Expo
 * Logs to both terminal and device console
 */

const LOG_LEVELS = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
  API: 'API',
};

// ANSI color codes for terminal
const COLORS = {
  DEBUG: '\x1b[36m', // Cyan
  INFO: '\x1b[32m',  // Green
  WARN: '\x1b[33m',  // Yellow
  ERROR: '\x1b[31m', // Red
  API: '\x1b[35m',   // Magenta
  RESET: '\x1b[0m',
};

/**
 * Format timestamp
 */
const getTimestamp = () => {
  const now = new Date();
  return now.toLocaleTimeString('en-US', { 
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3
  });
};

/**
 * Base log function
 */
const log = (level, message, data = null) => {
  const timestamp = getTimestamp();
  const color = COLORS[level] || COLORS.RESET;
  const reset = COLORS.RESET;
  
  // Format message with color (terminal will show colors, Expo Go will show plain text)
  const prefix = `${color}[${timestamp}] [${level}]${reset}`;
  
  if (data) {
    console.log(`${prefix} ${message}`, data);
  } else {
    console.log(`${prefix} ${message}`);
  }
};

/**
 * Logger object with different levels
 */
const Logger = {
  debug: (message, data = null) => {
    log(LOG_LEVELS.DEBUG, message, data);
  },
  
  info: (message, data = null) => {
    log(LOG_LEVELS.INFO, message, data);
  },
  
  warn: (message, data = null) => {
    log(LOG_LEVELS.WARN, message, data);
  },
  
  error: (message, data = null) => {
    log(LOG_LEVELS.ERROR, message, data);
  },
  
  api: (message, data = null) => {
    log(LOG_LEVELS.API, message, data);
  },
  
  // API specific methods
  apiRequest: (method, url, body = null) => {
    Logger.api(`${method} ${url}`);
    if (body) {
      Logger.api('Request Body:', body);
    }
  },
  
  apiResponse: (status, data = null) => {
    if (status >= 200 && status < 300) {
      Logger.api(`✅ Response: ${status}`, data);
    } else {
      Logger.error(`❌ Response: ${status}`, data);
    }
  },
  
  apiError: (error) => {
    Logger.error('❌ API Error:', error.message || error);
  },
};

export default Logger;

