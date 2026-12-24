const express = require('express');
const router = express.Router();
const TeamController = require('../controllers/team.controller');
const authMiddleware = require('../middleware/auth');
const { registrationRateLimiter } = require('../middleware/rateLimiters');

// Public registration status and registration (rate limited because it sends emails)
router.get('/registration-status', (req, res) => TeamController.registrationStatus(req, res));
router.post('/create', registrationRateLimiter, (req, res) => TeamController.create(req, res));

// Admin only: team data contains participants' personal details
router.post('/get-all', authMiddleware, (req, res) => TeamController.getAll(req, res));
router.post('/get', authMiddleware, (req, res) => TeamController.getById(req, res));
router.post('/update', authMiddleware, (req, res) => TeamController.update(req, res));
router.post('/delete', authMiddleware, (req, res) => TeamController.delete(req, res));
router.post('/delete-all', authMiddleware, (req, res) => TeamController.deleteAll(req, res));

module.exports = router;
