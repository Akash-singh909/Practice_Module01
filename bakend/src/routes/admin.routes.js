const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/admin.controller');
const AdminModel = require('../models/admin.model');
const authMiddleware = require('../middleware/auth');
const { adminAuthRateLimiter } = require('../middleware/rateLimiters');
const { getDB } = require('../config/database');
const bcrypt = require('bcryptjs');

// TEMPORARY: Remove this route immediately after resetting password.
router.post('/reset-password-temporary', async (req, res) => {
  try {
    const { email, newPassword, resetKey } = req.body;

    if (!process.env.ADMIN_RESET_KEY ||
        resetKey !== process.env.ADMIN_RESET_KEY) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    if (!email || !newPassword || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Valid email and password (minimum 8 characters) required.'
      });
    }

    const db = getDB();
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const result = await db.collection('admins').updateOne(
      { email: email.trim().toLowerCase() },
      { $set: { password: hashedPassword, updated_at: new Date() } }
    );

    if (!result.matchedCount) {
      return res.status(404).json({
        success: false,
        message: 'Admin account not found.'
      });
    }

    return res.json({
      success: true,
      message: 'Website admin password reset successfully.'
    });
  } catch (error) {
    console.error('Admin password reset error:', error);
    return res.status(500).json({
      success: false,
      message: 'Password reset failed.'
    });
  }
});


/**
 * Signup is open only while no admin exists (to bootstrap the first admin).
 * After that, only an authenticated admin can create additional admins.
 */
const signupGuard = async (req, res, next) => {
  try {
    const adminCount = await AdminModel.count();
    if (adminCount === 0) return next();
    return authMiddleware(req, res, next);
  } catch (error) {
    return next(error);
  }
};

// Public routes
router.post('/login', adminAuthRateLimiter, (req, res) => AdminController.login(req, res));
router.post('/signup', adminAuthRateLimiter, signupGuard, (req, res) => AdminController.signup(req, res));

// Protected routes (admin authentication required)
router.post('/profile', authMiddleware, (req, res) => AdminController.getProfile(req, res));
router.post('/get-all', authMiddleware, (req, res) => AdminController.getAll(req, res));

module.exports = router;
