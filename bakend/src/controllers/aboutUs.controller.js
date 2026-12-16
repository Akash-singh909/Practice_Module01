const AboutUsModel = require('../models/aboutUs.model');

class AboutUsController {
  // Get all about items
  static async getAll(req, res) {
    try {
      const items = await AboutUsModel.getAll();
      
      res.status(200).json({
        success: true,
        data: items,
        count: items.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching about items',
        error: error.message
      });
    }
  }

  // Get about item by ID
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const item = await AboutUsModel.getById(id);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'About item not found'
        });
      }

      res.status(200).json({
        success: true,
        data: item
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching about item',
        error: error.message
      });
    }
  }

  // Create new about item
  static async create(req, res) {
    try {
      const { title, details, url } = req.body;

      if (!title || !details) {
        return res.status(400).json({
          success: false,
          message: 'Title and details are required'
        });
      }

      const item = await AboutUsModel.create({ title, details, url });

      res.status(201).json({
        success: true,
        message: 'About item created successfully',
        data: item
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error creating about item',
        error: error.message
      });
    }
  }

  // Update about item
  static async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const item = await AboutUsModel.update(id, updateData);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'About item not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'About item updated successfully',
        data: item
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error updating about item',
        error: error.message
      });
    }
  }

  // Delete about item
  static async delete(req, res) {
    try {
      const { id } = req.params;
      const deleted = await AboutUsModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'About item not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'About item deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting about item',
        error: error.message
      });
    }
  }

  // Delete all about items
  static async deleteAll(req, res) {
    try {
      const count = await AboutUsModel.deleteAll();

      res.status(200).json({
        success: true,
        message: `Deleted ${count} about items`,
        deletedCount: count
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting about items',
        error: error.message
      });
    }
  }
}

module.exports = AboutUsController;
