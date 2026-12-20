const express = require('express');
const { rateLimit } = require('express-rate-limit');
const LeaderAuthController = require('../controllers/leaderAuth.controller');
const { leaderLoginRateLimiter, requireTeamLeaderAuth } = require('../middleware/leaderAuth.middleware');

const router = express.Router();
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, code: 'RESET_RATE_LIMITED', message: 'Too many password reset requests. Try again in 15 minutes.' },
});

router.post('/login', leaderLoginRateLimiter, (req, res, next) => LeaderAuthController.login(req, res, next));
router.post('/forgot-password/request', passwordResetLimiter, (req, res, next) => LeaderAuthController.requestPasswordReset(req, res, next));
router.post('/forgot-password/reset', passwordResetLimiter, (req, res, next) => LeaderAuthController.resetPassword(req, res, next));
router.post('/change-password', requireTeamLeaderAuth, (req, res, next) => LeaderAuthController.changePassword(req, res, next));
router.get('/session', requireTeamLeaderAuth, (req, res) => LeaderAuthController.getSession(req, res));
router.post('/logout', (req, res, next) => LeaderAuthController.logout(req, res, next));

module.exports = router;
