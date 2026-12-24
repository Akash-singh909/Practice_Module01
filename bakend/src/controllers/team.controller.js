const TeamModel = require('../models/team.model');
const { getClient } = require('../config/database');
const LeaderAuthModel = require('../models/leaderAuth.model');
const sendEmail = require('../utils/sendEmail');
const {
  buildLeaderCredentialsEmail,
  buildMemberConfirmationEmail,
} = require('../utils/registrationEmails');
const { getRegistrationStatus } = require('../utils/registrationDeadline');
const {
  generateSystemPassword,
  isValidEmail,
  normalizeEmail,
} = require('../utils/leaderPassword');

const MEMBER_KEYS = ['member2', 'member3', 'member4'];

function cleanText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

// Keep only known member fields so arbitrary data can't be stored via registration.
function cleanMember(member) {
  if (!member || typeof member !== 'object') return null;
  const cleaned = {
    name: cleanText(member.name, 100),
    phone: cleanText(member.phone, 20),
    email: normalizeEmail(member.email),
  };
  if (!cleaned.name && !cleaned.phone && !cleaned.email) return null;
  return cleaned;
}

class TeamController {
  // Get all teams
  static async getAll(req, res) {
    try {
      const teams = await TeamModel.getAll();

      res.status(200).json({
        success: true,
        count: teams.length,
        data: teams
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get team by ID
  static async getById(req, res) {
    try {
      const { id } = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Team ID is required'
        });
      }

      const team = await TeamModel.getById(id);

      if (!team) {
        return res.status(404).json({
          success: false,
          message: 'Team not found'
        });
      }

      res.status(200).json({
        success: true,
        data: team
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Public status endpoint used by the homepage and registration page.
  static async registrationStatus(req, res) {
    try {
      res.set('Cache-Control', 'no-store');
      const status = await getRegistrationStatus();
      return res.status(200).json({ success: true, data: status });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Unable to check registration status.' });
    }
  }

  // Create new team (public registration). The deadline is enforced server-side;
  // frontend visibility is only a convenience and cannot bypass this check.
  static async create(req, res) {
    try {
      const registrationStatus = await getRegistrationStatus();
      if (!registrationStatus.open) {
        return res.status(403).json({
          success: false,
          code: registrationStatus.configured ? 'REGISTRATION_CLOSED' : 'REGISTRATION_DEADLINE_NOT_CONFIGURED',
          message: registrationStatus.message,
          deadline: registrationStatus.deadline,
        });
      }

      const body = req.body || {};
      const teamName = cleanText(body.team_name, 100);
      const collegeName = cleanText(body.college_name, 150);
      const leader = cleanMember(body.leader);

      if (!teamName || !collegeName || !leader || !leader.name || !leader.email) {
        return res.status(400).json({
          success: false,
          message: 'Team name, leader name, leader email, and college name are required'
        });
      }

      if (!isValidEmail(leader.email)) {
        return res.status(400).json({
          success: false,
          message: 'A valid team leader email address is required'
        });
      }

      const members = {};
      for (const key of MEMBER_KEYS) {
        const member = cleanMember(body[key]);
        if (member && member.email && !isValidEmail(member.email)) {
          return res.status(400).json({
            success: false,
            message: `A valid email address is required for ${key}`
          });
        }
        members[key] = member || {};
      }

      // CodeBug teams must contain exactly four complete participants:
      // one team leader and three team members.
      const incompleteMemberKey = MEMBER_KEYS.find((key) =>
        !members[key].name || !members[key].email || !/^\d{10}$/.test(members[key].phone || '')
      );
      if (!leader.phone || !/^\d{10}$/.test(leader.phone) || incompleteMemberKey) {
        return res.status(400).json({
          success: false,
          code: 'TEAM_REQUIRES_FOUR_MEMBERS',
          message: 'A team must register exactly four participants. Enter the name, valid email and 10-digit contact number for the team leader and all three members.'
        });
      }

      const allEmails = [leader.email, ...MEMBER_KEYS.map((k) => members[k].email).filter(Boolean)];
      if (new Set(allEmails).size !== allEmails.length) {
        return res.status(400).json({
          success: false,
          message: 'Each team member must use a different email address'
        });
      }

      const existingLeader = await LeaderAuthModel.findByEmail(leader.email);
      if (existingLeader) {
        return res.status(409).json({
          success: false,
          message: 'A team leader with this email is already registered'
        });
      }

      // Plain password exists only in memory long enough to email it;
      // only its bcrypt hash is persisted (see LeaderAuthModel.createLeaderAccount).
      const systemGeneratedPassword = generateSystemPassword(12);

      const team = await TeamModel.create({
        team_name: teamName,
        leader,
        ...members,
        college_name: collegeName
      });

      try {
        await LeaderAuthModel.createLeaderAccount({
          teamId: team._id,
          teamName,
          name: leader.name,
          email: leader.email,
          phone: leader.phone,
          plainPassword: systemGeneratedPassword,
        });
      } catch (leaderError) {
        await TeamModel.delete(team._id.toString());
        if (leaderError && leaderError.code === 11000) {
          return res.status(409).json({
            success: false,
            message: 'A team leader with this email is already registered'
          });
        }
        throw leaderError;
      }

      // Send each email individually so no recipient sees another's address.
      const loginUrl = `${(process.env.FRONTEND_URL || 'http://localhost:4444').replace(/\/$/, '')}/leader-login`;
      const details = { teamName, collegeName, leaderName: leader.name };

      const leaderEmail = buildLeaderCredentialsEmail({
        ...details,
        leaderEmail: leader.email,
        password: systemGeneratedPassword,
        loginUrl,
      });

      const jobs = [
        { role: 'leader', key: 'leader', to: leader.email, content: leaderEmail },
        ...MEMBER_KEYS.filter((k) => members[k].email).map((k) => ({
          role: 'member',
          key: k,
          to: members[k].email,
          content: buildMemberConfirmationEmail({ ...details, memberName: members[k].name }),
        })),
      ];

      const results = await Promise.allSettled(
        jobs.map((job) => sendEmail({ email: job.to, ...job.content }))
      );

      let membersNotified = 0;
      let leaderCredentialsSent = false;
      const emailStatuses = {};
      results.forEach((result, i) => {
        emailStatuses[jobs[i].key] = result.status === 'fulfilled' ? 'sent' : 'failed';
        if (result.status === 'fulfilled') {
          if (jobs[i].role === 'leader') leaderCredentialsSent = true;
          else membersNotified += 1;
        } else {
          console.error(
            `Registration email (${jobs[i].role}) failed for team ${team._id}:`,
            result.reason && result.reason.message
          );
        }
      });

      try {
        await TeamModel.setConfirmationEmailStatuses(team._id, emailStatuses);
      } catch (statusError) {
        console.error(`Could not record email statuses for team ${team._id}:`, statusError.message);
      }

      return res.status(201).json({
        success: true,
        message: leaderCredentialsSent
          ? 'Team registered successfully. Login details have been emailed to the team leader.'
          : 'Team registered successfully, but the login email could not be sent. Please contact the organisers.',
        data: { _id: team._id, team_code: team.team_code, team_name: team.team_name },
        notifications: {
          leaderCredentialsSent,
          membersNotified,
          membersTotal: jobs.length - 1,
        }
      });
    } catch (error) {
      console.error('Team registration failed:', error);
      return res.status(500).json({
        success: false,
        message: 'Registration failed. Please try again later.'
      });
    }
  }

  // Update team by ID
  static async update(req, res) {
    try {
      const {
        id,
        team_name,
        leader,
        member2,
        member3,
        member4,
        college_name
      } = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Team ID is required'
        });
      }

      const updateData = {};
      if (team_name !== undefined) updateData.team_name = team_name;
      if (leader !== undefined) updateData.leader = leader;
      if (member2 !== undefined) updateData.member2 = member2;
      if (member3 !== undefined) updateData.member3 = member3;
      if (member4 !== undefined) updateData.member4 = member4;
      if (college_name !== undefined) updateData.college_name = college_name;

      const team = await TeamModel.update(id, updateData);

      res.status(200).json({
        success: true,
        message: 'Team updated successfully',
        data: team
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // Delete a team and its associated leader account atomically.
  static async delete(req, res) {
    const { id } = req.body || {};

    if (!id) {
      return res.status(400).json({ success: false, message: 'Team ID is required' });
    }

    const session = getClient().startSession();
    let result = null;

    try {
      await session.withTransaction(async () => {
        const team = await TeamModel.getById(id, session);
        if (!team) {
          const error = new Error('Team not found');
          error.statusCode = 404;
          throw error;
        }

        // Remove the linked leader by team_id, with a safe legacy-email fallback.
        const deletedLeaders = await LeaderAuthModel.deleteByTeamId(
          id,
          session,
          team.leader?.email
        );

        const deletedTeam = await TeamModel.delete(id, session);
        if (!deletedTeam) {
          throw new Error('Team deletion failed; no records were committed.');
        }

        result = { deletedLeaders, deletedTeams: 1 };
      });

      return res.status(200).json({
        success: true,
        message: 'Team and associated leader account deleted successfully',
        data: result
      });
    } catch (error) {
      console.error('Team deletion error:', error);
      return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Team deletion failed'
      });
    } finally {
      await session.endSession();
    }
  }

  // Delete all teams and associated leader accounts
  static async deleteAll(req, res) {
    try {
      const deletedLeaders = await LeaderAuthModel.deleteAllLeaders();

      const deletedTeams = await TeamModel.deleteAll();

      return res.status(200).json({
        success: true,
        message: `Deleted ${deletedTeams} teams and ${deletedLeaders} leader accounts`,
        data: {
          deletedTeams,
          deletedLeaders
        }
      });

    } catch (error) {
      console.error('Delete all teams error:', error);

      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

}

module.exports = TeamController;
