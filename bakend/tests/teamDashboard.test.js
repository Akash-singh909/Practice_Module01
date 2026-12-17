const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const { ObjectId } = require('mongodb');

process.env.JWT_SECRET = 'test-jwt-secret-for-team-dashboard-tests-only-123456';
process.env.NODE_ENV = 'test';

// ---------- Minimal in-memory DB (supports equality, ObjectId and $exists) ----------
function createInMemoryDB() {
  const store = {};
  const getPath = (doc, key) => key.split('.').reduce((cur, part) => (cur == null ? undefined : cur[part]), doc);
  const matches = (doc, query = {}) =>
    Object.entries(query).every(([key, expected]) => {
      const actual = getPath(doc, key);
      if (expected && typeof expected === 'object' && '$exists' in expected) {
        return expected.$exists ? actual !== undefined : actual === undefined;
      }
      if (expected instanceof ObjectId) return actual && actual.toString() === expected.toString();
      return actual === expected;
    });
  const setPath = (doc, key, value) => {
    const parts = key.split('.');
    let cur = doc;
    parts.slice(0, -1).forEach((p) => {
      cur[p] = cur[p] || {};
      cur = cur[p];
    });
    cur[parts[parts.length - 1]] = value;
  };
  return {
    collection(name) {
      store[name] = store[name] || [];
      const rows = store[name];
      return {
        async createIndex() {},
        async findOne(q) {
          return rows.find((d) => matches(d, q)) || null;
        },
        async insertOne(doc) {
          const _id = doc._id || new ObjectId();
          rows.push({ ...doc, _id });
          return { insertedId: _id };
        },
        async updateOne(q, update) {
          const doc = rows.find((d) => matches(d, q));
          if (!doc) return { matchedCount: 0 };
          Object.entries(update.$set || {}).forEach(([k, v]) => setPath(doc, k, v));
          return { matchedCount: 1 };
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
  exports: { connectDB: async () => mockDB, getDB: () => mockDB, closeDB: async () => {} },
};

const teamDashboardRoutes = require('../src/routes/teamDashboard.routes');
const errorHandler = require('../src/middleware/errorHandler');
const { LEADER_COOKIE_NAME } = require('../src/middleware/leaderAuth.middleware');

let server;
let baseUrl;
const ids = {};

async function addTeamWithLeader({ teamName, leaderEmail, teamCode, members = {} }) {
  const teamId = new ObjectId();
  const team = {
    _id: teamId,
    team_name: teamName,
    status: 'registered',
    college_name: 'Test College',
    leader: { name: `${teamName} Leader`, email: leaderEmail, phone: '9000000000', confirmation_email: 'sent' },
    member2: members.member2 || {},
    member3: members.member3 || {},
    member4: members.member4 || {},
    created_at: new Date('2026-12-17T10:00:00Z'),
  };
  if (teamCode) team.team_code = teamCode;
  await mockDB.collection('teams').insertOne(team);

  const leaderId = new ObjectId();
  await mockDB.collection('team_leaders').insertOne({
    _id: leaderId,
    team_id: teamId,
    team_name: teamName,
    name: `${teamName} Leader`,
    email: leaderEmail,
    role: 'team_leader',
    password_hash: '$2b$12$notarealhashnotarealhashnotarealhashnotarealhash',
    is_active: true,
    token_version: 0,
  });
  return { teamId, leaderId };
}

function cookieFor(leaderId, overrides = {}) {
  const token = jwt.sign(
    { sub: leaderId.toString(), role: 'team_leader', jti: crypto.randomUUID(), tokenVersion: 0, ...overrides },
    process.env.JWT_SECRET,
    { expiresIn: 900 }
  );
  return `${LEADER_COOKIE_NAME}=${token}`;
}

const getDashboard = (cookie, query = '') =>
  fetch(`${baseUrl}/dashboard${query}`, { headers: cookie ? { Cookie: cookie } : {} });

test.before(async () => {
  const app = express();
  app.use(cookieParser());
  app.use('/api/v1/team', teamDashboardRoutes);
  app.use(errorHandler);
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      baseUrl = `http://127.0.0.1:${server.address().port}/api/v1/team`;
      resolve();
    });
  });

  ids.a = await addTeamWithLeader({
    teamName: 'Alpha',
    leaderEmail: 'alpha@codebug.test',
    teamCode: 'CB-AAAAAA',
    members: {
      member2: { name: 'Alpha Two', email: 'a2@codebug.test', phone: '1', confirmation_email: 'sent' },
      member3: { name: 'Alpha Three', email: 'a3@codebug.test', confirmation_email: 'failed' },
    },
  });
  ids.b = await addTeamWithLeader({ teamName: 'Bravo', leaderEmail: 'bravo@codebug.test', teamCode: 'CB-BBBBBB' });
  ids.legacy = await addTeamWithLeader({ teamName: 'Legacy', leaderEmail: 'legacy@codebug.test' }); // no team_code
});

