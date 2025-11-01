# Virtual Event Management Platform

A backend system for managing virtual events with user registration, event scheduling, and participant management. Built with Node.js and Express.js using in-memory data structures.

## Project Overview

This platform provides a complete backend solution for virtual event management with:

- **User Authentication**: Secure registration and login with bcrypt password hashing and JWT tokens
- **Event Management**: Full CRUD operations for events (organizers only)
- **Participant Management**: Users can register for events and manage their registrations
- **Email Notifications**: Asynchronous email notifications for event registrations and updates
- **Role-Based Access**: Distinction between event organizers and attendees

## Features

✅ **User Registration & Login** with bcrypt password hashing and JWT authentication
✅ **Event CRUD Operations** for authenticated organizers
✅ **Event Registration** for attendees
✅ **Participant Management** with in-memory storage
✅ **Email Notifications** sent asynchronously using async/await
✅ **Input Validation** for all endpoints
✅ **Error Handling** throughout the application
✅ **Role-Based Authorization** (organizer vs attendee)

## Installation Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

### Setup Steps

1. **Install Dependencies**

   ```bash
   npm install
   ```

2. **Configure Environment Variables**

   Create a `.env` file in the root directory:

   ```env
   PORT=3000
   JWT_SECRET=your-secret-key-here-change-this-in-production
   ```

   **Important**: Replace `your-secret-key-here` with a strong, random secret key for JWT token signing.

3. **Start the Server**

   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

   The server will start on `http://localhost:3000`.

## API Endpoint Documentation

### Base URL
```
http://localhost:3000
```

---

### Authentication Endpoints

#### POST `/register`

