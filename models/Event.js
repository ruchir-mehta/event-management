// Event Model - In-memory data store
// In production, this would be a database model

const events = [];

class Event {
  constructor(title, description, date, time, organizerId) {
    this.id = events.length + 1;
    this.title = title;
    this.description = description;
    this.date = date; // Format: YYYY-MM-DD
    this.time = time; // Format: HH:MM
    this.organizerId = organizerId;
    this.participants = []; // Array of user IDs
    this.createdAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  static findById(id) {
    return events.find(e => e.id === id) || null;
  }

  static findByOrganizerId(organizerId) {
    return events.filter(e => e.organizerId === organizerId);
  }

  static findUserRegisteredEvents(userId) {
    return events.filter(e => e.participants.includes(userId));
  }

  static create(eventData) {
    const newEvent = new Event(
      eventData.title,
      eventData.description,
      eventData.date,
      eventData.time,
      eventData.organizerId
    );
    events.push(newEvent);
    return newEvent;
  }

  static getAll() {
    return events;
  }

  static update(id, updates) {
    const event = this.findById(id);
    if (!event) return null;

    if (updates.title !== undefined) event.title = updates.title;
    if (updates.description !== undefined) event.description = updates.description;
    if (updates.date !== undefined) event.date = updates.date;
    if (updates.time !== undefined) event.time = updates.time;
    event.updatedAt = new Date().toISOString();

    return event;
  }

  static delete(id) {
    const index = events.findIndex(e => e.id === id);
    if (index === -1) return false;
    events.splice(index, 1);
    return true;
  }

  addParticipant(userId) {
    if (!this.participants.includes(userId)) {
      this.participants.push(userId);
      this.updatedAt = new Date().toISOString();
      return true;
    }
    return false; // Already registered
  }

  removeParticipant(userId) {
    const index = this.participants.indexOf(userId);
    if (index !== -1) {
      this.participants.splice(index, 1);
      this.updatedAt = new Date().toISOString();
      return true;
    }
    return false; // Not registered
  }

  isParticipant(userId) {
    return this.participants.includes(userId);
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      date: this.date,
      time: this.time,
      organizerId: this.organizerId,
      participants: this.participants,
      participantCount: this.participants.length,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Event;
