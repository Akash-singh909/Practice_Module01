const { getDB } = require('../config/database');
const { ObjectId } = require('mongodb');

class TeamModel {
  static collectionName = 'teams';

  // Get all teams
  static async getAll() {
    const db = getDB();
    return await db.collection(this.collectionName).find().toArray();
  }

  // Get team by ID
  static async getById(id) {
    const db = getDB();
    return await db.collection(this.collectionName).findOne({ _id: new ObjectId(id) });
  }

  // Create new team
  static async create(teamData) {
    const db = getDB();
    const team = {
      team_name: teamData.team_name,
      leader: teamData.leader || {},
      member2: teamData.member2 || {},
      member3: teamData.member3 || {},
      member4: teamData.member4 || {},
      college_name: teamData.college_name,
      created_at: new Date(),
      updated_at: new Date()
    };
    const result = await db.collection(this.collectionName).insertOne(team);
    return { _id: result.insertedId, ...team };
  }

  // Update team by ID
  static async update(id, teamData) {
    const db = getDB();
    const updateData = {
      ...teamData,
      updated_at: new Date()
    };
    await db.collection(this.collectionName).updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );
    return await this.getById(id);
  }

  // Delete team by ID
  static async delete(id) {
    const db = getDB();
    const result = await db.collection(this.collectionName).deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  }

  // Delete all teams
  static async deleteAll() {
    const db = getDB();
    const result = await db.collection(this.collectionName).deleteMany({});
    return result.deletedCount;
  }
}

module.exports = TeamModel;
