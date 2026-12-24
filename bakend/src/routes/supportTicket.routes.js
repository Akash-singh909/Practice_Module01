const express = require('express');
const router = express.Router();
const Controller = require('../controllers/supportTicket.controller');
const MemberAuthController = require('../controllers/supportMemberAuth.controller');
const { supportAuthMiddleware } = require('../middleware/auth');
const { requireTeamLeaderAuth } = require('../middleware/leaderAuth.middleware');
const { requireSupportMemberAuth } = require('../middleware/supportMemberAuth.middleware');
const { supportOtpRateLimiter } = require('../middleware/rateLimiters');

// Registered team members (including team leaders) verify their registered email with OTP.
router.post('/member/request-otp', supportOtpRateLimiter, MemberAuthController.requestOtp);
router.post('/member/verify-otp', supportOtpRateLimiter, MemberAuthController.verifyOtp);
router.get('/member/me', requireSupportMemberAuth, MemberAuthController.me);
router.post('/member/logout', MemberAuthController.logout);
router.post('/member', requireSupportMemberAuth, Controller.createMember);
router.get('/member', requireSupportMemberAuth, Controller.memberList);
router.get('/member/:id', requireSupportMemberAuth, Controller.getOne);
router.post('/member/:id/replies', requireSupportMemberAuth, Controller.reply);

// Legacy leader-cookie endpoints remain available for existing integrations.
router.post('/leader', requireTeamLeaderAuth, Controller.create);
router.get('/leader', requireTeamLeaderAuth, Controller.leaderList);
router.get('/leader/:id', requireTeamLeaderAuth, Controller.getOne);
router.post('/leader/:id/replies', requireTeamLeaderAuth, Controller.reply);

// Staff workspace: all staff can see ticket metadata; conversations are permission-filtered.
router.get('/staff', supportAuthMiddleware, Controller.staffList);
router.get('/staff/:id', supportAuthMiddleware, Controller.getOne);
router.post('/staff/:id/claim', supportAuthMiddleware, Controller.claim);
router.post('/staff/:id/replies', supportAuthMiddleware, Controller.reply);
router.patch('/staff/:id', supportAuthMiddleware, Controller.update);
router.post('/staff/:id/notes', supportAuthMiddleware, Controller.internalNote);

module.exports = router;
