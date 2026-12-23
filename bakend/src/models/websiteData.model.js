const { getDB } = require('../config/database');
const { ObjectId } = require('mongodb');

const COLLECTION_NAME = 'website_info';

class WebsiteDataModel {
  static getCollection() {
    return getDB().collection(COLLECTION_NAME);
  }

  // Generate unique ID for items
  static generateItemId() {
    return new ObjectId().toString();
  }

  // Add ID to item if not present
  static ensureItemId(item) {
    if (!item.id) {
      item.id = this.generateItemId();
    }
    return item;
  }

  // Get the website data (single document)
  static async get() {
    const collection = this.getCollection();
    return await collection.findOne({});
  }

  // Create initial website data
  static async create(data) {
    const collection = this.getCollection();
    
    // Ensure only one document exists
    const existing = await collection.findOne({});
    if (existing) {
      throw new Error('Website data already exists. Use update instead.');
    }

    const websiteData = {
      title: data.title || '',
      short_details: data.short_details || '',
      date_time: data.date_time || new Date(),
      registration_deadline: data.registration_deadline || null,
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await collection.insertOne(websiteData);
    return { ...websiteData, _id: result.insertedId };
  }

  // Update website data
  static async update(data) {
    const collection = this.getCollection();
    const existing = await collection.findOne({});
    
    if (!existing) {
      throw new Error('Website data not found. Create it first.');
    }

    const updateData = {
      ...data,
      updated_at: new Date()
    };

    await collection.updateOne(
      { _id: existing._id },
      { $set: updateData }
    );

    return await collection.findOne({ _id: existing._id });
  }



  // Delete entire website data
  static async delete() {
    const collection = this.getCollection();
    const result = await collection.deleteOne({});
    return result.deletedCount > 0;
  }
}

module.exports = WebsiteDataModel;
