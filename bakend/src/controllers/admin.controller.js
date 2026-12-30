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
        email: email.trim().toLowerCase(),
        password,
        name,
        role: 'admin'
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
      const admin = await AdminModel.getByEmail(email.trim().toLowerCase());
      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      if (admin.status === 'inactive') {
        return res.status(403).json({ success: false, message: 'This account has been deactivated. Contact the administrator.' });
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

  // Admin-only: create a support manager or support agent account.
  static async createSupportUser(req, res) {
    try {
      const { name, email, password, role } = req.body;
      const allowedRoles = ['support_manager', 'support_agent'];
      if (!name || !email || !password || !role) {
        return res.status(400).json({ success: false, message: 'Name, email, password and role are required.' });
      }
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({ success: false, message: 'Role must be support_manager or support_agent.' });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ success: false, message: 'Invalid email format.' });
      }
      if (password.length < 8) {
        return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' });
      }
      const user = await AdminModel.create({ name: name.trim(), email: email.trim().toLowerCase(), password, role });
      return res.status(201).json({ success: true, message: 'Support account created successfully.', data: user });
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  // Admin-only: list support accounts (never returns password hashes).
  static async getSupportUsers(req, res) {
    try {
      const users = (await AdminModel.getAll()).filter(user => ['support_manager', 'support_agent'].includes(user.role));
      return res.status(200).json({ success: true, count: users.length, data: users });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // Admin-only: change a support user's role or deactivate/reactivate the account.
  static async updateSupportUser(req, res) {
    try {
      const { id } = req.params;
      const { role, status } = req.body;
      const allowedRoles = ['support_manager', 'support_agent'];
      const allowedStatuses = ['active', 'inactive'];
      if (!role && !status) {
        return res.status(400).json({ success: false, message: 'Provide role or status to update.' });
      }
      if (role && !allowedRoles.includes(role)) {
        return res.status(400).json({ success: false, message: 'Invalid support role.' });
      }
      if (status && !allowedStatuses.includes(status)) {
        return res.status(400).json({ success: false, message: 'Status must be active or inactive.' });
      }
      const existing = await AdminModel.getById(id);
      if (!existing || !['support_manager', 'support_agent'].includes(existing.role)) {
        return res.status(404).json({ success: false, message: 'Support account not found.' });
      }
      const updated = await AdminModel.updateAccess(id, { role, status });
      const { password, ...safeUser } = updated;
      return res.status(200).json({ success: true, message: 'Support account updated.', data: safeUser });
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }
}

module.exports = AdminController;
