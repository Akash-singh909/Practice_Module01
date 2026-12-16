const express = require('express');
const router = express.Router();
const WebsiteDataController = require('../controllers/websiteData.controller');
const SectionController = require('../controllers/section.controller');

// Website info routes - All POST requests
router.post('/get', WebsiteDataController.getWebsiteData);
router.post('/create', WebsiteDataController.createWebsiteData);
router.post('/update', WebsiteDataController.updateWebsiteData);
router.post('/delete', WebsiteDataController.deleteWebsiteData);
router.post('/add-new', WebsiteDataController.addNewData);

// Section routes - All POST requests, separate collections
router.post('/section/get-all', (req, res) => SectionController.getAll(req, res));
router.post('/section/get', (req, res) => SectionController.getById(req, res));
router.post('/section/create', (req, res) => SectionController.create(req, res));
router.post('/section/update', (req, res) => SectionController.update(req, res));
router.post('/section/delete', (req, res) => SectionController.delete(req, res));
router.post('/section/delete-all', (req, res) => SectionController.deleteAll(req, res));
router.post('/section/bulk-create', (req, res) => SectionController.bulkCreate(req, res));

module.exports = router;
