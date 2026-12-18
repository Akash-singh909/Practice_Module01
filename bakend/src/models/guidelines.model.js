const { getDB } = require('../config/database');
const { ObjectId } = require('mongodb');

class GuidelinesModel {
  static collectionName = 'guidelines';

  // Get all guidelines
  static async getAll() {
    const db = getDB();
    return await db.collection(this.collectionName).find().toArray();
  }

  // Get guideline by ID
  static async getById(id) {
    if (!ObjectId.isValid(id)) return null;
    const db = getDB();
    return await db.collection(this.collectionName).findOne({ _id: new ObjectId(id) });
  }

  // Create new guideline
  static async create(guidelineData) {
    const db = getDB();
    
    const guideline = {
      title: guidelineData.title,
      details: guidelineData.details || [],
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await db.collection(this.collectionName).insertOne(guideline);
    return { _id: result.insertedId, ...guideline };
  }

  // Update guideline
  static async update(id, guidelineData) {
    if (!ObjectId.isValid(id)) return null;
    const db = getDB();
    
    const updateData = {
      ...guidelineData,
      updated_at: new Date()
    };

    await db.collection(this.collectionName).updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    return await this.getById(id);
  }

  // Delete guideline
  static async delete(id) {
    if (!ObjectId.isValid(id)) return false;
    const db = getDB();
    const result = await db.collection(this.collectionName).deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  }

  // Delete all guidelines
  static async deleteAll() {
    const db = getDB();
    const result = await db.collection(this.collectionName).deleteMany({});
    return result.deletedCount;
  }
}

module.exports = GuidelinesModel;
