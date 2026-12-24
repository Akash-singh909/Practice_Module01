const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { getDB } = require('../config/database');
const TeamModel = require('../models/team.model');
const sendEmail = require('../utils/sendEmail');
const { COOKIE_NAME, cookieOptions } = require('../middleware/supportMemberAuth.middleware');

const OTP_TTL_MS = 10 * 60 * 1000;
const normalizeEmail = (value) => String(value || '').trim().toLowerCase();
const hashOtp = (otp) => crypto.createHash('sha256').update(`${process.env.JWT_SECRET}:${otp}`).digest('hex');

async function findRegisteredMember(email) {
  const teams = await TeamModel.getAll();
  for (const team of teams) {
    for (const key of ['leader', 'member2', 'member3', 'member4']) {
      const member = team[key];
      if (team.status !== 'rejected' && member && normalizeEmail(member.email) === email && member.registration_status !== 'rejected') {
        return { team, member, key };
      }
    }
  }
  return null;
}

class SupportMemberAuthController {
  static async requestOtp(req, res, next) {
    try {
      const email = normalizeEmail(req.body.email);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ success: false, message: 'Enter a valid registered team email address.' });
      }
      const match = await findRegisteredMember(email);
      // Do not reveal whether an address is registered.
      if (match) {
        const otp = String(crypto.randomInt(100000, 1000000));
        const now = new Date();
        const db = getDB();
        await db.collection('support_member_otps').deleteMany({ email });
        await db.collection('support_member_otps').insertOne({
          email,
          otp_hash: hashOtp(otp),
          attempts: 0,
          expires_at: new Date(now.getTime() + OTP_TTL_MS),
          created_at: now,
        });
        await sendEmail({
          email,
          subject: 'Your CodeBug Support Login OTP',
          message: `Your CodeBug Support login verification code is ${otp}. It expires in 10 minutes. If you did not request this, ignore this email.`,
          html: `<p>Your CodeBug Support login verification code is:</p><h2 style="letter-spacing:6px">${otp}</h2><p>This code expires in 10 minutes. If you did not request this, ignore this email.</p>`,
        });
      }
      return res.json({ success: true, message: 'If this email belongs to a registered team member, a verification code has been sent.' });
    } catch (error) {
      return next(error);
    }
  }

  static async verifyOtp(req, res, next) {
    try {
      const email = normalizeEmail(req.body.email);
      const otp = String(req.body.otp || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(otp)) {
        return res.status(400).json({ success: false, message: 'Enter the registered email and 6-digit verification code.' });
      }
      const db = getDB();
      const record = await db.collection('support_member_otps').findOne({
        email,
        expires_at: { $gt: new Date() },
        attempts: { $lt: 5 },
      });
      if (!record || record.otp_hash !== hashOtp(otp)) {
        if (record) await db.collection('support_member_otps').updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
        return res.status(401).json({ success: false, message: 'Invalid or expired verification code.' });
      }
      const match = await findRegisteredMember(email);
      if (!match) return res.status(401).json({ success: false, message: 'This email is no longer registered with a team.' });
      await db.collection('support_member_otps').deleteMany({ email });
      const token = jwt.sign({
        role: 'team_member',
        email,
        teamId: match.team._id.toString(),
        memberKey: match.key,
      }, process.env.JWT_SECRET, { expiresIn: '8h' });
      res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: 8 * 60 * 60 * 1000 });
      return res.json({
        success: true,
        message: 'Email verified successfully.',
        data: {
          name: match.member.name || '',
          email,
          team_name: match.team.team_name || '',
          team_id: match.team.team_code || match.team._id.toString(),
        },
      });
    } catch (error) {
      return next(error);
    }
  }

  static async me(req, res) {
    return res.json({ success: true, data: req.supportMember });
  }

  static async logout(req, res) {
    res.clearCookie(COOKIE_NAME, cookieOptions());
    return res.json({ success: true, message: 'Signed out successfully.' });
  }
}

module.exports = SupportMemberAuthController;
