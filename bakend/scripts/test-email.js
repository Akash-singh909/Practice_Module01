/**
 * Sends one test email using the SMTP settings in .env.
 * Usage (from the bakend folder):
 *   npm run email:test                 -> sends to SMTP_EMAIL (yourself)
 *   npm run email:test -- someone@x.y  -> sends to that address
 * Never prints the SMTP password.
 */
require('dotenv').config({ quiet: true });
const nodemailer = require('nodemailer');
const { isSmtpConfigured } = require('../src/utils/sendEmail');

(async () => {
  if (!isSmtpConfigured()) {
    console.error('FAIL SMTP is not configured: set SMTP_EMAIL and SMTP_PASSWORD in bakend/.env');
    process.exit(1);
  }

  const to = process.argv[2] || process.env.SMTP_EMAIL;
  const port = parseInt(process.env.SMTP_PORT, 10) || 587;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: process.env.SMTP_EMAIL, pass: process.env.SMTP_PASSWORD },
  });

  try {
    console.log(`Checking login to ${process.env.SMTP_HOST}:${port} as ${process.env.SMTP_EMAIL} ...`);
    await transporter.verify();
    console.log('OK  SMTP login works');

    const info = await transporter.sendMail({
      from: `${process.env.FROM_NAME || 'CodeBug Hackathon'} <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
      to,
      subject: 'CodeBug Hackathon - test email',
      text: 'If you can read this, the CodeBug backend can send emails.',
      html: '<p>If you can read this, the <strong>CodeBug backend</strong> can send emails. ✅</p>',
    });
    console.log(`OK  Test email sent to ${to} (id ${info.messageId})`);
    console.log('    Check the inbox (and the Spam folder).');
  } catch (error) {
    console.error(`FAIL ${error.message}`);
    if (/535|Username and Password not accepted|BadCredentials/i.test(error.message)) {
      console.error('     Gmail rejected the login. Use a 16-character App Password (not your normal Gmail password),');
      console.error('     and make sure 2-Step Verification is ON for that Google account.');
    }
    process.exitCode = 1;
  }
})();
