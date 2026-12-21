const Ticket = require('../models/supportTicket.model');
const { ObjectId } = require('mongodb');

const safeTicket = (ticket, includeInternal = false) => {
  if (!ticket) return ticket;
  const copy = { ...ticket };
  if (!includeInternal) copy.messages = (copy.messages || []).filter((m) => !m.internal);
  return copy;
};
const isStaff = (req) => Boolean(req.admin);
const canSee = (ticket, req) => req.admin?.role === 'admin' || req.admin?.role === 'support_manager' || (req.admin?.role === 'support_agent' && ticket.assigned_to === req.admin.id);

class SupportTicketController {
  static async create(req, res) {
    try {
      const { subject, description, category, priority } = req.body;
      if (!subject?.trim() || !description?.trim()) return res.status(400).json({ success: false, message: 'Subject and description are required.' });
      if (subject.trim().length > 160 || description.trim().length > 5000) return res.status(400).json({ success: false, message: 'Subject or description exceeds the allowed length.' });
      const leader = req.teamLeader;
      const ticket = await Ticket.create({ leader_id: leader.id, team_id: leader.team_id, leader_name: leader.name, leader_email: leader.email, team_name: leader.team_name, subject, description, category, priority });
      return res.status(201).json({ success: true, message: 'Support ticket created.', data: safeTicket(ticket) });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
  }
  static async leaderList(req, res) {
    try {
      const filter = { leader_id: new ObjectId(req.teamLeader.id) };
      const [data, total] = await Promise.all([Ticket.list(filter), Ticket.count(filter)]);
      return res.json({ success: true, count: total, data: data.map((t) => safeTicket(t)) });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
  }
  static async staffList(req, res) {
    try {
      const filter = {};
      if (req.admin.role === 'support_agent') filter.assigned_to = req.admin.id;
      if (Ticket.STATUSES.includes(req.query.status)) filter.status = req.query.status;
      if (Ticket.PRIORITIES.includes(req.query.priority)) filter.priority = req.query.priority;
      const [data, total] = await Promise.all([Ticket.list(filter, { limit: Math.min(Number(req.query.limit) || 30, 100), skip: Math.max(Number(req.query.skip) || 0, 0) }), Ticket.count(filter)]);
      return res.json({ success: true, count: total, data: data.map((t) => safeTicket(t, true)) });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
  }
  static async getOne(req, res) {
    try {
      const ticket = await Ticket.getById(req.params.id);
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
      if (isStaff(req) ? !canSee(ticket, req) : ticket.leader_id.toString() !== req.teamLeader.id) return res.status(403).json({ success: false, message: 'You cannot access this ticket.' });
      return res.json({ success: true, data: safeTicket(ticket, isStaff(req)) });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
  }
  static async reply(req, res) {
    try {
      const body = req.body.message?.trim();
      if (!body || body.length > 5000) return res.status(400).json({ success: false, message: 'Message is required (maximum 5000 characters).' });
      const ticket = await Ticket.getById(req.params.id);
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
      if (isStaff(req) ? !canSee(ticket, req) : ticket.leader_id.toString() !== req.teamLeader.id) return res.status(403).json({ success: false, message: 'You cannot access this ticket.' });
      if (ticket.status === 'closed') return res.status(409).json({ success: false, message: 'This ticket is closed.' });
      const sender = isStaff(req) ? req.admin : req.teamLeader;
      const message = { sender_id: sender.id, sender_name: sender.name || sender.email, sender_role: isStaff(req) ? sender.role : 'team_leader', body, internal: false, created_at: new Date() };
      const update = isStaff(req) && ticket.status === 'awaiting_response' ? { status: 'in_progress' } : (!isStaff(req) ? { status: 'awaiting_response' } : {});
      await Ticket.addMessage(req.params.id, message);
      const updated = Object.keys(update).length ? await Ticket.update(req.params.id, update) : await Ticket.getById(req.params.id);
      return res.json({ success: true, message: 'Reply added.', data: safeTicket(updated, isStaff(req)) });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
  }
  static async update(req, res) {
    try {
      const ticket = await Ticket.getById(req.params.id);
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
      if (!canSee(ticket, req)) return res.status(403).json({ success: false, message: 'You cannot access this ticket.' });
      const patch = {};
      if (req.body.status) {
        if (!Ticket.STATUSES.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid ticket status.' });
        patch.status = req.body.status;
        if (req.body.status === 'resolved') patch.resolved_at = new Date();
        if (req.body.status === 'closed') patch.closed_at = new Date();
      }
      if (req.body.priority) {
        if (!Ticket.PRIORITIES.includes(req.body.priority)) return res.status(400).json({ success: false, message: 'Invalid priority.' });
        patch.priority = req.body.priority;
      }
      if (req.body.assigned_to !== undefined) {
        if (!['admin', 'support_manager'].includes(req.admin.role)) return res.status(403).json({ success: false, message: 'Only Admin or Support Manager can assign tickets.' });
        if (req.body.assigned_to === null || req.body.assigned_to === '') { patch.assigned_to = null; patch.assigned_name = null; }
        else {
          if (!ObjectId.isValid(req.body.assigned_to)) return res.status(400).json({ success: false, message: 'Invalid assignee ID.' });
          const assignee = await require('../models/admin.model').getById(req.body.assigned_to);
          if (!assignee || assignee.status === 'inactive' || !['support_agent', 'support_manager'].includes(assignee.role)) return res.status(400).json({ success: false, message: 'Assignee must be an active support user.' });
          patch.assigned_to = assignee._id.toString(); patch.assigned_name = assignee.name || assignee.email;
        }
      }
      if (!Object.keys(patch).length) return res.status(400).json({ success: false, message: 'No valid changes provided.' });
      const updated = await Ticket.update(req.params.id, patch);
      return res.json({ success: true, message: 'Ticket updated.', data: safeTicket(updated, true) });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
  }
  static async internalNote(req, res) {
    try {
      const body = req.body.message?.trim();
      if (!body || body.length > 5000) return res.status(400).json({ success: false, message: 'Note is required (maximum 5000 characters).' });
      const ticket = await Ticket.getById(req.params.id);
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
      if (!canSee(ticket, req)) return res.status(403).json({ success: false, message: 'You cannot access this ticket.' });
      await Ticket.addMessage(req.params.id, { sender_id: req.admin.id, sender_name: req.admin.name || req.admin.email, sender_role: req.admin.role, body, internal: true, created_at: new Date() });
      return res.json({ success: true, message: 'Internal note added.' });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
  }
}
module.exports = SupportTicketController;
