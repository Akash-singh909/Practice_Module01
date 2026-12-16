const express = require('express');
const router = express.Router();
const GuidelinesController = require('../controllers/guidelines.controller');
const authMiddleware = require('../middleware/auth');

// Public routes
router.get('/', GuidelinesController.getAll);
router.get('/:id', GuidelinesController.getById);

// Protected routes (require authentication)
router.post('/', authMiddleware, GuidelinesController.create);
router.put('/:id', authMiddleware, GuidelinesController.update);
router.delete('/:id', authMiddleware, GuidelinesController.delete);
router.delete('/', authMiddleware, GuidelinesController.deleteAll);

module.exports = router;
