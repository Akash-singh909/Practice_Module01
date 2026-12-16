const express = require('express');
const router = express.Router();
const TeamController = require('../controllers/team.controller');

// Team routes - All POST requests
router.post('/get-all', (req, res) => TeamController.getAll(req, res));
router.post('/get', (req, res) => TeamController.getById(req, res));
router.post('/create', (req, res) => TeamController.create(req, res));
router.post('/update', (req, res) => TeamController.update(req, res));
router.post('/delete', (req, res) => TeamController.delete(req, res));
router.post('/delete-all', (req, res) => TeamController.deleteAll(req, res));

module.exports = router;
