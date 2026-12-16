require('dotenv').config();
const { MongoClient } = require('mongodb');

async function fixAdminIndex() {
  const client = new MongoClient(process.env.MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db('codebug');
    const adminsCollection = db.collection('admins');
    
    // List existing indexes
    console.log('\nExisting indexes:');
    const indexes = await adminsCollection.indexes();
    console.log(JSON.stringify(indexes, null, 2));
    
    // Drop the username index if it exists
    try {
      await adminsCollection.dropIndex('username_1');
      console.log('\n✅ Successfully dropped username_1 index');
    } catch (error) {
      console.log('\n⚠️ username_1 index not found or already dropped');
    }
    
    // Create unique index on email instead
    await adminsCollection.createIndex({ email: 1 }, { unique: true });
    console.log('✅ Created unique index on email field');
    
    // List updated indexes
    console.log('\nUpdated indexes:');
    const updatedIndexes = await adminsCollection.indexes();
    console.log(JSON.stringify(updatedIndexes, null, 2));
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
    console.log('\nDatabase connection closed');
  }
}

fixAdminIndex();