Register a new user (organizer or attendee).

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "role": "attendee"
}
```

**Role Options:**
- `organizer` - Can create and manage events
- `attendee` - Can register for events (default)

**Password Requirements:**
- Minimum 6 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number

**Response (201 Created):**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "attendee",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid input or user already exists
- `500 Internal Server Error`: Server error

---

#### POST `/login`

Login and receive a JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "attendee",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid input
- `401 Unauthorized`: Invalid email or password
- `500 Internal Server Error`: Server error

---

### Event Endpoints

All event endpoints (except `/events/public`) require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

#### GET `/events/public`

Get all events without authentication (limited information).

**Response (200 OK):**
```json
{
  "message": "Events retrieved successfully",
  "events": [
    {
      "id": 1,
      "title": "Tech Conference 2024",
      "description": "Annual technology conference",
      "date": "2024-06-15",
      "time": "10:00",
      "participantCount": 50,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

#### GET `/events`

Get all events (authenticated users see more details).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200 OK):**
```json
{
  "message": "Events retrieved successfully",
  "events": [
    {
      "id": 1,
      "title": "Tech Conference 2024",
      "description": "Annual technology conference",
      "date": "2024-06-15",
      "time": "10:00",
      "organizerId": 1,
      "participants": [2, 3, 4],
      "participantCount": 3,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

**Note**: Full participant list is only visible to organizers and event owners. Attendees see limited information.

---

#### GET `/events/:id`

Get a specific event by ID.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200 OK):**
```json
{
  "message": "Event retrieved successfully",
  "event": {
    "id": 1,
    "title": "Tech Conference 2024",
    "description": "Annual technology conference",
    "date": "2024-06-15",
    "time": "10:00",
    "organizerId": 1,
    "participants": [2, 3, 4],
    "participantCount": 3,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `404 Not Found`: Event not found
- `500 Internal Server Error`: Server error

---

#### POST `/events`

Create a new event (organizers only).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "title": "Tech Conference 2024",
  "description": "Annual technology conference featuring latest innovations",
  "date": "2024-06-15",
  "time": "10:00"
}
```

**Date Format**: `YYYY-MM-DD`
**Time Format**: `HH:MM` (24-hour format)

**Validation Rules:**
- Title: Required, 3-200 characters
- Description: Optional, max 1000 characters
- Date: Required, must be in future
- Time: Required, 24-hour format

**Response (201 Created):**
```json
{
  "message": "Event created successfully",
  "event": {
    "id": 1,
    "title": "Tech Conference 2024",
    "description": "Annual technology conference featuring latest innovations",
    "date": "2024-06-15",
    "time": "10:00",
    "organizerId": 1,
    "participants": [],
    "participantCount": 0,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid input
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User is not an organizer
- `500 Internal Server Error`: Server error

---

#### PUT `/events/:id`

Update an event (event owner only).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "title": "Tech Conference 2024 - Updated",
  "description": "Updated description",
  "date": "2024-06-20",
  "time": "14:00"
}
```

**Response (200 OK):**
```json
{
  "message": "Event updated successfully",
  "event": {
    "id": 1,
    "title": "Tech Conference 2024 - Updated",
    "description": "Updated description",
    "date": "2024-06-20",
    "time": "14:00",
    "organizerId": 1,
    "participants": [2, 3, 4],
    "participantCount": 3,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-02T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid input
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User is not the event owner
- `404 Not Found`: Event not found
- `500 Internal Server Error`: Server error

---

#### DELETE `/events/:id`

Delete an event (event owner only).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200 OK):**
```json
{
  "message": "Event deleted successfully"
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User is not the event owner
- `404 Not Found`: Event not found
- `500 Internal Server Error`: Server error

**Note**: All registered participants receive cancellation email notifications.

---

#### POST `/events/:id/register`

Register the authenticated user for an event.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (201 Created):**
```json
{
  "message": "Successfully registered for the event",
  "event": {
    "id": 1,
    "title": "Tech Conference 2024",
    "date": "2024-06-15",
    "time": "10:00"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Already registered for the event
- `401 Unauthorized`: Missing or invalid token
- `404 Not Found`: Event not found
- `500 Internal Server Error`: Server error

**Note**: User receives a registration confirmation email.

---

#### DELETE `/events/:id/register`

Unregister the authenticated user from an event.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200 OK):**
```json
{
  "message": "Successfully unregistered from the event",
  "event": {
    "id": 1,
    "title": "Tech Conference 2024"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Not registered for the event
- `401 Unauthorized`: Missing or invalid token
- `404 Not Found`: Event not found
- `500 Internal Server Error`: Server error

---

#### GET `/events/my-events/list`

Get events created by the user (organizers) or registered events (attendees).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200 OK):**
```json
{
  "message": "My events retrieved successfully",
  "events": [
    {
      "id": 1,
      "title": "Tech Conference 2024",
      "description": "Annual technology conference",
      "date": "2024-06-15",
      "time": "10:00",
      "organizerId": 1,
      "participants": [2, 3, 4],
      "participantCount": 3,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

**Behavior:**
- **Organizers**: See events they created
- **Attendees**: See events they registered for

---

## Project Structure

```
event_management/
├── server.js                  # Main server file
├── package.json               # Dependencies and scripts
├── .env                       # Environment variables (create this)
├── .gitignore                 # Git ignore file
├── README.md                  # This file
├── models/
│   ├── User.js               # User data model (in-memory)
│   └── Event.js              # Event data model (in-memory)
├── routes/
│   ├── auth.js               # Authentication routes
│   └── events.js             # Event management routes
├── middleware/
│   └── auth.js               # Authentication and authorization middleware
├── services/
│   └── EmailService.js       # Email notification service
└── utils/
    └── validation.js         # Input validation utilities
```

## Data Models

### User Model
- `id`: Unique user identifier
- `email`: User email address (unique)
- `password`: Hashed password (bcrypt)
- `role`: User role (`organizer` or `attendee`)
- `createdAt`: Account creation timestamp

### Event Model
- `id`: Unique event identifier
- `title`: Event title
- `description`: Event description
- `date`: Event date (YYYY-MM-DD)
- `time`: Event time (HH:MM)
- `organizerId`: ID of the user who created the event
- `participants`: Array of user IDs registered for the event
- `createdAt`: Event creation timestamp
- `updatedAt`: Last update timestamp

## Email Notifications

The system sends asynchronous email notifications for:

1. **Event Registration**: Users receive confirmation emails when they register for events
2. **Event Creation**: Organizers receive notifications when they create events
3. **Event Updates**: Organizers receive notifications when they update events
4. **Event Cancellation**: All participants receive notifications when an event is deleted

**Note**: The current implementation simulates email sending (logs to console). In production, integrate with an actual email service (SendGrid, AWS SES, etc.).

## Authentication & Authorization

### Authentication Flow
1. User registers with email and password
2. Password is hashed using bcrypt
3. User logs in with credentials
4. JWT token is generated and returned
5. Token is used for subsequent authenticated requests

### Authorization Levels
- **Public**: `/events/public` - No authentication required
- **Authenticated**: Most endpoints require valid JWT token
- **Organizer Only**: Event CRUD operations require organizer role
- **Event Owner**: Update/delete operations require ownership verification

## Testing the API

You can test the API using tools like Postman, cURL, or Thunder Client.

### Example Workflow

1. **Register a User (Organizer)**
   ```bash
   curl -X POST http://localhost:3000/register \
     -H "Content-Type: application/json" \
     -d '{"email":"organizer@example.com","password":"Organizer123","role":"organizer"}'
   ```

2. **Login**
   ```bash
   curl -X POST http://localhost:3000/login \
     -H "Content-Type: application/json" \
     -d '{"email":"organizer@example.com","password":"Organizer123"}'
   ```
   Save the token from the response.

3. **Create an Event**
   ```bash
   curl -X POST http://localhost:3000/events \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"title":"Tech Conference","description":"Annual tech event","date":"2024-06-15","time":"10:00"}'
   ```

4. **Register an Attendee**
   ```bash
   # First register as attendee
   curl -X POST http://localhost:3000/register \
     -H "Content-Type: application/json" \
     -d '{"email":"attendee@example.com","password":"Attendee123","role":"attendee"}'
   
   # Login and get token
   curl -X POST http://localhost:3000/login \
     -H "Content-Type: application/json" \
     -d '{"email":"attendee@example.com","password":"Attendee123"}'
   
   # Register for event (use event ID from step 3)
   curl -X POST http://localhost:3000/events/1/register \
     -H "Authorization: Bearer ATTENDEE_TOKEN"
   ```

5. **View All Events**
   ```bash
   curl -X GET http://localhost:3000/events \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

## Error Handling

The API implements comprehensive error handling:

- **Validation Errors**: Invalid input returns 400 with detailed messages
- **Authentication Errors**: Missing/invalid tokens return 401/403
- **Authorization Errors**: Unauthorized operations return 403
- **Not Found Errors**: Missing resources return 404
- **Server Errors**: Unexpected errors return 500

All error responses follow a consistent format:
```json
{
  "error": "Error Type",
  "message": "Human-readable error message",
  "details": []  // Optional: Additional error details
}
```

## Technologies Used

- **Express.js**: Web application framework
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT token generation and verification
- **express-validator**: Input validation middleware
- **dotenv**: Environment variable management

## Asynchronous Operations

The system uses async/await and Promises for:

1. **Password Hashing**: bcrypt operations are asynchronous
2. **Email Notifications**: Email sending is handled asynchronously
3. **Database Operations**: Prepared for async database operations

Email notifications are sent in the background and do not block API responses.

## Future Enhancements

Potential improvements for production:

- Database integration (MongoDB, PostgreSQL)
- Real email service integration (SendGrid, AWS SES)
- Event search and filtering
- Pagination for event listings
- File uploads for event images
- Event categories and tags
- Calendar integration
- Reminder notifications
- Analytics and reporting
- Admin dashboard API

## Notes

- This project uses in-memory data structures as specified. Data is lost on server restart.
- In production, replace with a persistent database (MongoDB, PostgreSQL, etc.).
- Email notifications are simulated (logged to console).
- JWT tokens expire after 24 hours.
- Always use HTTPS in production.
- Never commit `.env` files to version control.

## License

ISC
