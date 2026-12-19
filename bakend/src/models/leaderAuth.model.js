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
      db.collection(this.revokedCollectionName).createIndex(
        { expires_at: 1 },
        { expireAfterSeconds: 0 }
      ),
      db.collection(this.revokedCollectionName).createIndex({ jti: 1 }, { unique: true }),
    ]);
  }

  static sanitizeLeader(doc) {
    if (!doc) return null;
    return {
      id: doc._id ? doc._id.toString() : undefined,
      email: doc.email,
      name: doc.name,
      team_id: doc.team_id ? doc.team_id.toString() : undefined,
      team_name: doc.team_name,
      role: doc.role,
      last_login_at: doc.last_login_at || null,
    };
  }

  static async createLeaderAccount({
    teamId,
    teamName,
    name,
    email,
    phone,
    plainPassword,
  }) {
    const db = getDB();
    const normalizedEmail = normalizeEmail(email);

    const existing = await this.findByEmail(normalizedEmail);
    if (existing) {
      throw new Error('A team leader with this email is already registered');
    }

    const passwordHash = await bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
    const now = new Date();

    const doc = {
      team_id: teamId instanceof ObjectId ? teamId : new ObjectId(teamId),
      team_name: teamName,
      name: (name || '').trim(),
      email: normalizedEmail,
      phone: (phone || '').trim(),
      role: 'team_leader',
      password_hash: passwordHash,
      is_active: true,
      failed_login_attempts: 0,
      lock_until: null,
      token_version: 0,
      last_login_at: null,
      created_at: now,
      updated_at: now,
    };

    const result = await db.collection(this.collectionName).insertOne(doc);
    return this.sanitizeLeader({ _id: result.insertedId, ...doc });
  }

  static async findByEmail(email) {
    const db = getDB();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) return null;
    return db.collection(this.collectionName).findOne({ email: normalizedEmail });
  }

  static async findById(id) {
    if (!ObjectId.isValid(id)) return null;
    const db = getDB();
    return db.collection(this.collectionName).findOne({ _id: new ObjectId(id) });
  }

  static async deleteByTeamId(teamId) {
    if (!ObjectId.isValid(teamId)) {
      throw new Error('Invalid team ID');
    }

    const db = getDB();

    const result = await db.collection(this.collectionName).deleteMany({
      team_id: new ObjectId(teamId),
    });

    return result.deletedCount;
  }

  static async deleteAllLeaders() {
    const db = getDB();

    const result = await db.collection(this.collectionName).deleteMany({});

    return result.deletedCount;
  }

  static async isNonLeaderAccount(email) {
    const db = getDB();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) return false;

    const escaped = normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const caseInsensitive = new RegExp(`^${escaped}$`, 'i');

    const [memberMatch, adminMatch] = await Promise.all([
      db.collection('teams').findOne(
        {
          $or: [
            { 'member2.email': caseInsensitive },
            { 'member3.email': caseInsensitive },
            { 'member4.email': caseInsensitive },
          ],
        },
        { projection: { _id: 1 } }
      ),
      db.collection('admins').findOne(
        { email: caseInsensitive },
        { projection: { _id: 1 } }
      ),
    ]);

    return Boolean(memberMatch || adminMatch);
  }

  static async verifyPassword(plainPassword, passwordHash) {
    if (!plainPassword || !passwordHash) return false;
    return bcrypt.compare(plainPassword, passwordHash);
  }

  static async recordFailedAttempt(leader, maxAttempts = 5, lockoutMs = 15 * 60 * 1000) {
    const db = getDB();
    const now = new Date();
    const previousLockExpired = leader.lock_until && new Date(leader.lock_until) <= now;
    const baseAttempts = previousLockExpired ? 0 : leader.failed_login_attempts || 0;
    const nextAttempts = baseAttempts + 1;

    const shouldLock = nextAttempts >= maxAttempts;
    const lockUntil = shouldLock ? new Date(now.getTime() + lockoutMs) : null;

    await db.collection(this.collectionName).updateOne(
      { _id: leader._id },
      {
        $set: {
          failed_login_attempts: nextAttempts,
          lock_until: lockUntil,
          updated_at: now,
        },
      }
    );

    if (shouldLock) {
      return {
        locked: true,
        attemptsRemaining: 0,
        retryAfterSeconds: Math.ceil(lockoutMs / 1000),
      };
    }

    return {
      locked: false,
      attemptsRemaining: Math.max(0, maxAttempts - nextAttempts),
      retryAfterSeconds: 0,
    };
  }

  static async resetFailedAttemptsAndTouchLogin(leaderId) {
    const db = getDB();
    const now = new Date();
    await db.collection(this.collectionName).updateOne(
      { _id: leaderId instanceof ObjectId ? leaderId : new ObjectId(leaderId) },
      {
        $set: {
          failed_login_attempts: 0,
          lock_until: null,
          last_login_at: now,
          updated_at: now,
        },
      }
    );
  }

  static async revokeToken(jti, expiresAt) {
    if (!jti) return;
    const db = getDB();
    await db.collection(this.revokedCollectionName).updateOne(
      { jti },
      {
        $setOnInsert: {
          jti,
          expires_at: expiresAt || new Date(Date.now() + 15 * 60 * 1000),
          revoked_at: new Date(),
        },
      },
      { upsert: true }
    );
  }

  static async isTokenRevoked(jti) {
    if (!jti) return false;
    const db = getDB();
    const doc = await db.collection(this.revokedCollectionName).findOne(
      { jti },
      { projection: { _id: 1 } }
    );
    return Boolean(doc);
  }
}

module.exports = LeaderAuthModel;
