const jwt = require('jsonwebtoken');
const AdminModel = require('../models/admin.model');

// Existing website/admin APIs remain restricted to the full-access admin role.
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || decoded.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied. Admin privileges required.' });
    }
    req.admin = decoded;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') return res.status(401).json({ success: false, message: 'Token expired. Please login again.' });
    if (error.name === 'JsonWebTokenError') return res.status(401).json({ success: false, message: 'Invalid token.' });
    return res.status(500).json({ success: false, message: 'Authentication failed.' });
  }
};

// Shared authentication for support endpoints. Permissions are still checked per route.
const supportAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }
    const decoded = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET);
    const allowedRoles = ['admin', 'support_manager', 'support_agent'];
    if (!decoded || !allowedRoles.includes(decoded.role)) {
      return res.status(403).json({ success: false, message: 'Support access required.' });
    }
    // Re-check the database so a deactivated agent or changed role loses access immediately.
    const account = await AdminModel.getById(decoded.id);
    if (!account || account.status === 'inactive' || account.role !== decoded.role) {
      return res.status(403).json({ success: false, message: 'This support account is inactive or its permissions have changed.' });
    }
    if (account.password_changed_at && decoded.iat < Math.floor(new Date(account.password_changed_at).getTime() / 1000)) {
      return res.status(401).json({ success: false, message: 'Password changed. Please sign in again.' });
    }
    req.admin = {
      id: account._id.toString(),
      email: account.email,
      name: account.name || '',
      role: account.role,
    };
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') return res.status(401).json({ success: false, message: 'Token expired. Please login again.' });
    if (error.name === 'JsonWebTokenError') return res.status(401).json({ success: false, message: 'Invalid token.' });
    return res.status(500).json({ success: false, message: 'Authentication failed.' });
  }
};

const requireRoles = (...roles) => (req, res, next) => {
  if (!req.admin || !roles.includes(req.admin.role)) {
    return res.status(403).json({ success: false, message: 'You do not have permission to perform this action.' });
  }
  return next();
};

module.exports = authMiddleware;
module.exports.supportAuthMiddleware = supportAuthMiddleware;
module.exports.requireRoles = requireRoles;
