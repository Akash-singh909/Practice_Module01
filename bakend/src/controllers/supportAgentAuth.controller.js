const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { getDB } = require('../config/database');
const AdminModel = require('../models/admin.model');
const sendEmail = require('../utils/sendEmail');

const normalizeEmail = (value) => String(value || '').trim().toLowerCase();
const hashCode = (code) => crypto.createHash('sha256').update(`${process.env.JWT_SECRET}:${code}`).digest('hex');

class SupportAgentAuthController {
  static async requestReset(req, res, next) {
    try {
      const email = normalizeEmail(req.body.email);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
      }
      const account = await AdminModel.getByEmail(email);
      if (account && account.role === 'support_agent' && account.status !== 'inactive') {
        const code = String(crypto.randomInt(100000, 1000000));
        const now = new Date();
        const collection = getDB().collection('support_agent_password_otps');
        await collection.deleteMany({ email });
        await collection.insertOne({
          email,
          code_hash: hashCode(code),
          attempts: 0,
          expires_at: new Date(now.getTime() + 10 * 60 * 1000),
          created_at: now,
        });
        await sendEmail({
          email,
          subject: 'CodeBug Support Agent Password Reset',
          message: `Your password reset code is ${code}. It expires in 10 minutes.`,
          html: `<p>Your CodeBug Support password reset code:</p><h2 style="letter-spacing:6px">${code}</h2><p>It expires in 10 minutes. If you did not request this, ignore this email.</p>`,
        });
      }
      return res.json({ success: true, message: 'If an active support-agent account exists for this email, a reset code has been sent.' });
    } catch (error) {
      return next(error);
    }
  }

  static async resetPassword(req, res, next) {
    try {
      const email = normalizeEmail(req.body.email);
      const code = String(req.body.code || '').trim();
      const password = String(req.body.password || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(code) || password.length < 8) {
        return res.status(400).json({ success: false, message: 'Provide a valid email, 6-digit code, and password of at least 8 characters.' });
      }
      const collection = getDB().collection('support_agent_password_otps');
      const record = await collection.findOne({ email, expires_at: { $gt: new Date() }, attempts: { $lt: 5 } });
      if (!record || record.code_hash !== hashCode(code)) {
        if (record) await collection.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
        return res.status(401).json({ success: false, message: 'Invalid or expired reset code.' });
      }
      const account = await AdminModel.getByEmail(email);
      if (!account || account.role !== 'support_agent' || account.status === 'inactive') {
        return res.status(404).json({ success: false, message: 'Active support-agent account not found.' });
      }
      const passwordHash = await bcrypt.hash(password, 12);
      await getDB().collection('admins').updateOne(
        { _id: account._id, role: 'support_agent' },
        { $set: { password: passwordHash, password_changed_at: new Date(), updated_at: new Date() } },
      );
      await collection.deleteMany({ email });
      return res.json({ success: true, message: 'Password reset successfully. You can now sign in.' });
    } catch (error) {
      return next(error);
    }
  }

  static async changePassword(req, res, next) {
    try {
      const currentPassword = String(req.body.currentPassword || '');
      const newPassword = String(req.body.newPassword || '');
      if (newPassword.length < 8) return res.status(400).json({ success: false, message: 'New password must be at least 8 characters long.' });
      const account = await AdminModel.getById(req.admin.id);
      if (!account || account.role !== 'support_agent') return res.status(403).json({ success: false, message: 'Only support agents can change their password here.' });
      const valid = await AdminModel.verifyPassword(currentPassword, account.password);
      if (!valid) return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      const passwordHash = await bcrypt.hash(newPassword, 12);
      await getDB().collection('admins').updateOne(
        { _id: account._id, role: 'support_agent' },
        { $set: { password: passwordHash, password_changed_at: new Date(), updated_at: new Date() } },
      );
      return res.json({ success: true, message: 'Password updated successfully. Please sign in again.' });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = SupportAgentAuthController;
