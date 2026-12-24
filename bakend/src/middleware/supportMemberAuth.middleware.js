const jwt = require('jsonwebtoken');
const TeamModel = require('../models/team.model');

const COOKIE_NAME = 'codebug_support_member_token';

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
    sameSite: process.env.COOKIE_SAME_SITE || 'strict',
    path: '/',
  };
}

async function requireSupportMemberAuth(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) return res.status(401).json({ success: false, code: 'NO_TOKEN', message: 'Please verify your registered team email first.' });
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      res.clearCookie(COOKIE_NAME, cookieOptions());
      return res.status(401).json({ success: false, code: 'INVALID_SESSION', message: 'Your support session expired. Please verify your email again.' });
    }
    if (decoded.role !== 'team_member' || !decoded.teamId || !decoded.memberKey || !decoded.email) {
      res.clearCookie(COOKIE_NAME, cookieOptions());
      return res.status(401).json({ success: false, message: 'Invalid support session.' });
    }
    const team = await TeamModel.getById(decoded.teamId);
    const member = team && team[decoded.memberKey];
    if (!member || String(member.email || '').trim().toLowerCase() !== decoded.email) {
      res.clearCookie(COOKIE_NAME, cookieOptions());
      return res.status(401).json({ success: false, message: 'This email is no longer registered with a team.' });
    }
    req.supportMember = {
      id: `${team._id.toString()}:${decoded.memberKey}`,
      team_id: team._id.toString(),
      team_name: team.team_name || '',
      member_key: decoded.memberKey,
      name: member.name || '',
      email: decoded.email,
      role: 'team_member',
    };
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { COOKIE_NAME, cookieOptions, requireSupportMemberAuth };
