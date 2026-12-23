const WebsiteDataModel = require('../models/websiteData.model');
const {
  ScheduleModel,
  AgendaModel,
  SponsorModel,
  TechnicalCoordinatorModel,
  ConvenerModel,
  DeveloperModel,
  FAQModel
} = require('../models/section.model');


// The single Admin General Info date/time is stored as an ISO timestamp in IST.
// It is intentionally reused as both the homepage countdown target and the
// team-member editing deadline.
function normalizeEventDateTime(value) {
  if (typeof value !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}$/.test(value)) {
    return null;
  }
  const parsed = new Date(`${value}:00+05:30`);
  return Number.isFinite(parsed.getTime()) ? parsed.toISOString() : null;
}

class WebsiteDataController {
  // Get website info with all sections
  static async getWebsiteData(req, res) {
    try {
      const websiteInfo = await WebsiteDataModel.get();
      
      if (!websiteInfo) {
        return res.status(404).json({
          success: false,
          message: 'Website data not found'
        });
      }

      // Get all sections
      const schedule = await ScheduleModel.getAll();
      const agenda = await AgendaModel.getAll();
      const sponsors = await SponsorModel.getAll();
      const technical_coordinators = await TechnicalCoordinatorModel.getAll();
      const conveners = await ConvenerModel.getAll();
      const developers = await DeveloperModel.getAll();
      const faqs = await FAQModel.getAll();

      res.status(200).json({
        success: true,
        data: {
          ...websiteInfo,
          schedule,
          agenda,
          sponsors,
          technical_coordinators,
          conveners,
          developers,
          faqs
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Create website info with all sections
  static async createWebsiteData(req, res) {
    try {
      const {
        title,
        short_details,
        date_time,
        schedule,
        agenda,
        sponsors,
        technical_coordinators,
        conveners,
        developers,
        faqs
      } = req.body;

      const eventTimestamp = normalizeEventDateTime(date_time);
      if (!eventTimestamp) {
        return res.status(400).json({
          success: false,
          message: 'Select a valid event date and time. This also sets the team registration deadline.'
        });
      }

      // One timestamp drives both the homepage countdown and team-edit lock.
      const websiteInfo = await WebsiteDataModel.create({
        title,
        short_details,
        date_time: eventTimestamp,
        registration_deadline: eventTimestamp
      });

      const result = { websiteInfo };

      // Create sections if provided
      if (schedule && schedule.length > 0) {
        const items = await ScheduleModel.bulkCreate(schedule);
        result.schedule = items;
      }

      if (agenda && agenda.length > 0) {
        const items = await AgendaModel.bulkCreate(agenda);
        result.agenda = items;
      }

      if (sponsors && sponsors.length > 0) {
        const items = await SponsorModel.bulkCreate(sponsors);
        result.sponsors = items;
      }

      if (technical_coordinators && technical_coordinators.length > 0) {
        const items = await TechnicalCoordinatorModel.bulkCreate(technical_coordinators);
        result.technical_coordinators = items;
      }

      if (conveners && conveners.length > 0) {
        const items = await ConvenerModel.bulkCreate(conveners);
        result.conveners = items;
      }

      if (developers && developers.length > 0) {
        const items = await DeveloperModel.bulkCreate(developers);
        result.developers = items;
      }

      if (faqs && faqs.length > 0) {
        const items = await FAQModel.bulkCreate(faqs);
        result.faqs = items;
      }

      res.status(201).json({
        success: true,
        message: 'Website data created successfully',
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Update website info with sections
  static async updateWebsiteData(req, res) {
    try {
      const {
        title,
        short_details,
        date_time,
        schedule,
        agenda,
        sponsors,
        technical_coordinators,
        conveners,
        developers,
        faqs
      } = req.body;

      const result = {};

      // Updating the event date also updates the registration deadline.
      // Other General Info edits leave the existing timestamp unchanged.
      const websiteInfoUpdate = {
        title,
        short_details,
      };
      if (date_time !== undefined) {
        const eventTimestamp = normalizeEventDateTime(date_time);
        if (!eventTimestamp) {
          return res.status(400).json({
            success: false,
            message: 'Select a valid event date and time. This also sets the team registration deadline.'
          });
        }
        websiteInfoUpdate.date_time = eventTimestamp;
        websiteInfoUpdate.registration_deadline = eventTimestamp;
      }

      if (title !== undefined || short_details !== undefined || date_time !== undefined) {
        const websiteInfo = await WebsiteDataModel.update(websiteInfoUpdate);
        result.websiteInfo = websiteInfo;
      }

      // Replace sections if provided
      if (schedule !== undefined) {
        await ScheduleModel.deleteAll();
        if (schedule.length > 0) {
          const items = await ScheduleModel.bulkCreate(schedule);
          result.schedule = items;
        } else {
          result.schedule = [];
        }
      }

      if (agenda !== undefined) {
        await AgendaModel.deleteAll();
        if (agenda.length > 0) {
          const items = await AgendaModel.bulkCreate(agenda);
          result.agenda = items;
        } else {
          result.agenda = [];
        }
      }

      if (sponsors !== undefined) {
        await SponsorModel.deleteAll();
        if (sponsors.length > 0) {
          const items = await SponsorModel.bulkCreate(sponsors);
          result.sponsors = items;
        } else {
          result.sponsors = [];
        }
      }

      if (technical_coordinators !== undefined) {
        await TechnicalCoordinatorModel.deleteAll();
        if (technical_coordinators.length > 0) {
          const items = await TechnicalCoordinatorModel.bulkCreate(technical_coordinators);
          result.technical_coordinators = items;
        } else {
          result.technical_coordinators = [];
        }
      }

      if (conveners !== undefined) {
        await ConvenerModel.deleteAll();
        if (conveners.length > 0) {
          const items = await ConvenerModel.bulkCreate(conveners);
          result.conveners = items;
        } else {
          result.conveners = [];
        }
      }

      if (developers !== undefined) {
        await DeveloperModel.deleteAll();
        if (developers.length > 0) {
          const items = await DeveloperModel.bulkCreate(developers);
          result.developers = items;
        } else {
          result.developers = [];
        }
      }

      if (faqs !== undefined) {
        await FAQModel.deleteAll();
        if (faqs.length > 0) {
          const items = await FAQModel.bulkCreate(faqs);
          result.faqs = items;
        } else {
          result.faqs = [];
        }
      }

      if (Object.keys(result).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No data provided to update'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Website data updated successfully',
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Delete website info
  static async deleteWebsiteData(req, res) {
    try {
      const result = await WebsiteDataModel.delete();

      if (!result) {
        return res.status(404).json({
          success: false,
          message: 'Website data not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Website data deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Add new data to existing sections
  static async addNewData(req, res) {
    try {
      const {
        schedule,
        agenda,
        sponsors,
        technical_coordinators,
        conveners,
        developers,
        faqs
      } = req.body;

      const result = {};

      // Add to sections if provided
      if (schedule && schedule.length > 0) {
        const items = await ScheduleModel.bulkCreate(schedule);
        result.schedule = items;
      }

      if (agenda && agenda.length > 0) {
        const items = await AgendaModel.bulkCreate(agenda);
        result.agenda = items;
      }

      if (sponsors && sponsors.length > 0) {
        const items = await SponsorModel.bulkCreate(sponsors);
        result.sponsors = items;
      }

      if (technical_coordinators && technical_coordinators.length > 0) {
        const items = await TechnicalCoordinatorModel.bulkCreate(technical_coordinators);
        result.technical_coordinators = items;
      }

      if (conveners && conveners.length > 0) {
        const items = await ConvenerModel.bulkCreate(conveners);
        result.conveners = items;
      }

      if (developers && developers.length > 0) {
        const items = await DeveloperModel.bulkCreate(developers);
        result.developers = items;
      }

      if (faqs && faqs.length > 0) {
        const items = await FAQModel.bulkCreate(faqs);
        result.faqs = items;
      }

      if (Object.keys(result).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No data provided to add'
        });
      }

      res.status(201).json({
        success: true,
        message: 'New data added successfully',
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = WebsiteDataController;
