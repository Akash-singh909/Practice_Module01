const ProblemStatementsModel = require('../models/problemStatements.model');

class ProblemStatementsController {
  // Get problem statements (1 or 2)
  static async get(req, res) {
    try {
      res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
      const { num } = req.params;
      const collectionNum = parseInt(num);

      if (collectionNum !== 1 && collectionNum !== 2) {
        return res.status(400).json({
          success: false,
          message: 'Invalid collection number. Use 1 or 2'
        });
      }

      const data = await ProblemStatementsModel.get(collectionNum);

      res.status(200).json({
        success: true,
        data: data || { theme: '', ps: [] }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching problem statements',
        error: error.message
      });
    }
  }

  // Create or update problem statements
  static async createOrUpdate(req, res) {
    try {
      const { num } = req.params;
      const { theme, ps } = req.body;
      const collectionNum = parseInt(num);

      if (collectionNum !== 1 && collectionNum !== 2) {
        return res.status(400).json({
          success: false,
          message: 'Invalid collection number. Use 1 or 2'
        });
      }

      if (!theme) {
        return res.status(400).json({
          success: false,
          message: 'Theme is required'
        });
      }

      const data = await ProblemStatementsModel.createOrUpdate(collectionNum, { theme, ps });

      res.status(200).json({
        success: true,
        message: 'Problem statements saved successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error saving problem statements',
        error: error.message
      });
    }
  }

  // Add a new problem to existing theme
  static async addProblem(req, res) {
    try {
      const { num } = req.params;
      const { title, details } = req.body;
      const collectionNum = parseInt(num);

      if (collectionNum !== 1 && collectionNum !== 2) {
        return res.status(400).json({
          success: false,
          message: 'Invalid collection number. Use 1 or 2'
        });
      }

      if (!title || !details) {
        return res.status(400).json({
          success: false,
          message: 'Title and details are required'
        });
      }

      const success = await ProblemStatementsModel.addProblem(collectionNum, { title, details });

      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Problem statements not found. Create theme first.'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Problem added successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error adding problem',
        error: error.message
      });
    }
  }

  // Update specific problem
  static async updateProblem(req, res) {
    try {
      const { num, index } = req.params;
      const { title, details } = req.body;
      const collectionNum = parseInt(num);
      const problemIndex = Number(index);

      if (collectionNum !== 1 && collectionNum !== 2) {
        return res.status(400).json({
          success: false,
          message: 'Invalid collection number. Use 1 or 2'
        });
      }

      if (!Number.isInteger(problemIndex) || problemIndex < 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid problem index'
        });
      }

      if (!title || !details) {
        return res.status(400).json({
          success: false,
          message: 'Title and details are required'
        });
      }

      const success = await ProblemStatementsModel.updateProblem(collectionNum, problemIndex, { title, details });

      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Problem not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Problem updated successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error updating problem',
        error: error.message
      });
    }
  }

  // Delete specific problem
  static async deleteProblem(req, res) {
    try {
      const { num, index } = req.params;
      const collectionNum = parseInt(num);
      const problemIndex = Number(index);

      if (collectionNum !== 1 && collectionNum !== 2) {
        return res.status(400).json({
          success: false,
          message: 'Invalid collection number. Use 1 or 2'
        });
      }

      if (!Number.isInteger(problemIndex) || problemIndex < 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid problem index'
        });
      }

      const success = await ProblemStatementsModel.deleteProblem(collectionNum, problemIndex);

      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Problem not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Problem deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting problem',
        error: error.message
      });
    }
  }

  // Delete all problem statements
  static async deleteAll(req, res) {
    try {
      const { num } = req.params;
      const collectionNum = parseInt(num);

      if (collectionNum !== 1 && collectionNum !== 2) {
        return res.status(400).json({
          success: false,
          message: 'Invalid collection number. Use 1 or 2'
        });
      }

      const count = await ProblemStatementsModel.delete(collectionNum);

      res.status(200).json({
        success: true,
        message: `Deleted problem statements`,
        deletedCount: count
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting problem statements',
        error: error.message
      });
    }
  }
}

module.exports = ProblemStatementsController;
