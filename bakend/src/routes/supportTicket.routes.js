const express = require('express');
const router = express.Router();
const Controller = require('../controllers/supportTicket.controller');
const { supportAuthMiddleware } = require('../middleware/auth');
const { requireTeamLeaderAuth } = require('../middleware/leaderAuth.middleware');

// Team leader portal (HttpOnly cookie authentication)
router.post('/leader', requireTeamLeaderAuth, Controller.create);
router.get('/leader', requireTeamLeaderAuth, Controller.leaderList);
router.get('/leader/:id', requireTeamLeaderAuth, Controller.getOne);
router.post('/leader/:id/replies', requireTeamLeaderAuth, Controller.reply);

// Support workspace (Admin, Support Manager, Support Agent)
router.get('/staff', supportAuthMiddleware, Controller.staffList);
router.get('/staff/:id', supportAuthMiddleware, Controller.getOne);
router.post('/staff/:id/replies', supportAuthMiddleware, Controller.reply);
router.patch('/staff/:id', supportAuthMiddleware, Controller.update);
router.post('/staff/:id/notes', supportAuthMiddleware, Controller.internalNote);

module.exports = router;
