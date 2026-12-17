const express = require('express');
const TeamDashboardController = require('../controllers/teamDashboard.controller');
const { requireTeamLeaderAuth } = require('../middleware/leaderAuth.middleware');

const router = express.Router();

// Team leader only: returns the logged-in leader's own team
router.get('/dashboard', requireTeamLeaderAuth, (req, res, next) =>
  TeamDashboardController.getDashboard(req, res, next)
);

module.exports = router;
