const { getDB } = require('../config/database');
const { ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');

class AdminModel {
  static collectionName = 'admins';

  // Get admin by email
  static async getByEmail(email) {
    const db = getDB();
    return await db.collection(this.collectionName).findOne({ email });
  }

  // Get admin by ID
  static async getById(id) {
    const db = getDB();
    return await db.collection(this.collectionName).findOne({ _id: new ObjectId(id) });
  }

  // Create new admin
  static async create(adminData) {
    const db = getDB();
    
    // Check if admin already exists
    const existingAdmin = await this.getByEmail(adminData.email);
    if (existingAdmin) {
      throw new Error('Admin with this email already exists');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminData.password, salt);

    const admin = {
      email: adminData.email,
      password: hashedPassword,
      name: adminData.name || '',
      role: adminData.role || 'admin',
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    };

    const result = await db.collection(this.collectionName).insertOne(admin);
    
    // Return admin without password
    const { password, ...adminWithoutPassword } = admin;
    return { _id: result.insertedId, ...adminWithoutPassword };
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Update admin
  static async update(id, adminData) {
    const db = getDB();
    
    const updateData = {
      ...adminData,
      updated_at: new Date()
    };

    // Remove password from update if it exists (should be updated separately)
    delete updateData.password;

    await db.collection(this.collectionName).updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    return await this.getById(id);
  }

  // Update support account role/status without touching the password.
  static async updateAccess(id, updates) {
    const db = getDB();
    const allowed = {};
    if (updates.role) allowed.role = updates.role;
    if (updates.status) allowed.status = updates.status;
    allowed.updated_at = new Date();
    await db.collection(this.collectionName).updateOne(
      { _id: new ObjectId(id) },
      { $set: allowed }
    );
    return await this.getById(id);
  }

  // Count admins (used to allow bootstrapping the very first admin only)
  static async count() {
    const db = getDB();
    return await db.collection(this.collectionName).countDocuments({});
  }

  // Get all admins
  static async getAll() {
    const db = getDB();
    const admins = await db.collection(this.collectionName).find().toArray();
    
    // Remove passwords from all admins
    return admins.map(admin => {
      const { password, ...adminWithoutPassword } = admin;
      return adminWithoutPassword;
    });
  }
}

module.exports = AdminModel;
