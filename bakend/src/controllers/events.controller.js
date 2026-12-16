const EventsModel = require('../models/events.model');

class EventsController {
  // Get all events
  static async getAll(req, res) {
    try {
      const events = await EventsModel.getAll();
      
      res.status(200).json({
        success: true,
        data: events,
        count: events.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching events',
        error: error.message
      });
    }
  }

  // Get event by ID
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const event = await EventsModel.getById(id);

      if (!event) {
        return res.status(404).json({
          success: false,
          message: 'Event not found'
        });
      }

      res.status(200).json({
        success: true,
        data: event
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching event',
        error: error.message
      });
    }
  }

  // Create new event
  static async create(req, res) {
    try {
      const { title, details, url } = req.body;

      if (!title) {
        return res.status(400).json({
          success: false,
          message: 'Title is required'
        });
      }

      const event = await EventsModel.create({ title, details, url });

      res.status(201).json({
        success: true,
        message: 'Event created successfully',
        data: event
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error creating event',
        error: error.message
      });
    }
  }

  // Update event
  static async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const event = await EventsModel.update(id, updateData);

      if (!event) {
        return res.status(404).json({
          success: false,
          message: 'Event not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Event updated successfully',
        data: event
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error updating event',
        error: error.message
      });
    }
  }

  // Delete event
  static async delete(req, res) {
    try {
      const { id } = req.params;
      const deleted = await EventsModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Event not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Event deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting event',
        error: error.message
      });
    }
  }

  // Delete all events
  static async deleteAll(req, res) {
    try {
      const count = await EventsModel.deleteAll();

      res.status(200).json({
        success: true,
        message: `Deleted ${count} events`,
        deletedCount: count
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting events',
        error: error.message
      });
    }
  }
}

module.exports = EventsController;
