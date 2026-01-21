/**
 * Returns the appropriate parser for a given platform
 */

const airbnbParser = require('./airbnb');
const bookingParser = require('./booking');

/**
 * Get parser for a specific platform
 * @param {string} platform - Platform name ('airbnb', 'booking', 'vrbo')
 * @returns {BaseParser} - Parser instance
 */
function getParser(platform) {
  const normalized = platform.toLowerCase();
  
  switch (normalized) {
    case 'airbnb':
      return airbnbParser;
    
    case 'booking':
    case 'booking.com':
      return bookingParser;
    
    default:
      throw new Error(`Unknown platform: ${platform}. Supported: airbnb, booking`);
  }
}

module.exports = {
  getParser,
  airbnbParser,
  bookingParser
};