const express = require('express');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Routes
app.use('/', authRoutes); // Handles /register and /login
app.use('/events', eventRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Virtual Event Management API is running',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /register',
        login: 'POST /login'
      },
      events: {
        getAll: 'GET /events',
        getPublic: 'GET /events/public',
        getById: 'GET /events/:id',
        create: 'POST /events (organizer only)',
        update: 'PUT /events/:id (organizer only)',
        delete: 'DELETE /events/:id (organizer only)',
        register: 'POST /events/:id/register',
        unregister: 'DELETE /events/:id/register',
        myEvents: 'GET /events/my-events/list'
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message || 'An unexpected error occurred'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

app.listen(PORT, () => {
  console.log(`Virtual Event Management API server is running on port ${PORT}`);
  console.log(`API endpoints available at http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/`);
});
