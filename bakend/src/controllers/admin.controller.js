const AdminModel = require('../models/admin.model');
const jwt = require('jsonwebtoken');

class AdminController {
  // Admin signup
  static async signup(req, res) {
    try {
      const { email, password, name } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required'
        });
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format'
        });
      }

      // Password validation (minimum 6 characters)
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters long'
        });
      }

      // Create admin
      const admin = await AdminModel.create({
        email,
        password,
        name
      });

      // Generate JWT token (expires in 1 day)
      const token = jwt.sign(
        { 
          id: admin._id,
          email: admin.email,
          role: admin.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );

      res.status(201).json({
        success: true,
        message: 'Admin registered successfully',
        data: {
          admin,
          token
        }
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Admin login
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required'
        });
      }

      // Find admin by email
      const admin = await AdminModel.getByEmail(email);
      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Verify password
      const isValidPassword = await AdminModel.verifyPassword(password, admin.password);
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Generate JWT token (expires in 1 day)
      const token = jwt.sign(
        { 
          id: admin._id,
          email: admin.email,
          role: admin.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );

      // Remove password from response
      const { password: _, ...adminWithoutPassword } = admin;

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          admin: adminWithoutPassword,
          token
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get current admin profile (requires authentication)
  static async getProfile(req, res) {
    try {
      const admin = await AdminModel.getById(req.admin.id);
      
      if (!admin) {
        return res.status(404).json({
          success: false,
          message: 'Admin not found'
        });
      }

      // Remove password from response
      const { password, ...adminWithoutPassword } = admin;

      res.status(200).json({
        success: true,
        data: adminWithoutPassword
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get all admins (requires authentication)
  static async getAll(req, res) {
    try {
      const admins = await AdminModel.getAll();

      res.status(200).json({
        success: true,
        count: admins.length,
        data: admins
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = AdminController;
