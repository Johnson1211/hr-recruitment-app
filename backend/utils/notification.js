const { Notification } = require('../models');
const { sendEmail, emailTemplates } = require('./emailService');

const createNotification = async ({ user_id, title, message, type, related_id, related_type, send_email = false }) => {
  try {
    const notification = await Notification.create({
      user_id,
      title,
      message,
      type,
      related_id,
      related_type
    });

    if (send_email) {
      const user = await require('../models').User.findByPk(user_id, { attributes: ['email', 'name'] });
      if (user) {
        await sendEmail({
          to: user.email,
          subject: title,
          html: `<h2>Hi ${user.name},</h2><p>${message}</p>`
        });
        notification.sent_via_email = true;
        notification.email_sent_at = new Date();
        await notification.save();
      }
    }

    return notification;
  } catch (error) {
    console.error('Notification creation failed:', error);
    return null;
  }
};

module.exports = { createNotification };
