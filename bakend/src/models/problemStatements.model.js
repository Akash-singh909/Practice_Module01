const { getDB } = require('../config/database');
const { ObjectId } = require('mongodb');

class ProblemStatementsModel {
  static collectionName1 = 'problemStatements1';
  static collectionName2 = 'problemStatements2';

  // Get problem statement by collection number (1 or 2)
  static async get(collectionNum) {
    const db = getDB();
    const collectionName = collectionNum === 1 ? this.collectionName1 : this.collectionName2;
    return await db.collection(collectionName).findOne({});
  }

  // Create or update problem statement
  static async createOrUpdate(collectionNum, psData) {
    const db = getDB();
    const collectionName = collectionNum === 1 ? this.collectionName1 : this.collectionName2;
    
    const data = {
      theme: psData.theme,
      ps: psData.ps || [],
      updated_at: new Date()
    };

    // Check if document exists
    const existing = await db.collection(collectionName).findOne({});
    
    if (existing) {
      // Update existing
      await db.collection(collectionName).updateOne(
        { _id: existing._id },
        { $set: data }
      );
      return { _id: existing._id, ...data };
    } else {
      // Create new
      data.created_at = new Date();
      const result = await db.collection(collectionName).insertOne(data);
      return { _id: result.insertedId, ...data };
    }
  }

  // Add problem to existing theme
  static async addProblem(collectionNum, problem) {
    const db = getDB();
    const collectionName = collectionNum === 1 ? this.collectionName1 : this.collectionName2;
    
    const result = await db.collection(collectionName).updateOne(
      {},
      { 
        $push: { ps: problem },
        $set: { updated_at: new Date() }
      }
    );

    return result.modifiedCount > 0;
  }

  // Update specific problem by index
  static async updateProblem(collectionNum, problemIndex, problem) {
    if (!Number.isInteger(problemIndex) || problemIndex < 0) {
      return false;
    }
    const db = getDB();
    const collectionName = collectionNum === 1 ? this.collectionName1 : this.collectionName2;
    
    const collection = db.collection(collectionName);
    const doc = await collection.findOne({});
    if (!doc || !Array.isArray(doc.ps) || problemIndex >= doc.ps.length) return false;

    // The admin editor currently edits only title/details. Preserve richer
    // fields (code, category, summary, problem, whatToBuild) already in MongoDB.
    const existingProblem = doc.ps[problemIndex] || {};
    const mergedProblem = { ...existingProblem, ...problem };
    if (Object.prototype.hasOwnProperty.call(existingProblem, 'problem') && problem.details !== undefined) {
      mergedProblem.problem = problem.details;
    }
    const result = await collection.updateOne(
      { _id: doc._id },
      { $set: { [`ps.${problemIndex}`]: mergedProblem, updated_at: new Date() } }
    );

    return result.modifiedCount > 0;
  }

  // Delete problem by index
  static async deleteProblem(collectionNum, problemIndex) {
    if (!Number.isInteger(problemIndex) || problemIndex < 0) {
      return false;
    }
    const db = getDB();
    const collectionName = collectionNum === 1 ? this.collectionName1 : this.collectionName2;
    
    // Get current document
    const doc = await db.collection(collectionName).findOne({});
    if (!doc || !doc.ps || problemIndex >= doc.ps.length) {
      return false;
    }

    // Remove problem at index
    doc.ps.splice(problemIndex, 1);

    // Update document
    const result = await db.collection(collectionName).updateOne(
      { _id: doc._id },
      { 
        $set: { 
          ps: doc.ps,
          updated_at: new Date()
        }
      }
    );

    return result.modifiedCount > 0;
  }

  // Delete all data
  static async delete(collectionNum) {
    const db = getDB();
    const collectionName = collectionNum === 1 ? this.collectionName1 : this.collectionName2;
    const result = await db.collection(collectionName).deleteMany({});
    return result.deletedCount;
  }
}

module.exports = ProblemStatementsModel;
