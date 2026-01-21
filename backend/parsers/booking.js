/**
 * Booking.com Parser
 * 
 * Parses Booking.com ICS calendars.
 */
const ical = require('node-ical');
const BaseParser = require('./base');

class BookingParser extends BaseParser {
  /**
   * Parse Booking.com ICS calendar
   * @param {string} icsText - Raw ICS content from Booking.com
   * @returns {Array} - Array of booking objects
   */
  parse(icsText) {
    const events = ical.parseICS(icsText);
    const bookings = [];
    
    for (const event of Object.values(events)) {
      // Only process calendar events
      if (event.type !== 'VEVENT') continue;
      
      bookings.push({
        start: this.normaliseDate(event.start),
        end: this.normaliseDate(event.end),
        summary: event.summary || '',
        uid: event.uid || ''
      });
    }
    
    return bookings;
  }
}

module.exports = new BookingParser();