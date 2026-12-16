const express = require('express');
const LeaderAuthController = require('../controllers/leaderAuth.controller');
const {
  leaderLoginRateLimiter,
  requireTeamLeaderAuth,
} = require('../middleware/leaderAuth.middleware');

const router = express.Router();

router.post('/login', leaderLoginRateLimiter, (req, res, next) =>
  LeaderAuthController.login(req, res, next)
);

router.get('/session', requireTeamLeaderAuth, (req, res) =>
  LeaderAuthController.getSession(req, res)
);

router.post('/logout', (req, res, next) =>
  LeaderAuthController.logout(req, res, next)
);

module.exports = router;
