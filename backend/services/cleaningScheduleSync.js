
const axios = require('axios');
const { getParser } = require('../parsers');
const properties = require('../config/properties');

/**
 * Sync a single property's cleaning schedule
 * @param {object} property - Property object from config
 * @returns {object} - Sync result with events
 */
async function syncProperty(property) {
  try {
    console.log(`\nSyncing property: ${property.name}...`);
    
    if (!property.calendars || property.calendars.length === 0) {
      console.log(`No calendars configured`);
      return { 
        success: false, 
        property: property,
        events: [],
        message: 'No calendars configured' 
      };
    }
    
    console.log(`Found ${property.calendars.length} calendar(s)`);
    
    // Fetch and parse each calendar
    const allBookings = [];
    
    for (const cal of property.calendars) {
      try {
        console.log(`Fetching ${cal.platform} calendar...`);
        
        // Fetch ICS from URL
        const response = await axios.get(cal.url, {
          timeout: 10000, // 10 second timeout
          headers: {
            'User-Agent': 'RoomOps-Demo/1.0'
          }
        });
        
        const icsText = response.data;
        
        // Get appropriate parser
        const parser = getParser(cal.platform);
        
        // Parse bookings
        const bookings = parser.parse(icsText);
        console.log(`Parsed ${bookings.length} booking(s)`);
        
        allBookings.push(bookings);
        
      } catch (error) {
        console.error(`Failed to fetch ${cal.platform}:`, error.message);
        // Continue with other calendars even if one fails
      }
    }
    
    // Merge all bookings
    console.log(`Merging bookings...`);
    const mergedBookings = mergeBookings(allBookings);
    console.log(`Total unique bookings: ${mergedBookings.length}`);
    
    // Detect changeovers
    console.log(`Detecting changeovers...`);
    const cleaningTasks = detectChangeovers(mergedBookings);
    console.log(`Cleanings to schedule: ${cleaningTasks.length}`);
    
    // Convert to calendar events format
    const events = cleaningTasks.map((task, index) => ({
      id: `${property.id}-cleaning-${index}`,
      uid: `${property.id}-cleaning-${task.date.toISOString()}`,
      summary: task.type,
      description: `Property: ${property.name}\nType: ${task.type}\nOriginal booking: ${task.summary || 'N/A'}`,
      location: property.address,
      startDate: task.date,
      endDate: task.date,
      allDay: true,
      property: {
        id: property.id,
        name: property.name,
        address: property.address
      }
    }));
    
    console.log(`Property "${property.name}" synced successfully`);
    
    return {
      success: true,
      property: property,
      bookingsFound: mergedBookings.length,
      cleaningsGenerated: cleaningTasks.length,
      events: events
    };
    
  } catch (error) {
    console.error(`Sync failed for property "${property.name}":`, error.message);
    
    return {
      success: false,
      property: property,
      events: [],
      error: error.message
    };
  }
}

/**
 * Sync all properties
 * @returns {object} - Overall sync statistics with all events
 */
async function syncAllProperties() {
  console.log('\nStarting sync for all propertie\n');
  console.log(`${'='.repeat(60)}`);
  
  if (properties.length === 0) {
    console.log('No properties configured in config/properties.js');
    return { 
      total: 0, 
      successful: 0, 
      failed: 0, 
      results: [],
      allEvents: []
    };
  }
  
  console.log(`Found ${properties.length} properties to sync\n`);
  
  const stats = {
    total: properties.length,
    successful: 0,
    failed: 0,
    results: [],
    allEvents: []
  };
  
  // Sync each property
  for (const property of properties) {
    const result = await syncProperty(property);
    
    if (result.success) {
      stats.successful++;
      stats.allEvents.push(...result.events);
    } else {
      stats.failed++;
    }
    
    stats.results.push(result);
  }
  
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Sync Complete: ${stats.successful}/${stats.total} successful`);
  console.log(`Total cleaning events: ${stats.allEvents.length}`);
  console.log(`${'='.repeat(60)}\n`);
  
  return stats;
}

/**
 * Merge bookings from multiple calendar lists
 * Sorts by end date (checkout), then start date (checkin)
 * Removes duplicates based on start/end dates
 * 
 * @param {Array<Array>} bookingsLists - Array of booking arrays
 * @returns {Array} - Merged and deduplicated bookings
 */
function mergeBookings(bookingsLists) {
  // Combine all bookings
  let merged = [];
  for (const list of bookingsLists) {
    merged = merged.concat(list);
  }
  
  // Sort by end date first then by start date
  merged.sort((a, b) => {
    const endDiff = a.end.getTime() - b.end.getTime();
    if (endDiff !== 0) return endDiff;
    return a.start.getTime() - b.start.getTime();
  });
  
  // remove duplicates based on start/end dates
  const unique = [];
  const seen = new Set();
  
  for (const booking of merged) {
    // Create unique key from dates
    const key = `${booking.start.toISOString()}-${booking.end.toISOString()}`;
    
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(booking);
    }
  }
  
  return unique;
}

/**
 * Detect changeover cleaning tasks from bookings
 * 
 * Logic Used:
 * - Every checkout day = cleaning day
 * - If next booking starts same day = "Same Day Turnaround"
 * - Otherwise = "Standard Cleaning"
 * 
 * @param {Array} bookings - Sorted array of bookings
 * @returns {Array} - Array of cleaning task objects
 */
function detectChangeovers(bookings) {
  const tasks = [];
  
  for (let i = 0; i < bookings.length; i++) {
    const booking = bookings[i];
    const checkoutDay = booking.end;
    
    // Default cleaning type
    let cleaningType = 'Standard Cleaning';
    
    // Check if next booking starts same day as checkout
    if (i + 1 < bookings.length) {
      const nextBooking = bookings[i + 1];
      
      // Compare dates
      if (nextBooking.start.toDateString() === checkoutDay.toDateString()) {
        cleaningType = 'Same Day Turnaround';
      }
    }
    
    tasks.push({
      date: checkoutDay,
      type: cleaningType,
      summary: booking.summary
    });
  }
  
  return tasks;
}

module.exports = {
  syncProperty,
  syncAllProperties,
  mergeBookings,
  detectChangeovers
};