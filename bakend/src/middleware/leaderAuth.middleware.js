const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const LeaderAuthModel = require('../models/leaderAuth.model');

const LEADER_COOKIE_NAME = 'codebug_leader_token';
const TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim()) {
    const err = new Error('JWT_SECRET environment variable is not configured');
    err.statusCode = 500;
    throw err;
  }
  return secret;
}

function getCookieSecurityFlags() {
  const isSecure =
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === 'true'
      : process.env.NODE_ENV === 'production';

  const sameSite = process.env.COOKIE_SAME_SITE || 'strict';

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite,
    path: '/',
  };
}

function getLeaderCookieOptions() {
  return {
    ...getCookieSecurityFlags(),
    maxAge: TOKEN_TTL_SECONDS * 1000,
  };
}

function getClearLeaderCookieOptions() {
  return getCookieSecurityFlags();
}

/**
 * IP-level brute-force rate limiter for the leader login endpoint.
 * Failed attempts are also tracked per leader account in MongoDB (5 attempts -> 15m lockout).
 */
const leaderLoginRateLimiter = rateLimit({
  windowMs: LOCKOUT_WINDOW_MS,
  max: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    const resetTime = req.rateLimit?.resetTime
      ? new Date(req.rateLimit.resetTime).getTime()
      : Date.now() + LOCKOUT_WINDOW_MS;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetTime - Date.now()) / 1000));

    res.set('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({
      success: false,
      code: 'RATE_LIMITED',
      retryAfterSeconds,
      attemptsRemaining: 0,
      message: 'Too many failed login attempts from this network. Try again in 15 minutes.',
    });
  },
});

/**
 * Verifies the HttpOnly JWT cookie, revocation status, and strict team_leader role.
 */
async function requireTeamLeaderAuth(req, res, next) {
  try {
    const token = req.cookies?.[LEADER_COOKIE_NAME];

    if (!token) {
      return res.status(401).json({
        success: false,
        code: 'NO_TOKEN',
        message: 'Authentication required. No session cookie found.',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, getJwtSecret());
    } catch (err) {
      res.clearCookie(LEADER_COOKIE_NAME, getClearLeaderCookieOptions());

      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          code: 'TOKEN_EXPIRED',
          message: 'Your HTTP-only session cookie has expired. Please sign in again.',
        });
      }

      return res.status(401).json({
        success: false,
        code: 'INVALID_TOKEN',
        message: 'Invalid authentication session. Please sign in again.',
      });
    }

    if (decoded.role !== 'team_leader') {
      return res.status(403).json({
        success: false,
        code: 'UNAUTHORIZED_ROLE',
        message: 'Access denied. Only registered team leaders are authorized.',
      });
    }

    if (decoded.jti && (await LeaderAuthModel.isTokenRevoked(decoded.jti))) {
      res.clearCookie(LEADER_COOKIE_NAME, getClearLeaderCookieOptions());
      return res.status(401).json({
        success: false,
        code: 'SESSION_REVOKED',
        message: 'Session has been logged out. Please sign in again.',
      });
    }

    const leader = await LeaderAuthModel.findById(decoded.sub);
    if (!leader) {
      res.clearCookie(LEADER_COOKIE_NAME, getClearLeaderCookieOptions());
      return res.status(401).json({
        success: false,
        code: 'INVALID_TOKEN',
        message: 'Registered team leader account no longer exists.',
      });
    }

    if (leader.role !== 'team_leader') {
      return res.status(403).json({
        success: false,
        code: 'UNAUTHORIZED_ROLE',
        message: 'Access denied. Account role is not team_leader.',
      });
    }

    if (leader.is_active === false) {
      res.clearCookie(LEADER_COOKIE_NAME, getClearLeaderCookieOptions());
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_INACTIVE',
        message: 'Team leader account is inactive.',
      });
    }

    if ((leader.token_version || 0) !== (decoded.tokenVersion || 0)) {
      res.clearCookie(LEADER_COOKIE_NAME, getClearLeaderCookieOptions());
      return res.status(401).json({
        success: false,
        code: 'SESSION_REVOKED',
        message: 'Session invalidated. Please sign in again.',
      });
    }

    const nowEpoch = Math.floor(Date.now() / 1000);
    req.teamLeader = LeaderAuthModel.sanitizeLeader(leader);
    req.leaderTokenPayload = decoded;
    req.tokenExpiresInSeconds = decoded.exp
      ? Math.max(0, decoded.exp - nowEpoch)
      : TOKEN_TTL_SECONDS;

    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  LEADER_COOKIE_NAME,
  TOKEN_TTL_SECONDS,
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_WINDOW_MS,
  getJwtSecret,
  getLeaderCookieOptions,
  getClearLeaderCookieOptions,
  leaderLoginRateLimiter,
  requireTeamLeaderAuth,
};
