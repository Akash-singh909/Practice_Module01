const crypto = require('crypto');
const { getDB } = require('../config/database');
const { ObjectId } = require('mongodb');

// Readable alphabet without look-alike characters (no 0/O, 1/I/L)
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;
const MEMBER_KEYS = ['member2', 'member3', 'member4'];

const TEAM_STATUSES = ['registered', 'verified', 'rejected'];
const MEMBER_STATUSES = ['registered', 'verified', 'rejected'];
const EMAIL_STATUSES = ['pending', 'sent', 'failed'];

function generateTeamCode() {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    code += CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)];
  }
  return `CB-${code}`;
}

function isDuplicateTeamCode(error) {
  if (!error || error.code !== 11000) return false;
  return Boolean((error.keyPattern && error.keyPattern.team_code) || /team_code/.test(String(error.message || '')));
}

function hasMemberData(member) {
  return Boolean(member && (member.name || member.email || member.phone));
}

function withMemberDefaults(member) {
  if (!hasMemberData(member)) return {};
  return {
    ...member,
    registration_status: member.registration_status || 'registered',
    confirmation_email: member.confirmation_email || 'pending',
  };
}

class TeamModel {
  static collectionName = 'teams';
  static MEMBER_KEYS = MEMBER_KEYS;
  static TEAM_STATUSES = TEAM_STATUSES;
  static MEMBER_STATUSES = MEMBER_STATUSES;
  static EMAIL_STATUSES = EMAIL_STATUSES;
  static generateTeamCode = generateTeamCode;

  // Get all teams
  static async getAll() {
    const db = getDB();
    return await db.collection(this.collectionName).find().toArray();
  }

  // Get team by ID
  static async getById(id, session) {
    if (!ObjectId.isValid(id)) return null;
    const db = getDB();
    return await db.collection(this.collectionName).findOne(
      { _id: new ObjectId(id) },
      session ? { session } : {}
    );
  }

  // Create new team (assigns a unique, human-readable team_code)
  static async create(teamData) {
    const db = getDB();
    const now = new Date();
    const team = {
      team_name: teamData.team_name,
      team_code: generateTeamCode(),
      status: 'registered',
      leader: withMemberDefaults(teamData.leader || {}),
      member2: withMemberDefaults(teamData.member2),
      member3: withMemberDefaults(teamData.member3),
      member4: withMemberDefaults(teamData.member4),
      college_name: teamData.college_name,
      created_at: now,
      updated_at: now
    };

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const result = await db.collection(this.collectionName).insertOne(team);
        return { _id: result.insertedId, ...team };
      } catch (error) {
        if (!isDuplicateTeamCode(error)) throw error;
        delete team._id;
        team.team_code = generateTeamCode(); // extremely rare collision: retry
      }
    }
    throw new Error('Could not generate a unique team ID. Please try again.');
  }

  /**
   * Gives an older team (registered before team IDs existed) a team_code.
   * Only sets it if still missing, so concurrent calls cannot overwrite each other.
   */
  static async ensureTeamCode(team) {
    if (team.team_code) return team.team_code;
    const db = getDB();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const code = generateTeamCode();
      try {
        await db.collection(this.collectionName).updateOne(
          { _id: team._id, team_code: { $exists: false } },
          { $set: { team_code: code } }
        );
        const fresh = await db.collection(this.collectionName).findOne({ _id: team._id });
        if (fresh && fresh.team_code) return fresh.team_code;
      } catch (error) {
        if (!isDuplicateTeamCode(error)) throw error;
      }
    }
    throw new Error('Could not assign a team ID.');
  }

  /** Records whether each member's confirmation email was sent. statuses: { leader: 'sent', member2: 'failed', ... } */
  static async setConfirmationEmailStatuses(id, statuses) {
    const db = getDB();
    const $set = { updated_at: new Date() };
    for (const [key, status] of Object.entries(statuses)) {
      if ((key === 'leader' || MEMBER_KEYS.includes(key)) && EMAIL_STATUSES.includes(status)) {
        $set[`${key}.confirmation_email`] = status;
      }
    }
    await db.collection(this.collectionName).updateOne({ _id: new ObjectId(id) }, { $set });
  }

  // Update team by ID
  static async update(id, teamData) {
    const db = getDB();
    const updateData = {
      ...teamData,
      updated_at: new Date()
    };
    await db.collection(this.collectionName).updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );
    return await this.getById(id);
  }


  // Check whether an email is already used by another registered team.
  static async isEmailUsedByAnotherTeam(email, teamId) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized) return false;
    const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const exactEmail = new RegExp(`^${escaped}$`, 'i');
    const teamObjectId = teamId instanceof ObjectId ? teamId : new ObjectId(teamId);
    return Boolean(await getDB().collection(this.collectionName).findOne({
      _id: { $ne: teamObjectId },
      $or: [
        { 'leader.email': exactEmail },
        { 'member2.email': exactEmail },
        { 'member3.email': exactEmail },
        { 'member4.email': exactEmail },
      ],
    }, { projection: { _id: 1 } }));
  }

  // A single-document update keeps a replacement atomic: old member data is
  // replaced in one MongoDB operation, so the team is never left with 3 members.
  static async updateMemberSlot(teamId, memberKey, memberData, session) {
    if (!['leader', ...MEMBER_KEYS].includes(memberKey)) throw new Error('Invalid team member.');
    const result = await getDB().collection(this.collectionName).updateOne(
      { _id: teamId instanceof ObjectId ? teamId : new ObjectId(teamId) },
      { $set: { [memberKey]: memberData, updated_at: new Date() } },
      session ? { session } : {}
    );
    if (!result.matchedCount) return null;
    return this.getById(teamId, session);
  }

  // Delete team by ID
  static async delete(id, session) {
    if (!ObjectId.isValid(id)) throw new Error('Invalid team ID');
    const db = getDB();
    const result = await db.collection(this.collectionName).deleteOne(
      { _id: new ObjectId(id) },
      session ? { session } : {}
    );
    return result.deletedCount > 0;
  }

  // Delete all teams
  static async deleteAll() {
    const db = getDB();
    const result = await db.collection(this.collectionName).deleteMany({});
    return result.deletedCount;
  }
}

module.exports = TeamModel;
