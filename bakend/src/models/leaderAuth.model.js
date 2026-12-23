const bcrypt = require('bcryptjs');
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const { normalizeEmail } = require('../utils/leaderPassword');
const BCRYPT_SALT_ROUNDS = 12;

class LeaderAuthModel {
  static collectionName = 'team_leaders';
  static revokedCollectionName = 'revoked_tokens';
  static async ensureIndexes() {
    const db = getDB();
    await Promise.all([
      db.collection(this.collectionName).createIndex({ email: 1 }, { unique: true }),
      db.collection(this.revokedCollectionName).createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 }),
      db.collection(this.revokedCollectionName).createIndex({ jti: 1 }, { unique: true }),
    ]);
  }
  static sanitizeLeader(doc) {
    if (!doc) return null;
    return { id: doc._id?.toString(), email: doc.email, name: doc.name, team_id: doc.team_id?.toString(), team_name: doc.team_name, role: doc.role, last_login_at: doc.last_login_at || null };
  }
  static async createLeaderAccount({ teamId, teamName, name, email, phone, plainPassword }) {
    const normalizedEmail = normalizeEmail(email);
    if (await this.findByEmail(normalizedEmail)) throw new Error('A team leader with this email is already registered');
    const now = new Date();
    const doc = { team_id: teamId instanceof ObjectId ? teamId : new ObjectId(teamId), team_name: teamName, name: (name || '').trim(), email: normalizedEmail, phone: (phone || '').trim(), role: 'team_leader', password_hash: await bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS), is_active: true, failed_login_attempts: 0, lock_until: null, token_version: 0, last_login_at: null, created_at: now, updated_at: now };
    const result = await getDB().collection(this.collectionName).insertOne(doc);
    return this.sanitizeLeader({ _id: result.insertedId, ...doc });
  }
  static async findByEmail(email, session) {
    const normalizedEmail = normalizeEmail(email);
    return normalizedEmail ? getDB().collection(this.collectionName).findOne({ email: normalizedEmail }, session ? { session } : {}) : null;
  }
  static async findById(id) {
    if (!ObjectId.isValid(id)) return null;
    return getDB().collection(this.collectionName).findOne({ _id: new ObjectId(id) });
  }

  static async updateLeaderProfile(leaderId, { name, email, phone }, session) {
    const normalizedEmail = normalizeEmail(email);
    const options = session ? { session } : {};
    const result = await getDB().collection(this.collectionName).updateOne(
      { _id: leaderId instanceof ObjectId ? leaderId : new ObjectId(leaderId) },
      { $set: { name: String(name || '').trim(), email: normalizedEmail, phone: String(phone || '').trim(), updated_at: new Date() } },
      options
    );
    return result.matchedCount === 1;
  }

  // Delete only the leader account belonging to this team.
  // The email fallback is deliberately limited to legacy documents whose team_id is absent/null.
  static async deleteByTeamId(teamId, session, leaderEmail) {
    if (!ObjectId.isValid(teamId)) throw new Error('Invalid team ID');

    const objectId = teamId instanceof ObjectId ? teamId : new ObjectId(teamId);
    const clauses = [
      { team_id: objectId },
      { team_id: String(teamId) },
    ];

    const normalizedEmail = normalizeEmail(leaderEmail);
    if (normalizedEmail) {
      clauses.push(
        { team_id: { $exists: false }, email: normalizedEmail },
        { team_id: null, email: normalizedEmail }
      );
    }

    const options = session ? { session } : {};
    const result = await getDB().collection(this.collectionName).deleteMany(
      { $or: clauses },
      options
    );
    return result.deletedCount;
  }
  static async deleteAllLeaders() { return (await getDB().collection(this.collectionName).deleteMany({})).deletedCount; }
  static async isNonLeaderAccount(email) {
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) return false;
    const escaped = normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const caseInsensitive = new RegExp(`^${escaped}$`, 'i');
    const [memberMatch, adminMatch] = await Promise.all([
      getDB().collection('teams').findOne({ $or: [{ 'member2.email': caseInsensitive }, { 'member3.email': caseInsensitive }, { 'member4.email': caseInsensitive }] }, { projection: { _id: 1 } }),
      getDB().collection('admins').findOne({ email: caseInsensitive }, { projection: { _id: 1 } }),
    ]);
    return Boolean(memberMatch || adminMatch);
  }
  static async verifyPassword(plainPassword, passwordHash) { return Boolean(plainPassword && passwordHash) && bcrypt.compare(plainPassword, passwordHash); }
  static async recordFailedAttempt(leader, maxAttempts = 5, lockoutMs = 15 * 60 * 1000) {
    const now = new Date();
    const expired = leader.lock_until && new Date(leader.lock_until) <= now;
    const next = (expired ? 0 : leader.failed_login_attempts || 0) + 1;
    const locked = next >= maxAttempts;
    await getDB().collection(this.collectionName).updateOne({ _id: leader._id }, { $set: { failed_login_attempts: next, lock_until: locked ? new Date(now.getTime() + lockoutMs) : null, updated_at: now } });
    return locked ? { locked: true, attemptsRemaining: 0, retryAfterSeconds: Math.ceil(lockoutMs / 1000) } : { locked: false, attemptsRemaining: maxAttempts - next, retryAfterSeconds: 0 };
  }
  static async resetFailedAttemptsAndTouchLogin(leaderId) {
    const id = leaderId instanceof ObjectId ? leaderId : new ObjectId(leaderId);
    await getDB().collection(this.collectionName).updateOne({ _id: id }, { $set: { failed_login_attempts: 0, lock_until: null, last_login_at: new Date(), updated_at: new Date() } });
  }
  static async storePasswordResetOtp(leaderId, { otpHash, expiresAt, requestedAt }) {
    await getDB().collection(this.collectionName).updateOne({ _id: leaderId }, { $set: { reset_otp_hash: otpHash, reset_otp_expires_at: expiresAt, reset_otp_requested_at: requestedAt, reset_otp_attempts: 0, updated_at: requestedAt } });
  }
  static async incrementResetOtpAttempts(leaderId) {
    const result = await getDB().collection(this.collectionName).findOneAndUpdate({ _id: leaderId }, { $inc: { reset_otp_attempts: 1 }, $set: { updated_at: new Date() } }, { returnDocument: 'after', projection: { reset_otp_attempts: 1 } });
    const doc = result?.value || result;
    return doc?.reset_otp_attempts || 0;
  }
  static async clearPasswordResetOtp(leaderId) {
    await getDB().collection(this.collectionName).updateOne({ _id: leaderId }, { $unset: { reset_otp_hash: '', reset_otp_expires_at: '', reset_otp_requested_at: '', reset_otp_attempts: '' } });
  }
  static async setPasswordAndClearReset(leaderId, plainPassword) {
    const passwordHash = await bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
    await getDB().collection(this.collectionName).updateOne({ _id: leaderId }, { $set: { password_hash: passwordHash, failed_login_attempts: 0, lock_until: null, updated_at: new Date() }, $inc: { token_version: 1 }, $unset: { reset_otp_hash: '', reset_otp_expires_at: '', reset_otp_requested_at: '', reset_otp_attempts: '' } });
  }
  static async changePassword(leaderId, plainPassword) {
    const passwordHash = await bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
    const result = await getDB().collection(this.collectionName).findOneAndUpdate({ _id: leaderId }, { $set: { password_hash: passwordHash, updated_at: new Date() }, $inc: { token_version: 1 } }, { returnDocument: 'after', projection: { token_version: 1 } });
    return result?.value || result;
  }
  static async revokeToken(jti, expiresAt) {
    if (!jti) return;
    await getDB().collection(this.revokedCollectionName).updateOne({ jti }, { $setOnInsert: { jti, expires_at: expiresAt || new Date(Date.now() + 15 * 60 * 1000), revoked_at: new Date() } }, { upsert: true });
  }
  static async isTokenRevoked(jti) {
    if (!jti) return false;
    return Boolean(await getDB().collection(this.revokedCollectionName).findOne({ jti }, { projection: { _id: 1 } }));
  }
}
module.exports = LeaderAuthModel;
