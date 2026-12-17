/**
 * Creates the CodeBug database, all collections the app uses, and their indexes.
 * Safe to run any number of times: existing collections/data are never touched.
 *
 * Usage (from the bakend folder):  npm run db:setup
 * Uses MONGODB_URI and DB_NAME from .env.
 */
require('dotenv').config({ quiet: true });
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || 'codebug';

// Every collection referenced by src/models/*
const COLLECTIONS = [
  // Registration & auth
  'teams',
  'team_leaders',
  'revoked_tokens',
  'admins',
  // Website content
  'website_info',
  'aboutUs',
  'events',
  'guidelines',
  'problemStatements1',
  'problemStatements2',
  // Website sections
  'schedule',
  'agenda',
  'sponsors',
  'technical_coordinators',
  'conveners',
  'developers',
  'faqs',
];

const INDEXES = [
  // One admin per email
  { collection: 'admins', key: { email: 1 }, options: { unique: true, name: 'email_unique' } },
  // One team per leader email; newest-first listing in admin panel
  { collection: 'teams', key: { 'leader.email': 1 }, options: { unique: true, name: 'leader_email_unique', partialFilterExpression: { 'leader.email': { $type: 'string' } } } },
  { collection: 'teams', key: { created_at: -1 }, options: { name: 'created_at_desc' } },
  // Human-readable unique team ID shown on the team dashboard (e.g. CB-7K3M9Q)
  { collection: 'teams', key: { team_code: 1 }, options: { unique: true, name: 'team_code_unique', partialFilterExpression: { team_code: { $type: 'string' } } } },
  // Leader login accounts (same as LeaderAuthModel.ensureIndexes)
  { collection: 'team_leaders', key: { email: 1 }, options: { unique: true } },
  { collection: 'team_leaders', key: { team_id: 1 }, options: { name: 'team_id' } },
  // Logged-out JWTs: unique id, auto-deleted when they expire
  { collection: 'revoked_tokens', key: { jti: 1 }, options: { unique: true } },
  { collection: 'revoked_tokens', key: { expires_at: 1 }, options: { expireAfterSeconds: 0 } },
];

(async () => {
  if (!uri) {
    console.error('MONGODB_URI is not set in bakend/.env');
    process.exit(1);
  }

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    const db = client.db(dbName);
    console.log(`Setting up database "${dbName}"\n`);

    const existing = new Set((await db.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name));
    for (const name of COLLECTIONS) {
      if (existing.has(name)) {
        console.log(`  exists   ${name}`);
      } else {
        await db.createCollection(name);
        console.log(`  created  ${name}`);
      }
    }

    // Legacy index from an older admin schema breaks admin signup (see scripts/fix-admin-index.js)
    const adminIndexes = await db.collection('admins').indexes();
    if (adminIndexes.some((i) => i.name === 'username_1')) {
      await db.collection('admins').dropIndex('username_1');
      console.log('\n  dropped legacy admins.username_1 index');
    }

    console.log('\nIndexes:');
    for (const { collection, key, options } of INDEXES) {
      try {
        const name = await db.collection(collection).createIndex(key, options);
        console.log(`  ok       ${collection}.${name}`);
      } catch (error) {
        console.log(`  FAILED   ${collection} ${JSON.stringify(key)}: ${error.message}`);
        process.exitCode = 1;
      }
    }

    console.log('\nDone. Run "npm run db:check" to see document counts.');
  } catch (error) {
    console.error(`FAIL ${error.message}`);
    process.exitCode = 1;
  } finally {
    await client.close().catch(() => {});
  }
})();
