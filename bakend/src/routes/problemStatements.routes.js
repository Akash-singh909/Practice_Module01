const express = require('express');
const router = express.Router();
const ProblemStatementsController = require('../controllers/problemStatements.controller');
const authMiddleware = require('../middleware/auth');

// Public routes
router.get('/:num', ProblemStatementsController.get); // num = 1 or 2

// Protected routes (require authentication)
router.post('/:num', authMiddleware, ProblemStatementsController.createOrUpdate);
router.post('/:num/problems', authMiddleware, ProblemStatementsController.addProblem);
router.put('/:num/problems/:index', authMiddleware, ProblemStatementsController.updateProblem);
router.delete('/:num/problems/:index', authMiddleware, ProblemStatementsController.deleteProblem);
router.delete('/:num', authMiddleware, ProblemStatementsController.deleteAll);

module.exports = router;
