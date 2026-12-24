const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/admin.controller');
const AdminModel = require('../models/admin.model');
const authMiddleware = require('../middleware/auth');
const { adminAuthRateLimiter, supportOtpRateLimiter } = require('../middleware/rateLimiters');
const SupportAgentAuthController = require('../controllers/supportAgentAuth.controller');
const { supportAuthMiddleware } = require('../middleware/auth');

// Bootstrap is open only until the first full-access admin has been created.
const signupGuard = async (req, res, next) => {
  try {
    if (await AdminModel.count() === 0) return next();
    return authMiddleware(req, res, next);
  } catch (error) {
    return next(error);
  }
};

router.post('/login', adminAuthRateLimiter, (req, res) => AdminController.login(req, res));
router.post('/support-auth/request-reset', supportOtpRateLimiter, SupportAgentAuthController.requestReset);
router.post('/support-auth/reset-password', supportOtpRateLimiter, SupportAgentAuthController.resetPassword);
router.post('/support-auth/change-password', supportAuthMiddleware, SupportAgentAuthController.changePassword);
router.post('/signup', adminAuthRateLimiter, signupGuard, (req, res) => AdminController.signup(req, res));
router.post('/profile', authMiddleware, (req, res) => AdminController.getProfile(req, res));
router.post('/get-all', authMiddleware, (req, res) => AdminController.getAll(req, res));

// Support account administration: only the existing full-access admin can manage staff.
router.post('/support-users', authMiddleware, (req, res) => AdminController.getSupportUsers(req, res));
router.post('/support-users/create', authMiddleware, (req, res) => AdminController.createSupportUser(req, res));
router.patch('/support-users/:id', authMiddleware, (req, res) => AdminController.updateSupportUser(req, res));

module.exports = router;
