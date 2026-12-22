const express = require('express');
const TeamDashboardController = require('../controllers/teamDashboard.controller');
const { requireTeamLeaderAuth } = require('../middleware/leaderAuth.middleware');

const router = express.Router();

// Team leader only: returns the logged-in leader's own team
router.get('/dashboard', requireTeamLeaderAuth, (req, res, next) =>
  TeamDashboardController.getDashboard(req, res, next)
);

// Team leader only: edit one of the four fixed team member records before the deadline.
router.patch('/members/:memberKey', requireTeamLeaderAuth, (req, res, next) =>
  TeamDashboardController.updateMember(req, res, next)
);

module.exports = router;
