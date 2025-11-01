const express = require('express');
const Event = require('../models/Event');
const User = require('../models/User');
const { authenticateToken, isOrganizer, isEventOwner } = require('../middleware/auth');
const { eventValidation, handleValidationErrors } = require('../utils/validation');
const EmailService = require('../services/EmailService');

const router = express.Router();

/**
 * GET /events
 * Get all events (public endpoint, but shows participant info only for authenticated users)
 */
router.get('/', authenticateToken, (req, res) => {
  try {
    const events = Event.getAll();
    
    // If user is organizer, show all details
    // If user is attendee, show public details
    const eventsResponse = events.map(event => {
      const eventData = event.toJSON();
      
      // Show participant count but not full list for privacy
      if (req.user.role === 'organizer' || event.organizerId === req.user.id) {
        return eventData; // Full details for organizers and event owners
      } else {
        // Limited details for attendees
        return {
          ...eventData,
          participants: undefined // Hide participant list
        };
      }
    });

    res.json({
      message: 'Events retrieved successfully',
      events: eventsResponse,
      count: eventsResponse.length
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while retrieving events'
    });
  }
});

/**
 * GET /events (without auth) - Public endpoint
 * Get all events without authentication (limited info)
 */
router.get('/public', (req, res) => {
  try {
    const events = Event.getAll();
    
    const eventsResponse = events.map(event => ({
      id: event.id,
      title: event.title,
      description: event.description,
      date: event.date,
      time: event.time,
      participantCount: event.participants.length,
      createdAt: event.createdAt
    }));

    res.json({
      message: 'Events retrieved successfully',
      events: eventsResponse,
      count: eventsResponse.length
    });
  } catch (error) {
    console.error('Get public events error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while retrieving events'
    });
  }
});

/**
 * GET /events/:id
 * Get a specific event by ID
 */
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const event = Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Event not found'
      });
    }

    const eventData = event.toJSON();
    
    // Show full details only to organizers or event owner
    if (req.user.role !== 'organizer' && event.organizerId !== req.user.id) {
      eventData.participants = undefined; // Hide participant list
    }

    res.json({
      message: 'Event retrieved successfully',
      event: eventData
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while retrieving the event'
    });
  }
});

/**
 * POST /events
 * Create a new event (organizers only)
 */
router.post('/', authenticateToken, isOrganizer, eventValidation, handleValidationErrors, async (req, res) => {
  try {
    const { title, description, date, time } = req.body;

    // Create event
    const event = Event.create({
      title,
      description: description || '',
      date,
      time,
      organizerId: req.user.id
    });

    // Send email notification to organizer asynchronously
    const organizer = User.findOne({ id: req.user.id });
    if (organizer) {
      EmailService.sendEventCreatedNotification(organizer.email, event).catch(err => {
        console.error('Error sending email notification:', err);
        // Don't fail the request if email fails
      });
    }

    res.status(201).json({
      message: 'Event created successfully',
      event: event.toJSON()
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while creating the event'
    });
  }
});

/**
 * PUT /events/:id
 * Update an event (event owner only)
 */
router.put('/:id', authenticateToken, isOrganizer, isEventOwner, eventValidation, handleValidationErrors, async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const { title, description, date, time } = req.body;

    // Update event
    const updatedEvent = Event.update(eventId, {
      title,
      description,
      date,
      time
    });

    if (!updatedEvent) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Event not found'
      });
    }

    // Send email notification to organizer asynchronously
    const organizer = User.findOne({ id: req.user.id });
    if (organizer) {
      EmailService.sendEventUpdateNotification(organizer.email, updatedEvent).catch(err => {
        console.error('Error sending email notification:', err);
      });
    }

    res.json({
      message: 'Event updated successfully',
      event: updatedEvent.toJSON()
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while updating the event'
    });
  }
});

/**
 * DELETE /events/:id
 * Delete an event (event owner only)
 */
router.delete('/:id', authenticateToken, isOrganizer, isEventOwner, async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const event = Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Event not found'
      });
    }

    // Get participant emails before deletion
    const participantEmails = event.participants
      .map(userId => {
        const user = User.findOne({ id: userId });
        return user ? user.email : null;
      })
      .filter(email => email !== null);

    // Delete event
    const deleted = Event.delete(eventId);

    if (!deleted) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Event not found'
      });
    }

    // Send cancellation emails to participants asynchronously
    if (participantEmails.length > 0) {
      EmailService.sendEventCancellationNotification(participantEmails, event).catch(err => {
        console.error('Error sending cancellation emails:', err);
      });
    }

    res.json({
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while deleting the event'
    });
  }
});

/**
 * POST /events/:id/register
 * Register a user for an event
 */
router.post('/:id/register', authenticateToken, async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const event = Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Event not found'
      });
    }

    // Check if already registered
    if (event.isParticipant(req.user.id)) {
      return res.status(400).json({
        error: 'Already registered',
        message: 'You are already registered for this event'
      });
    }

    // Add participant
    const registered = event.addParticipant(req.user.id);

    if (!registered) {
      return res.status(400).json({
        error: 'Registration failed',
        message: 'Could not register for the event'
      });
    }

    // Get user email
    const user = User.findOne({ id: req.user.id });

    // Send registration confirmation email asynchronously
    if (user) {
      EmailService.sendRegistrationConfirmation(user.email, event).catch(err => {
        console.error('Error sending registration email:', err);
        // Don't fail the request if email fails
      });
    }

    res.status(201).json({
      message: 'Successfully registered for the event',
      event: {
        id: event.id,
        title: event.title,
        date: event.date,
        time: event.time
      }
    });
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while registering for the event'
    });
  }
});

/**
 * DELETE /events/:id/register
 * Unregister a user from an event
 */
router.delete('/:id/register', authenticateToken, async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const event = Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Event not found'
      });
    }

    // Check if registered
    if (!event.isParticipant(req.user.id)) {
      return res.status(400).json({
        error: 'Not registered',
        message: 'You are not registered for this event'
      });
    }

    // Remove participant
    event.removeParticipant(req.user.id);

    res.json({
      message: 'Successfully unregistered from the event',
      event: {
        id: event.id,
        title: event.title
      }
    });
  } catch (error) {
    console.error('Event unregistration error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while unregistering from the event'
    });
  }
});

/**
 * GET /events/my-events
 * Get events created by the authenticated user (organizers) or registered events (attendees)
 */
router.get('/my-events/list', authenticateToken, (req, res) => {
  try {
    let events;

    if (req.user.role === 'organizer') {
      // Get events created by organizer
      events = Event.findByOrganizerId(req.user.id);
    } else {
      // Get events registered by attendee
      events = Event.findUserRegisteredEvents(req.user.id);
    }

    const eventsResponse = events.map(event => event.toJSON());

    res.json({
      message: 'My events retrieved successfully',
      events: eventsResponse,
      count: eventsResponse.length
    });
  } catch (error) {
    console.error('Get my events error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while retrieving your events'
    });
  }
});

module.exports = router;
