const express = require('express');
const router = express.Router();
const EventsController = require('../controllers/events.controller');
const authMiddleware = require('../middleware/auth');

// Public routes
router.get('/', EventsController.getAll);
router.get('/:id', EventsController.getById);

// Protected routes (require authentication)
router.post('/', authMiddleware, EventsController.create);
router.put('/:id', authMiddleware, EventsController.update);
router.delete('/:id', authMiddleware, EventsController.delete);
router.delete('/', authMiddleware, EventsController.deleteAll);

module.exports = router;
