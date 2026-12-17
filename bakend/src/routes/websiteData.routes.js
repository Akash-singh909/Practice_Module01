const express = require('express');
const router = express.Router();
const WebsiteDataController = require('../controllers/websiteData.controller');
const SectionController = require('../controllers/section.controller');
const authMiddleware = require('../middleware/auth');

// Website info routes - All POST requests
// Public read (used by the public website)
router.post('/get', WebsiteDataController.getWebsiteData);
// Admin-only writes
router.post('/create', authMiddleware, WebsiteDataController.createWebsiteData);
router.post('/update', authMiddleware, WebsiteDataController.updateWebsiteData);
router.post('/delete', authMiddleware, WebsiteDataController.deleteWebsiteData);
router.post('/add-new', authMiddleware, WebsiteDataController.addNewData);

// Section routes - All POST requests, separate collections
// Public reads
router.post('/section/get-all', (req, res) => SectionController.getAll(req, res));
router.post('/section/get', (req, res) => SectionController.getById(req, res));
// Admin-only writes
router.post('/section/create', authMiddleware, (req, res) => SectionController.create(req, res));
router.post('/section/update', authMiddleware, (req, res) => SectionController.update(req, res));
router.post('/section/delete', authMiddleware, (req, res) => SectionController.delete(req, res));
router.post('/section/delete-all', authMiddleware, (req, res) => SectionController.deleteAll(req, res));
router.post('/section/bulk-create', authMiddleware, (req, res) => SectionController.bulkCreate(req, res));

module.exports = router;
