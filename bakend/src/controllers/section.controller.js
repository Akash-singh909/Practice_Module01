const {
  ScheduleModel,
  AgendaModel,
  SponsorModel,
  TechnicalCoordinatorModel,
  ConvenerModel,
  DeveloperModel,
  FAQModel
} = require('../models/section.model');

// Map section names to models
const SECTION_MODELS = {
  schedule: ScheduleModel,
  agenda: AgendaModel,
  sponsors: SponsorModel,
  technical_coordinators: TechnicalCoordinatorModel,
  conveners: ConvenerModel,
  developers: DeveloperModel,
  faqs: FAQModel
};

class SectionController {
  // Get model for section
  static getModel(section) {
    const model = SECTION_MODELS[section];
    if (!model) {
      throw new Error(`Invalid section: ${section}`);
    }
    return model;
  }

  // Get all items in a section
  static async getAll(req, res) {
    try {
      const { section } = req.body;
      const model = this.getModel(section);
      const data = await model.getAll();

      res.status(200).json({
        success: true,
        section,
        count: data.length,
        data
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get single item by ID
  static async getById(req, res) {
    try {
      const { section, id } = req.body;
      const model = this.getModel(section);
      const data = await model.getById(id);

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Item not found'
        });
      }

      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Create new item
  static async create(req, res) {
    try {
      const { section, item } = req.body;
      const model = this.getModel(section);
      const data = await model.create(item);

      res.status(201).json({
        success: true,
        message: `Item added to ${section} successfully`,
        data
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Update item by ID
  static async update(req, res) {
    try {
      const { section, id, item } = req.body;
      const model = this.getModel(section);
      const data = await model.update(id, item);

      res.status(200).json({
        success: true,
        message: `Item in ${section} updated successfully`,
        data
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Delete item by ID
  static async delete(req, res) {
    try {
      const { section, id } = req.body;
      const model = this.getModel(section);
      await model.delete(id);

      res.status(200).json({
        success: true,
        message: `Item deleted from ${section} successfully`
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Delete all items in section
  static async deleteAll(req, res) {
    try {
      const { section } = req.body;
      const model = this.getModel(section);
      const count = await model.deleteAll();

      res.status(200).json({
        success: true,
        message: `Deleted ${count} items from ${section}`
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Bulk create items
  static async bulkCreate(req, res) {
    try {
      const { section, items } = req.body;
      
      if (!Array.isArray(items)) {
        return res.status(400).json({
          success: false,
          message: 'Items must be an array'
        });
      }

      const model = this.getModel(section);
      const createdItems = await model.bulkCreate(items);

      res.status(201).json({
        success: true,
        message: `Created ${createdItems.length} items in ${section}`,
        count: createdItems.length,
        data: createdItems
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = SectionController;
