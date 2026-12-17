/**
 * Quick database check before starting the app.
 * Usage (from the bakend folder):  npm run db:check
 * Reads MONGODB_URI and DB_NAME from .env and prints what it finds.
 * Never prints the password part of the connection string.
 */
require('dotenv').config({ quiet: true });
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || 'codebug';

function redact(value) {
  return String(value).replace(/\/\/([^:/@]+):([^@]+)@/, '//$1:****@');
}

(async () => {
  if (!uri) {
    console.error('MONGODB_URI is not set in bakend/.env');
    process.exit(1);
  }

  console.log(`Connecting to ${redact(uri)} (database "${dbName}") ...`);
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });

  try {
    await client.connect();
    const admin = client.db().admin();
    const { version } = await admin.buildInfo();
    console.log(`OK  MongoDB server ${version} is reachable`);

    const { databases } = await admin.listDatabases();
    const exists = databases.some((d) => d.name === dbName);
    console.log(`${exists ? 'OK ' : '-- '} Database "${dbName}" ${exists ? 'exists' : 'does not exist yet (it is created on first write)'}`);

    const db = client.db(dbName);
    const collections = (await db.listCollections().toArray()).map((c) => c.name).sort();
    if (collections.length === 0) {
      console.log('    (no collections yet)');
    }
    for (const name of collections) {
      const count = await db.collection(name).countDocuments();
      console.log(`    ${name.padEnd(22)} ${count} document(s)`);
    }
  } catch (error) {
    console.error(`FAIL Could not connect: ${error.message}`);
    console.error('     Is the MongoDB service running?  PowerShell: Get-Service MongoDB');
    process.exitCode = 1;
  } finally {
    await client.close().catch(() => {});
  }
})();
