const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const { ObjectId } = require('mongodb');

// Configure test environment before loading auth modules
process.env.JWT_SECRET = 'test-jwt-secret-for-leader-auth-unit-tests-only-123456';
process.env.NODE_ENV = 'test';
process.env.COOKIE_SECURE = 'true';
process.env.COOKIE_SAME_SITE = 'strict';

// Minimal in-memory MongoDB mock for database.getDB()
function createInMemoryDB() {
  const store = {
    team_leaders: [],
    revoked_tokens: [],
    teams: [],
    admins: [],
  };

  function matchesCondition(doc, query) {
    if (!query || Object.keys(query).length === 0) return true;

    return Object.entries(query).every(([key, expected]) => {
      if (key === '$or' && Array.isArray(expected)) {
        return expected.some((subQuery) => matchesCondition(doc, subQuery));
      }

      const parts = key.split('.');
      let current = doc;
      for (const part of parts) {
        if (current == null) {
          current = undefined;
          break;
        }
        current = current[part];
      }

      if (expected instanceof RegExp) {
        return typeof current === 'string' && expected.test(current);
      }
      if (expected instanceof ObjectId) {
        return current && current.toString() === expected.toString();
      }
      return current === expected;
    });
  }

  return {
    collection(name) {
      if (!store[name]) store[name] = [];
      const rows = store[name];

      return {
        async createIndex() {
          return 'ok';
        },
        async findOne(query) {
          return rows.find((doc) => matchesCondition(doc, query)) || null;
        },
        async insertOne(doc) {
          const insertedId = doc._id || new ObjectId();
          const copy = { ...doc, _id: insertedId };
          rows.push(copy);
          return { insertedId };
        },
        async updateOne(query, update, options = {}) {
          const existing = rows.find((doc) => matchesCondition(doc, query));
          if (existing) {
            if (update.$set) Object.assign(existing, update.$set);
            return { matchedCount: 1, modifiedCount: 1 };
          }
          if (options.upsert) {
            const newDoc = {
              _id: new ObjectId(),
              ...(update.$setOnInsert || {}),
              ...(update.$set || {}),
            };
            rows.push(newDoc);
            return { matchedCount: 0, upsertedCount: 1 };
          }
          return { matchedCount: 0, modifiedCount: 0 };
        },
        async deleteOne(query) {
          const idx = rows.findIndex((doc) => matchesCondition(doc, query));
          if (idx >= 0) {
            rows.splice(idx, 1);
            return { deletedCount: 1 };
          }
          return { deletedCount: 0 };
        },
      };
    },
    _store: store,
  };
}

const mockDB = createInMemoryDB();
const dbModulePath = path.resolve(__dirname, '../src/config/database.js');
require.cache[dbModulePath] = {
  id: dbModulePath,
  filename: dbModulePath,
  loaded: true,
  exports: {
    connectDB: async () => mockDB,
    getDB: () => mockDB,
    closeDB: async () => {},
  },
};

const LeaderAuthModel = require('../src/models/leaderAuth.model');
const leaderAuthRoutes = require('../src/routes/leaderAuth.routes');
const errorHandler = require('../src/middleware/errorHandler');
const { generateSystemPassword } = require('../src/utils/leaderPassword');

let server;
let baseUrl;
let leaderEmail;
let leaderPassword;
let leaderRecord;