test.after(() => server && server.close());

test('requires a team leader session cookie', async () => {
  const res = await getDashboard(null);
  assert.equal(res.status, 401);
});

test('rejects tokens that are not team_leader tokens (e.g. admin)', async () => {
  const res = await getDashboard(cookieFor(ids.a.leaderId, { role: 'admin' }));
  assert.equal(res.status, 403);
});

test('returns the leader\'s own team with all dashboard fields', async () => {
  const res = await getDashboard(cookieFor(ids.a.leaderId));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const { data } = await res.json();

  assert.equal(data.team.team_id, 'CB-AAAAAA');
  assert.equal(data.team.team_name, 'Alpha');
  assert.equal(data.team.status_label, 'Registered');
  assert.ok(data.team.registered_at);
  assert.equal(data.team.total_members, 3);
  assert.equal(data.leader.name, 'Alpha Leader');
  assert.equal(data.leader.email, 'alpha@codebug.test');

  assert.deepEqual(data.members.map((m) => m.email), ['alpha@codebug.test', 'a2@codebug.test', 'a3@codebug.test']);
  assert.equal(data.members[0].is_leader, true);
  assert.equal(data.members[1].phone, '1');
  assert.equal(data.members[2].phone, null); // contact info only if available
  assert.equal(data.members[2].confirmation_email, 'failed');
  assert.equal(data.members[1].registration_status_label, 'Registered');

  const raw = JSON.stringify(data);
  assert.ok(!raw.includes('password'), 'must not expose password hashes');
  assert.ok(!raw.includes('Bravo'), 'must not include another team');
});

test('each leader only ever sees their own team, whatever the request says', async () => {
  const resB = await getDashboard(cookieFor(ids.b.leaderId), `?team_id=${ids.a.teamId}&teamId=CB-AAAAAA`);
  assert.equal(resB.status, 200);
  const { data } = await resB.json();
  assert.equal(data.team.team_name, 'Bravo');
  assert.equal(data.team.team_id, 'CB-BBBBBB');
  assert.ok(!JSON.stringify(data).includes('alpha'));
});

test('refuses access if the team record does not belong to the leader', async () => {
  const intruderId = new ObjectId();
  await mockDB.collection('team_leaders').insertOne({
    _id: intruderId,
    team_id: ids.a.teamId, // points at Alpha's team...
    email: 'intruder@codebug.test', // ...but is not Alpha's leader
    role: 'team_leader',
    is_active: true,
    token_version: 0,
  });
  const res = await getDashboard(cookieFor(intruderId));
  assert.equal(res.status, 403);
});

test('assigns and keeps a unique team ID for teams registered before team IDs existed', async () => {
  const first = await (await getDashboard(cookieFor(ids.legacy.leaderId))).json();
  assert.match(first.data.team.team_id, /^CB-[A-HJ-NP-Z2-9]{6}$/);
  const second = await (await getDashboard(cookieFor(ids.legacy.leaderId))).json();
  assert.equal(second.data.team.team_id, first.data.team.team_id);
});
