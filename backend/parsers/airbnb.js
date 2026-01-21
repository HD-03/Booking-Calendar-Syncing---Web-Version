/**
 * Airbnb Parser
 * 
 * Parses Airbnb ICS calendars.
 * Filters out Airbnbs (not available) blocked days.
 */
const ical = require('node-ical');
const BaseParser = require('./base');

class AirbnbParser extends BaseParser {
  /**
   * Parse Airbnb ICS calendar
   * @param {string} icsText - Raw ICS content from Airbnb
   * @returns {Array} - Array of booking objects
   */
  parse(icsText) {
    const events = ical.parseICS(icsText);
    const bookings = [];
    
    for (const event of Object.values(events)) {
      // Only process the calendar events
      if (event.type !== 'VEVENT') continue;
      
      // Apply Airbnb specific filtering
      if (this.shouldInclude(event)) {
        bookings.push({
          start: this.normalizeDate(event.start),
          end: this.normalizeDate(event.end),
          summary: event.summary || '',
          uid: event.uid || ''
        });
      }
    }
    
    return bookings;
  }
  
  /**
   * Filter out Airbnb's blocked days
   * @param {object} event - ICS event object
   * @returns {boolean}
   */
  shouldInclude(event) {
    const summary = (event.summary || '').toLowerCase().trim();
    
    // Skip Airbnb's blocked/unavailable days
    if (summary === 'airbnb (not available)') {
      return false;
    }
    
    if (summary === 'not available') {
      return false;
    }
    
    // Include everything else (real bookings)
    return true;
  }
}
module.exports = new AirbnbParser();