/**
 * Base Parser Class
 * 
 * All platform-specific parsers extend this class.
 * Provides a standard interface for parsing ICS calendars.
 */
class BaseParser {
  /**
   * Parse ICS text and return standardized booking objects
   * @param {string} icsText - Raw ICS content
   * @returns {Array} - Array of { start, end, summary, uid }
   */
  parse(icsText) {
    throw new Error('parse() method must be implemented by subclass');
  }
  
  /**
   * Optional: Custom filtering logic per platform
   * Override this in subclasses to filter out unwanted events
   * @param {object} event - Parsed event object
   * @returns {boolean} - Whether to include this event
   */
  shouldInclude(event) {
    return true; // Default: include all events
  }
  
  /**
   * Normalize date to JavaScript Date object
   * Handles both datetime and date-only formats
   * @param {Date|string} date - Date from ICS event
   * @returns {Date} - Normalized Date object
   */
  normalizeDate(date) {
    if (date instanceof Date) {
      return date;
    }
    
    // Handle string dates
    if (typeof date === 'string') {
      return new Date(date);
    }
    
    // Handle ICAL.js objects (if using that library)
    if (date && typeof date.toJSDate === 'function') {
      return date.toJSDate();
    }
    
    return new Date(date);
  }
}

module.exports = BaseParser;