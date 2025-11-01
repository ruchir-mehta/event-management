// User Model - In-memory data store
// In production, this would be a database model

const users = [];

class User {
  constructor(email, password, role = 'attendee') {
    this.id = users.length + 1;
    this.email = email;
    this.password = password; // This will be hashed
    this.role = role; // 'organizer' or 'attendee'
    this.createdAt = new Date().toISOString();
  }

  static findOne(query) {
    return users.find(u => {
      if (query.email) return u.email === query.email;
      if (query.id) return u.id === query.id;
      return false;
    }) || null;
  }

  static create(userData) {
    const newUser = new User(
      userData.email,
      userData.password,
      userData.role || 'attendee'
    );
    users.push(newUser);
    return newUser;
  }

  static getAll() {
    return users;
  }

  toJSON() {
    return {
      id: this.id,
      email: this.email,
      role: this.role,
      createdAt: this.createdAt
    };
  }

  toJSONWithPassword() {
    return {
      id: this.id,
      email: this.email,
      password: this.password,
      role: this.role,
      createdAt: this.createdAt
    };
  }
}

module.exports = User;