test.before(async () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use('/api/v1/auth/leader', leaderAuthRoutes);
  app.use(errorHandler);

  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api/v1/auth/leader`;
      resolve();
    });
  });

  leaderEmail = 'arjun.mehta@codebug.dev';
  leaderPassword = generateSystemPassword(12);
  leaderRecord = await LeaderAuthModel.createLeaderAccount({
    teamId: new ObjectId(),
    teamName: 'Team Kernel',
    name: 'Arjun Mehta',
    email: leaderEmail,
    phone: '9876543210',
    plainPassword: leaderPassword,
  });

  // Seed a non-leader member & an admin for 403 tests
  mockDB._store.teams.push({
    _id: new ObjectId(),
    team_name: 'Team Kernel',
    member2: { name: 'Riya Shah', email: 'riya.member@codebug.dev' },
  });
  mockDB._store.admins.push({
    _id: new ObjectId(),
    email: 'admin@codebug.dev',
    role: 'admin',
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('password is stored hashed in DB and never returned in sanitized leader', () => {
  const stored = mockDB._store.team_leaders[0];
  assert.ok(stored.password_hash);
  assert.notEqual(stored.password_hash, leaderPassword);
  assert.ok(stored.password_hash.startsWith('$2'));
  assert.equal(leaderRecord.password_hash, undefined);
});

test('rejects invalid input with 400 VALIDATION_ERROR', async () => {
  const res = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', password: '' }),
  });
  const body = await res.json();
  assert.equal(res.status, 400);
  assert.equal(body.code, 'VALIDATION_ERROR');
});

test('rejects non-leader team member or admin with 403 UNAUTHORIZED_ROLE', async () => {
  const res = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'riya.member@codebug.dev', password: 'any-password' }),
  });
  const body = await res.json();
  assert.equal(res.status, 403);
  assert.equal(body.code, 'UNAUTHORIZED_ROLE');
});

test('logs in valid team leader with HttpOnly, Secure, SameSite=Strict cookie and verifies session & logout', async () => {
  const loginRes = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'ARJUN.MEHTA@codebug.dev', password: leaderPassword }),
  });
  const loginBody = await loginRes.json();

  assert.equal(loginRes.status, 200);
  assert.equal(loginBody.success, true);
  assert.equal(loginBody.data.leader.role, 'team_leader');
  assert.equal(loginBody.data.leader.email, leaderEmail);

  const setCookie = loginRes.headers.get('set-cookie');
  assert.ok(setCookie, 'Expected Set-Cookie header');
  assert.match(setCookie, /codebug_leader_token=/);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /Secure/i);
  assert.match(setCookie, /SameSite=Strict/i);

  const cookiePair = setCookie.split(';')[0];

  // Verify session works with cookie
  const sessionRes = await fetch(`${baseUrl}/session`, {
    headers: { Cookie: cookiePair },
  });
  const sessionBody = await sessionRes.json();
  assert.equal(sessionRes.status, 200);
  assert.equal(sessionBody.data.leader.email, leaderEmail);
  assert.ok(sessionBody.data.expiresInSeconds > 0);

  // Logout revokes token & clears cookie
  const logoutRes = await fetch(`${baseUrl}/logout`, {
    method: 'POST',
    headers: { Cookie: cookiePair },
  });
  assert.equal(logoutRes.status, 200);
  const logoutSetCookie = logoutRes.headers.get('set-cookie');
  assert.match(logoutSetCookie, /codebug_leader_token=;/);

  // Replay of old cookie must be rejected with 401 SESSION_REVOKED
  const replayRes = await fetch(`${baseUrl}/session`, {
    headers: { Cookie: cookiePair },
  });
  const replayBody = await replayRes.json();
  assert.equal(replayRes.status, 401);
  assert.equal(replayBody.code, 'SESSION_REVOKED');
});

test('returns 401 TOKEN_EXPIRED for expired JWT cookie', async () => {
  const expiredToken = jwt.sign(
    {
      sub: leaderRecord.id,
      email: leaderEmail,
      role: 'team_leader',
      jti: 'expired-jti-123',
      tokenVersion: 0,
    },
    process.env.JWT_SECRET,
    { expiresIn: -10 }
  );

  const res = await fetch(`${baseUrl}/session`, {
    headers: { Cookie: `codebug_leader_token=${expiredToken}` },
  });
  const body = await res.json();
  assert.equal(res.status, 401);
  assert.equal(body.code, 'TOKEN_EXPIRED');
});

test('locks account with 429 and Retry-After after 5 consecutive failed attempts', async () => {
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const res = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: leaderEmail, password: 'wrong-password' }),
    });
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.code, 'INVALID_CREDENTIALS');
    assert.equal(body.attemptsRemaining, 5 - attempt);
  }

  // 5th failed attempt triggers 429 lockout
  const fifthRes = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: leaderEmail, password: 'wrong-password' }),
  });
  const fifthBody = await fifthRes.json();
  assert.equal(fifthRes.status, 429);
  assert.equal(fifthBody.code, 'RATE_LIMITED');
  assert.ok(Number(fifthRes.headers.get('retry-after')) > 0);
});
