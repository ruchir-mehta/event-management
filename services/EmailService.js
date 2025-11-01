// Email Service - Simulates email sending
// In production, this would integrate with actual email service (SendGrid, AWS SES, etc.)

class EmailService {
  /**
   * Simulate sending an email notification
   * @param {string} to - Recipient email address
   * @param {string} subject - Email subject
   * @param {string} body - Email body
   * @returns {Promise<boolean>} Success status
   */
  static async sendEmail(to, subject, body) {
    return new Promise((resolve) => {
      // Simulate async email sending delay
      setTimeout(() => {
        console.log('='.repeat(50));
        console.log('📧 EMAIL NOTIFICATION');
        console.log('='.repeat(50));
        console.log(`To: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`Body: ${body}`);
        console.log('='.repeat(50));
        console.log('✅ Email sent successfully (simulated)');
        console.log('='.repeat(50));
        
        // In production, this would be:
        // await emailProvider.send({ to, subject, body });
        resolve(true);
      }, 100); // Simulate 100ms delay
    });
  }

  /**
   * Send event registration confirmation email
   * @param {string} userEmail - User email address
   * @param {object} event - Event details
   * @returns {Promise<boolean>} Success status
   */
  static async sendRegistrationConfirmation(userEmail, event) {
    const subject = `Registration Confirmation: ${event.title}`;
    const body = `
Dear Attendee,

Thank you for registering for the following event:

Event: ${event.title}
Description: ${event.description || 'No description provided'}
Date: ${event.date}
Time: ${event.time}

We look forward to seeing you at the event!

Best regards,
Event Management Team
    `.trim();

    return await this.sendEmail(userEmail, subject, body);
  }

  /**
   * Send event creation notification to organizer
   * @param {string} organizerEmail - Organizer email address
   * @param {object} event - Event details
   * @returns {Promise<boolean>} Success status
   */
  static async sendEventCreatedNotification(organizerEmail, event) {
    const subject = `Event Created: ${event.title}`;
    const body = `
Dear Organizer,

Your event has been successfully created:

Event: ${event.title}
Description: ${event.description || 'No description provided'}
Date: ${event.date}
Time: ${event.time}

You can manage this event through the event management dashboard.

Best regards,
Event Management Team
    `.trim();

    return await this.sendEmail(organizerEmail, subject, body);
  }

  /**
   * Send event update notification
   * @param {string} organizerEmail - Organizer email address
   * @param {object} event - Updated event details
   * @returns {Promise<boolean>} Success status
   */
  static async sendEventUpdateNotification(organizerEmail, event) {
    const subject = `Event Updated: ${event.title}`;
    const body = `
Dear Organizer,

Your event has been successfully updated:

Event: ${event.title}
Description: ${event.description || 'No description provided'}
Date: ${event.date}
Time: ${event.time}

All registered participants have been notified.

Best regards,
Event Management Team
    `.trim();

    return await this.sendEmail(organizerEmail, subject, body);
  }

  /**
   * Send event cancellation notification to participants
   * @param {Array<string>} participantEmails - Array of participant email addresses
   * @param {object} event - Event details
   * @returns {Promise<boolean>} Success status
   */
  static async sendEventCancellationNotification(participantEmails, event) {
    const subject = `Event Cancelled: ${event.title}`;
    const body = `
Dear Attendee,

We regret to inform you that the following event has been cancelled:

Event: ${event.title}
Date: ${event.date}
Time: ${event.time}

We apologize for any inconvenience this may cause.

Best regards,
Event Management Team
    `.trim();

    // Send to all participants
    const promises = participantEmails.map(email => 
      this.sendEmail(email, subject, body)
    );
    
    await Promise.all(promises);
    return true;
  }
}

module.exports = EmailService;
