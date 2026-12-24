/**
 * Seed Problem Statements Set 1 into the configured MongoDB database only when
 * the collection is empty. Existing admin-managed records are never overwritten.
 * Run from bakend/: npm run db:seed-problem-statements
 */
require('dotenv').config({ quiet: true });

const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const { MongoClient } = require('mongodb');
const set1 = require('./seed-data/problem-statements-1.json');

(async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set in bakend/.env');
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME || 'codebug');
    const collection = db.collection('problemStatements1');
    const existing = await collection.findOne({});
    if (existing && Array.isArray(existing.ps) && existing.ps.length > 0) {
      const count = await collection.countDocuments();
      console.log(`Skipped problemStatements1: it already contains problem data (${count} document(s)). No data was changed.`);
    } else {
      const now = new Date();
      if (existing) {
        await collection.updateOne(
          { _id: existing._id },
          { $set: { ...set1, updated_at: now }, $setOnInsert: { created_at: now } }
        );
      } else {
        await collection.insertOne({ ...set1, created_at: now, updated_at: now });
      }
      console.log(`Seeded ${Array.isArray(set1.ps) ? set1.ps.length : 0} problem statements into ${db.databaseName}.problemStatements1.`);
    }
    console.log(`Database used: ${db.databaseName}`);
  } catch (error) {
    console.error(`Problem statement seeding failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await client.close().catch(() => {});
  }
})();
