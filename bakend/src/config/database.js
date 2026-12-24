const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const { MongoClient } = require('mongodb');
require('dotenv').config();

let db = null;
let client = null;

const connectDB = async () => {
  try {
    if (db) {
      console.log('Database already connected');
      return db;
    }

    const uri = process.env.MONGODB_URI;
    const dbName = process.env.DB_NAME || 'codebug';

    client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
    });

    await client.connect();
    db = client.db(dbName);

    console.log(` MongoDB connected successfully to database: ${dbName}`);
    return db;
  } catch (error) {
    console.error(' MongoDB connection error:', error);
    process.exit(1);
  }
};

const getClient = () => {
  if (!client) throw new Error('Database client not initialized. Call connectDB first.');
  return client;
};

const getDB = () => {
  if (!db) {
    throw new Error('Database not initialized. Call connectDB first.');
  }
  return db;
};

const closeDB = async () => {
  if (client) {
    await client.close();
    db = null;
    client = null;
    console.log('Database connection closed');
  }
};

module.exports = {
  connectDB,
  getDB,
  getClient,
  closeDB,
};
