const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/admin.controller');
const authMiddleware = require('../middleware/auth');

// Public routes (no authentication required)
router.post('/signup', (req, res) => AdminController.signup(req, res));
router.post('/login', (req, res) => AdminController.login(req, res));

// Protected routes (authentication required)
router.post('/profile', authMiddleware, (req, res) => AdminController.getProfile(req, res));
router.post('/get-all', authMiddleware, (req, res) => AdminController.getAll(req, res));

module.exports = router;
