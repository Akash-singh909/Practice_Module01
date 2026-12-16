const GuidelinesModel = require('../models/guidelines.model');

class GuidelinesController {
  // Get all guidelines
  static async getAll(req, res) {
    try {
      const guidelines = await GuidelinesModel.getAll();
      
      res.status(200).json({
        success: true,
        data: guidelines,
        count: guidelines.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching guidelines',
        error: error.message
      });
    }
  }

  // Get guideline by ID
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const guideline = await GuidelinesModel.getById(id);

      if (!guideline) {
        return res.status(404).json({
          success: false,
          message: 'Guideline not found'
        });
      }

      res.status(200).json({
        success: true,
        data: guideline
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching guideline',
        error: error.message
      });
    }
  }

  // Create new guideline
  static async create(req, res) {
    try {
      const { title, details } = req.body;

      if (!title) {
        return res.status(400).json({
          success: false,
          message: 'Title is required'
        });
      }

      const guideline = await GuidelinesModel.create({ title, details });

      res.status(201).json({
        success: true,
        message: 'Guideline created successfully',
        data: guideline
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error creating guideline',
        error: error.message
      });
    }
  }

  // Update guideline
  static async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const guideline = await GuidelinesModel.update(id, updateData);

      if (!guideline) {
        return res.status(404).json({
          success: false,
          message: 'Guideline not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Guideline updated successfully',
        data: guideline
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error updating guideline',
        error: error.message
      });
    }
  }

  // Delete guideline
  static async delete(req, res) {
    try {
      const { id } = req.params;
      const deleted = await GuidelinesModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Guideline not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Guideline deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting guideline',
        error: error.message
      });
    }
  }

  // Delete all guidelines
  static async deleteAll(req, res) {
    try {
      const count = await GuidelinesModel.deleteAll();

      res.status(200).json({
        success: true,
        message: `Deleted ${count} guidelines`,
        deletedCount: count
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting guidelines',
        error: error.message
      });
    }
  }
}

module.exports = GuidelinesController;
