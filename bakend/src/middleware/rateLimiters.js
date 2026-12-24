const { rateLimit } = require('express-rate-limit');

function limitHandler(message) {
  return (req, res) => {
    const resetTime = req.rateLimit?.resetTime
      ? new Date(req.rateLimit.resetTime).getTime()
      : Date.now() + 60 * 1000;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetTime - Date.now()) / 1000));
    res.set('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({
      success: false,
      code: 'RATE_LIMITED',
      retryAfterSeconds,
      message,
    });
  };
}

const intFromEnv = (name, fallback) => {
  const value = parseInt(process.env[name], 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

/**
 * Team registration triggers several outbound emails, so limit it per IP to
 * prevent the endpoint from being abused as an email relay.
 * Default: 5 registration attempts per IP per hour.
 */
const registrationRateLimiter = rateLimit({
  windowMs: intFromEnv('REGISTRATION_RATE_WINDOW_MINUTES', 60) * 60 * 1000,
  limit: intFromEnv('REGISTRATION_RATE_MAX', 5),
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler('Too many registration attempts from this network. Please try again later.'),
});

/**
 * Brute-force protection for admin login/signup.
 * Default: 10 failed attempts per IP per 15 minutes.
 */
const supportOtpRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler('Too many support verification attempts. Please try again in 15 minutes.'),
});

const adminAuthRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler('Too many admin authentication attempts. Please try again in 15 minutes.'),
});

module.exports = {
  registrationRateLimiter,
  adminAuthRateLimiter,
  supportOtpRateLimiter,
};
