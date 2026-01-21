/**
 * Calendar API Routes
 * 
 * Endpoints for fetching calendar events
 */

const express = require('express');
const router = express.Router();
const { syncAllProperties } = require('../services/cleaningScheduleSync');
const properties = require('../config/properties');

/**
 * GET /api/calendar/events
 * Get all calendar events (syncs on request)
 */
router.get('/events', async (req, res) => {
  try {
    console.log('API: fetchingevents');
    
    const result = await syncAllProperties();
    
    res.json({
      success: true,
      stats: {
        total: result.total,
        successful: result.successful,
        failed: result.failed,
        totalEvents: result.allEvents.length
      },
      events: result.allEvents,
      properties: properties.map(p => ({
        id: p.id,
        name: p.name,
        address: p.address
      }))
    });
  } catch (error) {
    console.error('error with API:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch calendar events',
      error: error.message
    });
  }
});

/**
 * GET /api/calendar/properties
 * Get list of configured properties
 */
router.get('/properties', (req, res) => {
  try {
    const propertyList = properties.map(p => ({
      id: p.id,
      name: p.name,
      address: p.address,
      calendarCount: p.calendars ? p.calendars.length : 0
    }));
    
    res.json({
      success: true,
      properties: propertyList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch properties',
      error: error.message
    });
  }
});

module.exports = router;