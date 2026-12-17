const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const PLACEHOLDER_PATTERN = /your-email|your-app|replace-with|PASTE_/i;
const DEV_OUTBOX_DIR = path.join(__dirname, '..', '..', 'dev-outbox');

let cachedTransporter = null;

function isSmtpConfigured() {
  const { SMTP_HOST, SMTP_EMAIL, SMTP_PASSWORD } = process.env;
  return Boolean(
    SMTP_HOST &&
      SMTP_EMAIL &&
      SMTP_PASSWORD &&
      !PLACEHOLDER_PATTERN.test(SMTP_EMAIL) &&
      !PLACEHOLDER_PATTERN.test(SMTP_PASSWORD)
  );
}

function isProduction() {
  return process.env.NODE_ENV === 'production';
}

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const port = parseInt(process.env.SMTP_PORT, 10) || 587;
  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465, // implicit TLS on 465, STARTTLS on 587
    requireTLS: port !== 465, // never fall back to plaintext on 587/25
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
    // Certificate verification stays ON (do not set rejectUnauthorized: false)
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });
  return cachedTransporter;
}

/**
 * Local development fallback: when SMTP credentials are not configured and we
 * are not in production, write the email to ./dev-outbox instead of sending it.
 * dev-outbox is git-ignored because leader emails contain a one-time password.
 */
function writeToDevOutbox(message) {
  fs.mkdirSync(DEV_OUTBOX_DIR, { recursive: true });
  const safeTo = String(message.to).replace(/[^a-z0-9@._-]/gi, '_');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const base = path.join(DEV_OUTBOX_DIR, `${stamp}_${safeTo}`);
  fs.writeFileSync(`${base}.html`, message.html || `<pre>${message.text || ''}</pre>`);
  fs.writeFileSync(
    `${base}.json`,
    JSON.stringify({ from: message.from, to: message.to, subject: message.subject, text: message.text }, null, 2)
  );
  console.log(`[dev-outbox] Email to ${message.to} saved: ${path.basename(base)}.html`);
  return { messageId: `dev-outbox:${path.basename(base)}` };
}

/**
 * Sends a single email.
 * @param {{ email: string, subject: string, message?: string, html?: string }} options
 *   `email` must be ONE recipient address; send separately per recipient so
 *   addresses are never exposed to other recipients.
 */
const sendEmail = async (options) => {
  const message = {
    from: `${process.env.FROM_NAME || 'CodeBug Hackathon'} <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html,
  };

  if (!isSmtpConfigured()) {
    if (isProduction()) {
      throw new Error('SMTP is not configured (SMTP_HOST / SMTP_EMAIL / SMTP_PASSWORD).');
    }
    return writeToDevOutbox(message);
  }

  const info = await getTransporter().sendMail(message);
  console.log('Email sent: %s', info.messageId);
  return info;
};

module.exports = sendEmail;
module.exports.isSmtpConfigured = isSmtpConfigured;
