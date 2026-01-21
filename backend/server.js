/**
 * Express Server
 */

const express = require('express');
const cors = require('cors');
const calendarRoutes = require('./routes/calendar');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Allow requests from React frontend
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/calendar', calendarRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'RoomOps Calendar Sync API',
    version: '1.0.0',
    endpoints: {
      events: 'GET /api/calendar/events',
      properties: 'GET /api/calendar/properties'
    }
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('RoomOps Calendar Sync Backend');
  console.log('='.repeat(60));
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API endpoint: http://localhost:${PORT}/api/calendar/events`);
  console.log('='.repeat(60) + '\n');
});