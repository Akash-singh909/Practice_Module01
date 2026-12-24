const Ticket = require('../models/supportTicket.model');
const { ObjectId } = require('mongodb');
const AdminModel = require('../models/admin.model');

const isStaff = (req) => Boolean(req.admin);
const isAdminOrManager = (req) => ['admin', 'support_manager'].includes(req.admin?.role);
const isAssignedAgent = (ticket, req) => Boolean(ticket && req.admin?.role === 'support_agent' && ticket.assigned_to === req.admin.id);
const canViewStaff = (ticket, req) => isAdminOrManager(req) || req.admin?.role === 'support_agent';
const canWork = (ticket, req) => isAdminOrManager(req) || isAssignedAgent(ticket, req);

const safeTicket = (ticket, includeConversation = false, includeInternal = false) => {
  if (!ticket) return ticket;
  const copy = { ...ticket };
  if (!includeConversation) {
    delete copy.messages;
  } else if (!includeInternal) {
    copy.messages = (copy.messages || []).filter((message) => !message.internal);
  }
  return copy;
};

const memberOwnsTicket = (ticket, member) => (
  ticket.creator_id === member.id ||
  ((ticket.creator_email && ticket.creator_email === member.email) || (ticket.leader_email && ticket.leader_email === member.email))
);

