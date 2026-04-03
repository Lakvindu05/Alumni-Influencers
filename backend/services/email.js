const transporter = require('../config/mailer');

function getBaseUrl() {
  return process.env.APP_BASE_URL || 'http://localhost:3000';
}

async function sendVerificationEmail(toEmail, token, firstName = 'User') {
  const verifyUrl = `${getBaseUrl()}/api/auth/verify-email/${token}`;

  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: toEmail,
    subject: 'Verify your Alumni Influencer account',
    html: `
      <p>Hello ${firstName},</p>
      <p>Thank you for registering for Alumni Influencer.</p>
      <p>Please verify your email by clicking the link below:</p>
      <p><a href="${verifyUrl}">${verifyUrl}</a></p>
      <p>If you did not create this account, you can ignore this email.</p>
    `
  });
}

async function sendResetPasswordEmail(toEmail, token, firstName = 'User') {
  const resetUrl = `${getBaseUrl()}/api/auth/reset-password/${token}`;

  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: toEmail,
    subject: 'Reset your Alumni Influencer password',
    html: `
      <p>Hello ${firstName},</p>
      <p>We received a request to reset your password.</p>
      <p>Use the link below to reset it:</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>If you did not request a password reset, you can ignore this email.</p>
    `
  });
}

module.exports = {
  sendVerificationEmail,
  sendResetPasswordEmail
};