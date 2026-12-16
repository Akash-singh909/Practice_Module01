const { getDB } = require('../config/database');
const { ObjectId } = require('mongodb');

class SectionModel {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  getCollection() {
    return getDB().collection(this.collectionName);
  }

  // Get all items
  async getAll() {
    const collection = this.getCollection();
    return await collection.find({}).toArray();
  }

  // Get item by ID
  async getById(id) {
    const collection = this.getCollection();
    return await collection.findOne({ _id: new ObjectId(id) });
  }

  // Create new item
  async create(data) {
    const collection = this.getCollection();
    const item = {
      ...data,
      created_at: new Date(),
      updated_at: new Date()
    };
    const result = await collection.insertOne(item);
    return { ...item, _id: result.insertedId };
  }

  // Update item by ID
  async update(id, data) {
    const collection = this.getCollection();
    const updateData = {
      ...data,
      updated_at: new Date()
    };

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: 'after' }
    );

    if (!result) {
      throw new Error(`Item with id ${id} not found`);
    }

    return result;
  }

  // Delete item by ID
  async delete(id) {
    const collection = this.getCollection();
    const result = await collection.deleteOne({ _id: new ObjectId(id) });
    
    if (result.deletedCount === 0) {
      throw new Error(`Item with id ${id} not found`);
    }
    
    return true;
  }

  // Delete all items
  async deleteAll() {
    const collection = this.getCollection();
    const result = await collection.deleteMany({});
    return result.deletedCount;
  }

  // Bulk create
  async bulkCreate(items) {
    const collection = this.getCollection();
    const itemsWithTimestamps = items.map(item => ({
      ...item,
      created_at: new Date(),
      updated_at: new Date()
    }));
    const result = await collection.insertMany(itemsWithTimestamps);
    
    // Return created items with their IDs
    const createdItems = itemsWithTimestamps.map((item, index) => ({
      ...item,
      _id: result.insertedIds[index]
    }));
    
    return createdItems;
  }
}

// Export instances for each section
module.exports = {
  ScheduleModel: new SectionModel('schedule'),
  AgendaModel: new SectionModel('agenda'),
  SponsorModel: new SectionModel('sponsors'),
  TechnicalCoordinatorModel: new SectionModel('technical_coordinators'),
  ConvenerModel: new SectionModel('conveners'),
  DeveloperModel: new SectionModel('developers'),
  FAQModel: new SectionModel('faqs')
};
