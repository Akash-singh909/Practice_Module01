const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const LeaderAuthModel = require('../models/leaderAuth.model');
const sendEmail = require('../utils/sendEmail');
const { isValidEmail, normalizeEmail } = require('../utils/leaderPassword');
const {
  LEADER_COOKIE_NAME,
  TOKEN_TTL_SECONDS,
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_WINDOW_MS,
  getJwtSecret,
  getLeaderCookieOptions,
  getClearLeaderCookieOptions,
} = require('../middleware/leaderAuth.middleware');

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_WAIT_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const MIN_PASSWORD_LENGTH = 10;
const genericResetMessage = 'If an active team leader account exists for this email, a password reset code has been sent.';

function otpDigest(email, otp) {
  return crypto.createHmac('sha256', getJwtSecret()).update(`${normalizeEmail(email)}:${otp}`).digest('hex');
}

function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

function validateNewPassword(password) {
  return typeof password === 'string' && password.length >= MIN_PASSWORD_LENGTH && password.length <= 128;
}

class LeaderAuthController {
  static async login(req, res, next) {
    try {
      const { email, password } = req.body || {};
      if (!isValidEmail(email) || typeof password !== 'string' || !password || password.length > 128) {
        return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: 'A valid registered email address and password are required.' });
      }
      const normalizedEmail = normalizeEmail(email);
      const leader = await LeaderAuthModel.findByEmail(normalizedEmail);
      if (!leader) {
        const nonLeaderExists = await LeaderAuthModel.isNonLeaderAccount(normalizedEmail);
        if (nonLeaderExists) return res.status(403).json({ success: false, code: 'UNAUTHORIZED_ROLE', message: 'Only registered team leaders may access this portal.' });
        return res.status(401).json({ success: false, code: 'INVALID_CREDENTIALS', message: 'Invalid registered email or password.' });
      }
      if (leader.role !== 'team_leader' || leader.is_active === false) {
        return res.status(403).json({ success: false, code: leader.is_active === false ? 'ACCOUNT_INACTIVE' : 'UNAUTHORIZED_ROLE', message: 'This account is not permitted to access the team leader portal.' });
      }
      const now = new Date();
      if (leader.lock_until && new Date(leader.lock_until) > now) {
        const retryAfterSeconds = Math.max(1, Math.ceil((new Date(leader.lock_until).getTime() - now.getTime()) / 1000));
        res.set('Retry-After', String(retryAfterSeconds));
        return res.status(429).json({ success: false, code: 'RATE_LIMITED', retryAfterSeconds, attemptsRemaining: 0, message: 'Too many failed attempts. Try again later.' });
      }
      if (!(await LeaderAuthModel.verifyPassword(password, leader.password_hash))) {
        const attemptStatus = await LeaderAuthModel.recordFailedAttempt(leader, MAX_FAILED_ATTEMPTS, LOCKOUT_WINDOW_MS);
        if (attemptStatus.locked) {
          res.set('Retry-After', String(attemptStatus.retryAfterSeconds));
          return res.status(429).json({ success: false, code: 'RATE_LIMITED', retryAfterSeconds: attemptStatus.retryAfterSeconds, attemptsRemaining: 0, message: 'Too many failed attempts. Sign-in is temporarily locked for 15 minutes.' });
        }
        return res.status(401).json({ success: false, code: 'INVALID_CREDENTIALS', attemptsRemaining: attemptStatus.attemptsRemaining, message: `Email or password did not match. ${attemptStatus.attemptsRemaining} attempts remaining.` });
      }
      await LeaderAuthModel.resetFailedAttemptsAndTouchLogin(leader._id);
      const jti = crypto.randomUUID();
      const token = jwt.sign({ sub: leader._id.toString(), email: leader.email, role: 'team_leader', teamId: leader.team_id ? leader.team_id.toString() : undefined, teamName: leader.team_name, jti, tokenVersion: leader.token_version || 0 }, getJwtSecret(), { expiresIn: TOKEN_TTL_SECONDS });
      res.cookie(LEADER_COOKIE_NAME, token, getLeaderCookieOptions());
      return res.status(200).json({ success: true, message: 'Authentication successful', data: { leader: LeaderAuthModel.sanitizeLeader(leader), expiresInSeconds: TOKEN_TTL_SECONDS } });
    } catch (error) { return next(error); }
  }

  static async requestPasswordReset(req, res, next) {
    try {
      const email = normalizeEmail(req.body?.email);
      if (!isValidEmail(email)) return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: 'Enter a valid email address.' });
      const leader = await LeaderAuthModel.findByEmail(email);
      // Same response for known and unknown emails prevents account enumeration.
      if (!leader || leader.role !== 'team_leader' || leader.is_active === false) {
        return res.status(200).json({ success: true, message: genericResetMessage });
      }
      const now = new Date();
      if (leader.reset_otp_requested_at && now.getTime() - new Date(leader.reset_otp_requested_at).getTime() < OTP_RESEND_WAIT_MS) {
        return res.status(429).json({ success: false, code: 'OTP_RESEND_WAIT', message: 'Please wait one minute before requesting another code.' });
      }
      const otp = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
      await LeaderAuthModel.storePasswordResetOtp(leader._id, {
        otpHash: otpDigest(email, otp), expiresAt: new Date(now.getTime() + OTP_TTL_MS), requestedAt: now,
      });
      try {
        await sendEmail({
          email,
          subject: 'Your CodeBug password reset code',
          message: `Your CodeBug password reset code is ${otp}. It expires in 10 minutes. If you did not request this, ignore this email.`,
          html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#161616"><h2>CodeBug password reset</h2><p>Use this one-time code to reset your team leader password:</p><p style="font-size:30px;font-weight:bold;letter-spacing:8px">${otp}</p><p>This code expires in 10 minutes. Never share it with anyone.</p><p>If you did not request this, you can safely ignore this email.</p></div>`,
        });
      } catch (mailError) {
        await LeaderAuthModel.clearPasswordResetOtp(leader._id);
        return next(mailError);
      }
      return res.status(200).json({ success: true, message: genericResetMessage });
    } catch (error) { return next(error); }
  }

  static async resetPassword(req, res, next) {
    try {
      const email = normalizeEmail(req.body?.email);
      const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';
      const newPassword = req.body?.newPassword;
      if (!isValidEmail(email) || !/^\d{6}$/.test(otp) || !validateNewPassword(newPassword)) {
        return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: 'Enter a valid email, six-digit code, and a new password of at least 10 characters.' });
      }
      const leader = await LeaderAuthModel.findByEmail(email);
      if (!leader || leader.role !== 'team_leader' || !leader.reset_otp_hash || !leader.reset_otp_expires_at) {
        return res.status(400).json({ success: false, code: 'INVALID_RESET_CODE', message: 'The reset code is invalid or expired. Request a new code.' });
      }
      if (new Date(leader.reset_otp_expires_at) <= new Date()) {
        await LeaderAuthModel.clearPasswordResetOtp(leader._id);
        return res.status(400).json({ success: false, code: 'RESET_CODE_EXPIRED', message: 'The reset code has expired. Request a new code.' });
      }
      if ((leader.reset_otp_attempts || 0) >= MAX_OTP_ATTEMPTS) {
        await LeaderAuthModel.clearPasswordResetOtp(leader._id);
        return res.status(429).json({ success: false, code: 'OTP_ATTEMPTS_EXCEEDED', message: 'Too many incorrect codes. Request a new code.' });
      }
      if (!safeEqualHex(leader.reset_otp_hash, otpDigest(email, otp))) {
        const attempts = await LeaderAuthModel.incrementResetOtpAttempts(leader._id);
        return res.status(400).json({ success: false, code: 'INVALID_RESET_CODE', message: `Incorrect reset code. ${Math.max(0, MAX_OTP_ATTEMPTS - attempts)} attempts remaining.` });
      }
      await LeaderAuthModel.setPasswordAndClearReset(leader._id, newPassword);
      res.clearCookie(LEADER_COOKIE_NAME, getClearLeaderCookieOptions());
      return res.status(200).json({ success: true, message: 'Password reset successful. Please sign in with your new password.' });
    } catch (error) { return next(error); }
  }

  static async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body || {};
      if (typeof currentPassword !== 'string' || !currentPassword || !validateNewPassword(newPassword)) {
        return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: 'Current password is required. New password must be at least 10 characters.' });
      }
      const leader = await LeaderAuthModel.findById(req.teamLeader.id);
      if (!leader || !(await LeaderAuthModel.verifyPassword(currentPassword, leader.password_hash))) {
        return res.status(400).json({ success: false, code: 'CURRENT_PASSWORD_INVALID', message: 'Your current password is incorrect.' });
      }
      if (currentPassword === newPassword) return res.status(400).json({ success: false, code: 'PASSWORD_UNCHANGED', message: 'Choose a new password different from your current password.' });
      const updated = await LeaderAuthModel.changePassword(leader._id, newPassword);
      const jti = crypto.randomUUID();
      const { iat, exp, ...sessionClaims } = req.leaderTokenPayload;
      const token = jwt.sign({ ...sessionClaims, jti, tokenVersion: updated.token_version }, getJwtSecret(), { expiresIn: TOKEN_TTL_SECONDS });
      res.cookie(LEADER_COOKIE_NAME, token, getLeaderCookieOptions());
      return res.status(200).json({ success: true, message: 'Password changed successfully. Your session has been refreshed.' });
    } catch (error) { return next(error); }
  }

  static async getSession(req, res) {
    return res.status(200).json({ success: true, data: { leader: req.teamLeader, expiresInSeconds: req.tokenExpiresInSeconds } });
  }

  static async logout(req, res, next) {
    try {
      const token = req.cookies?.[LEADER_COOKIE_NAME];
      if (token) {
        try {
          const decoded = jwt.verify(token, getJwtSecret(), { ignoreExpiration: true });
          if (decoded?.jti) await LeaderAuthModel.revokeToken(decoded.jti, decoded.exp ? new Date(decoded.exp * 1000) : new Date(Date.now() + TOKEN_TTL_SECONDS * 1000));
        } catch { /* Always clear the cookie even if the token is malformed. */ }
      }
      res.clearCookie(LEADER_COOKIE_NAME, getClearLeaderCookieOptions());
      return res.status(200).json({ success: true, message: 'Logged out securely' });
    } catch (error) { return next(error); }
  }
}

module.exports = LeaderAuthController;
