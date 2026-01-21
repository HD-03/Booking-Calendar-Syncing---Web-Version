/**
 * API Service 
 * Handles all API calls to the backend
 */

import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * Fetch all calendar events
 * This triggers a sync on the backend
 */
export const getCalendarEvents = async () => {
  try {
    const response = await axios.get(`${API_BASE}/calendar/events`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch calendar events' };
  }
};

/**
 * Get list of properties
 */
export const getProperties = async () => {
  try {
    const response = await axios.get(`${API_BASE}/calendar/properties`);
    return response.data.properties;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch properties' };
  }
};

export default {
  getCalendarEvents,
  getProperties
};