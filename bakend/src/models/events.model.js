const { getDB } = require('../config/database');
const { ObjectId } = require('mongodb');

class EventsModel {
  static collectionName = 'events';

  // Get all events
  static async getAll() {
  const db = getDB();

  return await db
    .collection(this.collectionName)
    .find()
    .sort({ created_at: 1, _id: 1 })
    .toArray();
}

  // Get event by ID
  static async getById(id) {
    if (!ObjectId.isValid(id)) return null;
    const db = getDB();
    return await db.collection(this.collectionName).findOne({ _id: new ObjectId(id) });
  }

  // Create new event
  static async create(eventData) {
    const db = getDB();
    
    const event = {
      title: eventData.title,
      details: eventData.details || [],
      url: eventData.url || null,
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await db.collection(this.collectionName).insertOne(event);
    return { _id: result.insertedId, ...event };
  }

  // Update event
  static async update(id, eventData) {
    if (!ObjectId.isValid(id)) return null;
    const db = getDB();
    
    const updateData = {
      ...eventData,
      updated_at: new Date()
    };

    await db.collection(this.collectionName).updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    return await this.getById(id);
  }

  // Delete event
  static async delete(id) {
    if (!ObjectId.isValid(id)) return false;
    const db = getDB();
    const result = await db.collection(this.collectionName).deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  }

  // Delete all events
  static async deleteAll() {
    const db = getDB();
    const result = await db.collection(this.collectionName).deleteMany({});
    return result.deletedCount;
  }
}

module.exports = EventsModel;
