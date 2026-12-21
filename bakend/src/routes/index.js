const express = require('express');
const router = express.Router();
const websiteDataRoutes = require('./websiteData.routes');
const teamRoutes = require('./team.routes');
const adminRoutes = require('./admin.routes');
const guidelinesRoutes = require('./guidelines.routes');
const aboutUsRoutes = require('./aboutUs.routes');
const eventsRoutes = require('./events.routes');
const problemStatementsRoutes = require('./problemStatements.routes');
const leaderAuthRoutes = require('./leaderAuth.routes');
const teamDashboardRoutes = require('./teamDashboard.routes');
const supportTicketRoutes = require('./supportTicket.routes');

// Mount routes
router.use('/website-data', websiteDataRoutes);
router.use('/team', teamRoutes);
router.use('/admin', adminRoutes);
router.use('/guidelines', guidelinesRoutes);
router.use('/about-us', aboutUsRoutes);
router.use('/events', eventsRoutes);
router.use('/problem-statements', problemStatementsRoutes);
router.use('/v1/auth/leader', leaderAuthRoutes);
router.use('/v1/team', teamDashboardRoutes);
router.use('/support-tickets', supportTicketRoutes);

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'API is running',
    timestamp: new Date()
  });
});

module.exports = router;
