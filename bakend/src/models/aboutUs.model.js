const { getDB } = require('../config/database');
const { ObjectId } = require('mongodb');

class AboutUsModel {
  static collectionName = 'aboutUs';

  // Get all about items
  static async getAll() {
    const db = getDB();
    return await db.collection(this.collectionName).find().toArray();
  }

  // Get about item by ID
  static async getById(id) {
    if (!ObjectId.isValid(id)) return null;
    const db = getDB();
    return await db.collection(this.collectionName).findOne({ _id: new ObjectId(id) });
  }

  // Create new about item
  static async create(aboutData) {
    const db = getDB();
    
    const about = {
      title: aboutData.title,
      details: aboutData.details,
      url: aboutData.url || null,
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await db.collection(this.collectionName).insertOne(about);
    return { _id: result.insertedId, ...about };
  }

  // Update about item
  static async update(id, aboutData) {
    if (!ObjectId.isValid(id)) return null;
    const db = getDB();
    
    const updateData = {
      ...aboutData,
      updated_at: new Date()
    };

    await db.collection(this.collectionName).updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    return await this.getById(id);
  }

  // Delete about item
  static async delete(id) {
    if (!ObjectId.isValid(id)) return false;
    const db = getDB();
    const result = await db.collection(this.collectionName).deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  }

  // Delete all about items
  static async deleteAll() {
    const db = getDB();
    const result = await db.collection(this.collectionName).deleteMany({});
    return result.deletedCount;
  }
}

module.exports = AboutUsModel;
