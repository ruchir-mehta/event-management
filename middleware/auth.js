const jwt = require('jsonwebtoken');

/**
 * Middleware to authenticate JWT tokens
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Access token is missing. Please provide a valid JWT token in the Authorization header.'
    });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Invalid or expired token. Please login again.'
      });
    }

    req.user = user;
    next();
  });
};

/**
 * Middleware to check if user is an organizer
 */
const isOrganizer = (req, res, next) => {
  if (req.user.role !== 'organizer') {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'This operation requires organizer privileges.'
    });
  }
  next();
};

/**
 * Middleware to check if user owns the event (organizer only)
 */
const isEventOwner = async (req, res, next) => {
  const Event = require('../models/Event');
  const eventId = parseInt(req.params.id);

  const event = Event.findById(eventId);
  if (!event) {
    return res.status(404).json({
      error: 'Not found',
      message: 'Event not found'
    });
  }

  if (event.organizerId !== req.user.id) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'You do not have permission to modify this event.'
    });
  }

  req.event = event;
  next();
};

module.exports = {
  authenticateToken,
  isOrganizer,
  isEventOwner
};
