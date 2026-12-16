const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const LeaderAuthModel = require('../models/leaderAuth.model');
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

class LeaderAuthController {
  /**
   * POST /api/v1/auth/leader/login
   * Authenticates a registered team leader and issues an HttpOnly JWT cookie.
   */
  static async login(req, res, next) {
    try {
      const { email, password } = req.body || {};

      if (!isValidEmail(email) || typeof password !== 'string' || !password || password.length > 128) {
        return res.status(400).json({
          success: false,
          code: 'VALIDATION_ERROR',
          message: 'A valid registered email address and system-generated password are required.',
        });
      }

      const normalizedEmail = normalizeEmail(email);
      const leader = await LeaderAuthModel.findByEmail(normalizedEmail);

      if (!leader) {
        const nonLeaderExists = await LeaderAuthModel.isNonLeaderAccount(normalizedEmail);
        if (nonLeaderExists) {
          return res.status(403).json({
            success: false,
            code: 'UNAUTHORIZED_ROLE',
            message: 'Account found, but role is not team_leader. Only registered team leaders may access this portal.',
          });
        }

        return res.status(401).json({
          success: false,
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid registered email or system-generated password.',
        });
      }

      if (leader.role !== 'team_leader') {
        return res.status(403).json({
          success: false,
          code: 'UNAUTHORIZED_ROLE',
          message: 'Account role is not team_leader. Only registered team leaders may log in.',
        });
      }

      if (leader.is_active === false) {
        return res.status(403).json({
          success: false,
          code: 'ACCOUNT_INACTIVE',
          message: 'This team leader account is currently inactive.',
        });
      }

      const now = new Date();
      if (leader.lock_until && new Date(leader.lock_until) > now) {
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((new Date(leader.lock_until).getTime() - now.getTime()) / 1000)
        );
        res.set('Retry-After', String(retryAfterSeconds));
        return res.status(429).json({
          success: false,
          code: 'RATE_LIMITED',
          retryAfterSeconds,
          attemptsRemaining: 0,
          message: 'Too many failed login attempts. Sign-in is temporarily locked.',
        });
      }

      const isPasswordValid = await LeaderAuthModel.verifyPassword(password, leader.password_hash);
      if (!isPasswordValid) {
        const attemptStatus = await LeaderAuthModel.recordFailedAttempt(
          leader,
          MAX_FAILED_ATTEMPTS,
          LOCKOUT_WINDOW_MS
        );

        if (attemptStatus.locked) {
          res.set('Retry-After', String(attemptStatus.retryAfterSeconds));
          return res.status(429).json({
            success: false,
            code: 'RATE_LIMITED',
            retryAfterSeconds: attemptStatus.retryAfterSeconds,
            attemptsRemaining: 0,
            message: 'Too many failed login attempts. Sign-in is temporarily locked for 15 minutes.',
          });
        }

        return res.status(401).json({
          success: false,
          code: 'INVALID_CREDENTIALS',
          attemptsRemaining: attemptStatus.attemptsRemaining,
          message: `Email or system-generated password did not match. ${attemptStatus.attemptsRemaining} attempts remaining before lockout.`,
        });
      }

      await LeaderAuthModel.resetFailedAttemptsAndTouchLogin(leader._id);

      const jti = crypto.randomUUID();
      const token = jwt.sign(
        {
          sub: leader._id.toString(),
          email: leader.email,
          role: 'team_leader',
          teamId: leader.team_id ? leader.team_id.toString() : undefined,
          teamName: leader.team_name,
          jti,
          tokenVersion: leader.token_version || 0,
        },
        getJwtSecret(),
        { expiresIn: TOKEN_TTL_SECONDS }
      );

      res.cookie(LEADER_COOKIE_NAME, token, getLeaderCookieOptions());

      return res.status(200).json({
        success: true,
        message: 'Authentication successful',
        data: {
          leader: LeaderAuthModel.sanitizeLeader(leader),
          expiresInSeconds: TOKEN_TTL_SECONDS,
        },
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * GET /api/v1/auth/leader/session
   * Returns active authenticated team leader session metadata.
   */
  static async getSession(req, res) {
    return res.status(200).json({
      success: true,
      data: {
        leader: req.teamLeader,
        expiresInSeconds: req.tokenExpiresInSeconds,
      },
    });
  }

  /**
   * POST /api/v1/auth/leader/logout
   * Revokes the current JWT (if present) and clears the HttpOnly cookie.
   */
  static async logout(req, res, next) {
    try {
      const token = req.cookies?.[LEADER_COOKIE_NAME];

      if (token) {
        try {
          const decoded = jwt.verify(token, getJwtSecret(), { ignoreExpiration: true });
          if (decoded?.jti) {
            const expiresAt = decoded.exp
              ? new Date(decoded.exp * 1000)
              : new Date(Date.now() + TOKEN_TTL_SECONDS * 1000);
            await LeaderAuthModel.revokeToken(decoded.jti, expiresAt);
          }
        } catch {
          // Ignore malformed token during logout and still clear cookie
        }
      }

      res.clearCookie(LEADER_COOKIE_NAME, getClearLeaderCookieOptions());

      return res.status(200).json({
        success: true,
        message: 'Logged out securely',
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = LeaderAuthController;
