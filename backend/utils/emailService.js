const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const info = await transporter.sendMail({
      from: `"HR Recruitment System" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      text
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send failed:', error);
    return { success: false, error: error.message };
  }
};

const emailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to HR Recruitment System',
    html: `<h2>Welcome, ${name}!</h2><p>Your account has been created successfully.</p>`
  }),

  applicationReceived: (name, jobTitle) => ({
    subject: `Application Received - ${jobTitle}`,
    html: `<h2>Hi ${name},</h2><p>We have received your application for <strong>${jobTitle}</strong>. Our team will review it shortly.</p>`
  }),

  shortlisted: (name, jobTitle) => ({
    subject: `Congratulations! You've been shortlisted - ${jobTitle}`,
    html: `<h2>Hi ${name},</h2><p>Great news! You've been shortlisted for <strong>${jobTitle}</strong>. We'll contact you soon for the next steps.</p>`
  }),

  interviewScheduled: (name, jobTitle, date, time, mode, location) => ({
    subject: `Interview Scheduled - ${jobTitle}`,
    html: `<h2>Hi ${name},</h2>
    <p>Your interview for <strong>${jobTitle}</strong> has been scheduled.</p>
    <ul>
      <li><strong>Date:</strong> ${date}</li>
      <li><strong>Time:</strong> ${time}</li>
      <li><strong>Mode:</strong> ${mode}</li>
      <li><strong>Location/Link:</strong> ${location}</li>
    </ul>`
  }),

  rejected: (name, jobTitle, reason) => ({
    subject: `Application Update - ${jobTitle}`,
    html: `<h2>Hi ${name},</h2>
    <p>Thank you for your interest in <strong>${jobTitle}</strong>.</p>
    <p>After careful consideration, we have decided to move forward with other candidates.</p>
    ${reason ? `<p><strong>Feedback:</strong> ${reason}</p>` : ''}
    <p>We wish you the best in your job search.</p>`
  }),

  hired: (name, jobTitle) => ({
    subject: `Congratulations! Job Offer - ${jobTitle}`,
    html: `<h2>Hi ${name},</h2>
    <p>We are delighted to offer you the position of <strong>${jobTitle}</strong>!</p>
    <p>Welcome to the team!</p>`
  }),

  passwordReset: (name, resetLink) => ({
    subject: 'Password Reset Request',
    html: `<h2>Hi ${name},</h2>
    <p>You requested a password reset. Click the link below to reset your password:</p>
    <a href="${resetLink}">${resetLink}</a>
    <p>This link expires in 1 hour.</p>`
  }),

  emailVerification: (name, verifyLink) => ({
    subject: 'Verify Your Email',
    html: `<h2>Hi ${name},</h2>
    <p>Please verify your email by clicking the link below:</p>
    <a href="${verifyLink}">${verifyLink}</a>`
  })
};

module.exports = { sendEmail, emailTemplates };