class SupportTicketController {
  static async create(req, res) {
    try {
      const { subject, description, category, priority } = req.body;
      if (!subject?.trim() || !description?.trim()) {
        return res.status(400).json({ success: false, message: 'Subject and description are required.' });
      }
      if (subject.trim().length > 160 || description.trim().length > 5000) {
        return res.status(400).json({ success: false, message: 'Subject or description exceeds the allowed length.' });
      }
      const leader = req.teamLeader;
      const ticket = await Ticket.create({
        creator_id: leader.id,
        creator_role: 'team_leader',
        creator_name: leader.name,
        creator_email: leader.email,
        leader_id: leader.id,
        leader_name: leader.name,
        leader_email: leader.email,
        team_id: leader.team_id,
        team_name: leader.team_name,
        subject, description, category, priority,
      });
      return res.status(201).json({ success: true, message: 'Support ticket created.', data: safeTicket(ticket, true) });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async createMember(req, res) {
    try {
      const { subject, description, category, priority } = req.body;
      if (!subject?.trim() || !description?.trim()) {
        return res.status(400).json({ success: false, message: 'Subject and description are required.' });
      }
      if (subject.trim().length > 160 || description.trim().length > 5000) {
        return res.status(400).json({ success: false, message: 'Subject or description exceeds the allowed length.' });
      }
      const member = req.supportMember;
      const ticket = await Ticket.create({
        creator_id: member.id,
        creator_role: 'team_member',
        creator_name: member.name,
        creator_email: member.email,
        team_id: member.team_id,
        team_name: member.team_name,
        subject, description, category, priority,
      });
      return res.status(201).json({ success: true, message: 'Support ticket created.', data: safeTicket(ticket, true) });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async leaderList(req, res) {
    try {
      const filter = { leader_id: new ObjectId(req.teamLeader.id) };
      const [data, total] = await Promise.all([Ticket.list(filter), Ticket.count(filter)]);
      return res.json({ success: true, count: total, data: data.map((ticket) => safeTicket(ticket, true)) });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async memberList(req, res) {
    try {
      const filter = { $or: [{ creator_id: req.supportMember.id }, { creator_email: req.supportMember.email }, { leader_email: req.supportMember.email }] };
      const [data, total] = await Promise.all([Ticket.list(filter), Ticket.count(filter)]);
      return res.json({ success: true, count: total, data: data.map((ticket) => safeTicket(ticket, true)) });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async staffList(req, res) {
    try {
      const filter = {};
      if (Ticket.STATUSES.includes(req.query.status)) filter.status = req.query.status;
      if (Ticket.PRIORITIES.includes(req.query.priority)) filter.priority = req.query.priority;
      if (req.query.availability === 'available') {
        filter.assigned_to = null;
        filter.status = 'open';
      }
      const [data, total] = await Promise.all([
        Ticket.list(filter, {
          limit: Math.min(Number(req.query.limit) || 50, 100),
          skip: Math.max(Number(req.query.skip) || 0, 0),
        }),
        Ticket.count(filter),
      ]);
      // Option B: every agent sees ticket metadata/progress, never another agent's conversation.
      const visible = data.map((ticket) => safeTicket(
        ticket,
        req.admin.role !== 'support_agent' || isAssignedAgent(ticket, req),
        req.admin.role !== 'support_agent' || isAssignedAgent(ticket, req),
      ));
      return res.json({ success: true, count: total, data: visible });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getOne(req, res) {
    try {
      const ticket = await Ticket.getById(req.params.id);
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
      if (isStaff(req)) {
        if (!canViewStaff(ticket, req)) return res.status(403).json({ success: false, message: 'You cannot access this ticket.' });
        const maySeeConversation = req.admin.role !== 'support_agent' || isAssignedAgent(ticket, req);
        return res.json({ success: true, data: safeTicket(ticket, maySeeConversation, maySeeConversation) });
      }
      const owner = req.teamLeader
        ? String(ticket.leader_id || '') === req.teamLeader.id
        : memberOwnsTicket(ticket, req.supportMember);
      if (!owner) return res.status(403).json({ success: false, message: 'You cannot access this ticket.' });
      return res.json({ success: true, data: safeTicket(ticket, true) });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async reply(req, res) {
    try {
      const body = req.body.message?.trim();
      if (!body || body.length > 5000) return res.status(400).json({ success: false, message: 'Message is required (maximum 5000 characters).' });
      const ticket = await Ticket.getById(req.params.id);
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
      const staff = isStaff(req);
      if (staff) {
        if (!canWork(ticket, req)) return res.status(403).json({ success: false, message: 'Only the assigned agent or Admin can reply to this ticket.' });
      } else {
        const owner = req.teamLeader
          ? String(ticket.leader_id || '') === req.teamLeader.id
          : memberOwnsTicket(ticket, req.supportMember);
        if (!owner) return res.status(403).json({ success: false, message: 'You cannot access this ticket.' });
      }
      if (ticket.status === 'closed') return res.status(409).json({ success: false, message: 'This ticket is closed.' });
      const sender = staff ? req.admin : (req.teamLeader || req.supportMember);
      const message = {
        sender_id: String(sender.id),
        sender_name: sender.name || sender.email,
        sender_role: staff ? sender.role : (req.supportMember ? 'team_member' : 'team_leader'),
        body,
        internal: false,
        created_at: new Date(),
      };
      await Ticket.addMessage(req.params.id, message);
      const nextStatus = staff && ticket.status === 'awaiting_response'
        ? 'in_progress'
        : (!staff ? 'awaiting_response' : ticket.status);
      const updated = nextStatus !== ticket.status
        ? await Ticket.update(req.params.id, { status: nextStatus })
        : await Ticket.getById(req.params.id);
      return res.json({ success: true, message: 'Reply added.', data: safeTicket(updated, true, staff) });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async claim(req, res) {
    try {
      if (req.admin.role !== 'support_agent') {
        return res.status(403).json({ success: false, message: 'Only support agents can claim available tickets.' });
      }
      const claimed = await Ticket.claim(req.params.id, req.admin);
      if (!claimed) return res.status(409).json({ success: false, message: 'This ticket has already been claimed or is no longer available.' });
      return res.json({ success: true, message: 'Ticket claimed successfully.', data: safeTicket(claimed, true, true) });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async update(req, res) {
    try {
      const ticket = await Ticket.getById(req.params.id);
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
      if (!canWork(ticket, req)) return res.status(403).json({ success: false, message: 'Only the assigned agent or Admin can update this ticket.' });
      const patch = {};
      if (req.body.status) {
        if (!Ticket.STATUSES.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid ticket status.' });
        patch.status = req.body.status;
        if (req.body.status === 'resolved') patch.resolved_at = new Date();
        if (req.body.status === 'closed') patch.closed_at = new Date();
        if (req.body.status === 'in_progress') patch.closed_at = null;
      }
      if (req.body.priority) {
        if (!Ticket.PRIORITIES.includes(req.body.priority)) return res.status(400).json({ success: false, message: 'Invalid priority.' });
        patch.priority = req.body.priority;
      }
      if (req.body.assigned_to !== undefined) {
        if (!isAdminOrManager(req)) return res.status(403).json({ success: false, message: 'Only Admin or Support Manager can reassign tickets.' });
        if (req.body.assigned_to === null || req.body.assigned_to === '') {
          patch.assigned_to = null;
          patch.assigned_name = null;
          patch.claimed_at = null;
          if (ticket.status === 'in_progress') patch.status = 'open';
        } else {
          if (!ObjectId.isValid(req.body.assigned_to)) return res.status(400).json({ success: false, message: 'Invalid assignee ID.' });
          const assignee = await AdminModel.getById(req.body.assigned_to);
          if (!assignee || assignee.status === 'inactive' || !['support_agent', 'support_manager'].includes(assignee.role)) {
            return res.status(400).json({ success: false, message: 'Assignee must be an active support user.' });
          }
          patch.assigned_to = assignee._id.toString();
          patch.assigned_name = assignee.name || assignee.email;
          patch.claimed_at = new Date();
        }
      }
      if (!Object.keys(patch).length) return res.status(400).json({ success: false, message: 'No valid changes provided.' });
      const updated = await Ticket.update(req.params.id, patch);
      return res.json({ success: true, message: 'Ticket updated.', data: safeTicket(updated, true, true) });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async internalNote(req, res) {
    try {
      const ticket = await Ticket.getById(req.params.id);
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
      if (!isAdminOrManager(req) && !isAssignedAgent(ticket, req)) {
        return res.status(403).json({ success: false, message: 'Only Admin or the assigned agent can add internal notes.' });
      }
      const body = req.body.message?.trim();
      if (!body || body.length > 5000) return res.status(400).json({ success: false, message: 'Note is required (maximum 5000 characters).' });
      await Ticket.addMessage(req.params.id, {
        sender_id: req.admin.id,
        sender_name: req.admin.name || req.admin.email,
        sender_role: req.admin.role,
        body,
        internal: true,
        created_at: new Date(),
      });
      return res.json({ success: true, message: 'Internal note added.' });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = SupportTicketController;
