const express = require('express');
const router = express.Router();
const AboutUsController = require('../controllers/aboutUs.controller');
const authMiddleware = require('../middleware/auth');

// Public routes
router.get('/', AboutUsController.getAll);
router.get('/:id', AboutUsController.getById);

// Protected routes (require authentication)
router.post('/', authMiddleware, AboutUsController.create);
router.put('/:id', authMiddleware, AboutUsController.update);
router.delete('/:id', authMiddleware, AboutUsController.delete);
router.delete('/', authMiddleware, AboutUsController.deleteAll);

module.exports = router;
