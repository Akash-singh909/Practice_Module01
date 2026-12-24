const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');

const STATUSES = ['open', 'in_progress', 'awaiting_response', 'resolved', 'closed'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'];
const CATEGORIES = ['technical', 'registration', 'team', 'event', 'account', 'other'];
const collection = () => getDB().collection('support_tickets');
const validId = (id) => ObjectId.isValid(id);

class SupportTicketModel {
  static async ensureIndexes() {
    await Promise.all([
      collection().createIndex({ ticket_number: 1 }, { unique: true }),
      collection().createIndex({ leader_id: 1, created_at: -1 }),
      collection().createIndex({ creator_id: 1, created_at: -1 }),
      collection().createIndex({ status: 1, priority: 1, updated_at: -1 }),
      collection().createIndex({ assigned_to: 1, status: 1, updated_at: -1 }),
    ]);
  }

  static async create(data) {
    const now = new Date();
    const creatorId = data.creator_id || data.leader_id;
    const creatorRole = data.creator_role || 'team_leader';
    const creatorName = data.creator_name || data.leader_name || '';
    const creatorEmail = data.creator_email || data.leader_email;
    const ticket = {
      ticket_number: `CB-${now.getTime().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      creator_id: String(creatorId),
      creator_role: creatorRole,
      creator_name: creatorName,
      creator_email: creatorEmail,
      leader_id: data.leader_id && validId(data.leader_id) ? new ObjectId(data.leader_id) : null,
      leader_name: data.leader_name || (creatorRole === 'team_leader' ? creatorName : ''),
      leader_email: data.leader_email || (creatorRole === 'team_leader' ? creatorEmail : ''),
      team_id: validId(data.team_id) ? new ObjectId(data.team_id) : null,
      team_name: data.team_name || '',
      subject: data.subject.trim(),
      description: data.description.trim(),
      category: CATEGORIES.includes(data.category) ? data.category : 'other',
      priority: PRIORITIES.includes(data.priority) ? data.priority : 'normal',
      status: 'open',
      assigned_to: null,
      assigned_name: null,
      claimed_at: null,
      messages: [{
        sender_id: String(creatorId),
        sender_name: creatorName || 'Team Member',
        sender_role: creatorRole,
        body: data.description.trim(),
        internal: false,
        created_at: now,
      }],
      created_at: now,
      updated_at: now,
      resolved_at: null,
      closed_at: null,
    };
    await collection().insertOne(ticket);
    return ticket;
  }

  static async getById(id) {
    return validId(id) ? collection().findOne({ _id: new ObjectId(id) }) : null;
  }

  static async list(filter = {}, { skip = 0, limit = 30 } = {}) {
    return collection().find(filter).sort({ updated_at: -1 }).skip(skip).limit(limit).toArray();
  }

  static async count(filter = {}) {
    return collection().countDocuments(filter);
  }

  static async update(id, update) {
    if (!validId(id)) return null;
    await collection().updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...update, updated_at: new Date() } },
    );
    return this.getById(id);
  }

  // Atomic claim: only one active agent can claim an unassigned open ticket.
  static async claim(id, agent) {
    if (!validId(id)) return null;
    return collection().findOneAndUpdate(
      { _id: new ObjectId(id), assigned_to: null, status: 'open' },
      {
        $set: {
          assigned_to: String(agent.id),
          assigned_name: agent.name || agent.email,
          claimed_at: new Date(),
          status: 'in_progress',
          updated_at: new Date(),
        },
      },
      { returnDocument: 'after' },
    );
  }

  static async addMessage(id, message) {
    if (!validId(id)) return null;
    await collection().updateOne(
      { _id: new ObjectId(id) },
      { $push: { messages: message }, $set: { updated_at: new Date() } },
    );
    return this.getById(id);
  }

  static STATUSES = STATUSES;
  static PRIORITIES = PRIORITIES;
  static CATEGORIES = CATEGORIES;
}

module.exports = SupportTicketModel;
