const TeamModel = require('../models/team.model');
const { normalizeEmail, isValidEmail } = require('../utils/leaderPassword');
const LeaderAuthModel = require('../models/leaderAuth.model');
const { getClient } = require('../config/database');
const sendEmail = require('../utils/sendEmail');
const { buildMemberConfirmationEmail } = require('../utils/registrationEmails');
const WebsiteDataModel = require('../models/websiteData.model');

const STATUS_LABELS = {
  registered: 'Registered',
  verified: 'Verified',
  rejected: 'Rejected',
};

const EMAIL_LABELS = {
  sent: 'Confirmation email sent',
  failed: 'Confirmation email failed',
  pending: 'Confirmation email pending',
};

const EDITABLE_MEMBER_KEYS = ['leader', ...TeamModel.MEMBER_KEYS];

async function getRegistrationEditState() {
  const websiteData = await WebsiteDataModel.get();
  // Prefer the dedicated deadline; fall back to the homepage event date/time
  // for existing records created before the unified deadline field existed.
  const raw = websiteData?.registration_deadline || websiteData?.date_time;
  const timestamp = raw ? Date.parse(raw) : NaN;

  if (!Number.isFinite(timestamp)) {
    return {
      enabled: false,
      deadline: null,
      reason: 'The organisers have not configured the team registration editing deadline yet.',
    };
  }

  const deadline = new Date(timestamp);
  return Date.now() < timestamp
    ? { enabled: true, deadline: deadline.toISOString(), reason: '' }
    : {
        enabled: false,
        deadline: deadline.toISOString(),
        reason: 'The registration deadline has passed. Team information is locked.',
      };
}

function cleanMemberInput(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = normalizeEmail(body.email);
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  if (!name || !email || !isValidEmail(email) || !/^\d{10}$/.test(phone)) {
    const error = new Error('Full name, valid email address and contact number are required.');
    error.status = 400;
    throw error;
  }
  if (name.length > 100) {
    const error = new Error('Name or contact number exceeds the allowed length.');
    error.status = 400;
    throw error;
  }
  return { name, email, phone, registration_status: 'registered', confirmation_email: 'pending' };
}

function toMember(member, { role, isLeader }) {
  const registrationStatus = member.registration_status || 'registered';
  const emailStatus = member.confirmation_email || 'pending';
  return {
    role,
    is_leader: isLeader,
    name: member.name || '',
    email: member.email || '',
    phone: member.phone || null, // contact information, if available
    registration_status: registrationStatus,
    registration_status_label: STATUS_LABELS[registrationStatus] || registrationStatus,
    confirmation_email: emailStatus,
    confirmation_email_label: EMAIL_LABELS[emailStatus] || emailStatus,
  };
}

class TeamDashboardController {
  /**
   * GET /api/v1/team/dashboard
   * Returns ONLY the authenticated team leader's own team.
   * The team is looked up from the leader account stored in the database
   * (req.teamLeader, set by requireTeamLeaderAuth) - never from request input -
   * so a leader cannot request another team's data.
   */
  static async getDashboard(req, res, next) {
    try {
      res.set('Cache-Control', 'no-store');

      const leader = req.teamLeader;
      if (!leader || !leader.team_id) {
        return res.status(404).json({
          success: false,
          code: 'TEAM_NOT_FOUND',
          message: 'No team is linked to this team leader account.',
        });
      }

      const team = await TeamModel.getById(leader.team_id);
      if (!team) {
        return res.status(404).json({
          success: false,
          code: 'TEAM_NOT_FOUND',
          message: 'Your team could not be found. Please contact the organisers.',
        });
      }

      // Defence in depth: the team's leader must be this account
      if (normalizeEmail(team.leader && team.leader.email) !== normalizeEmail(leader.email)) {
        return res.status(403).json({
          success: false,
          code: 'FORBIDDEN',
          message: 'You can only view your own team.',
        });
      }

      const teamCode = await TeamModel.ensureTeamCode(team);

      const members = [
        toMember(team.leader || {}, { role: 'Team Leader', isLeader: true }),
        ...TeamModel.MEMBER_KEYS
          .map((key, index) => ({ member: team[key], index }))
          .filter(({ member }) => member && (member.name || member.email))
          .map(({ member, index }) => toMember(member, { role: `Member ${index + 2}`, isLeader: false })),
      ];

      const status = team.status || 'registered';

      return res.status(200).json({
        success: true,
        data: {
          team: {
            team_id: teamCode,
            team_name: team.team_name,
            college_name: team.college_name || '',
            status,
            status_label: STATUS_LABELS[status] || status,
            registered_at: team.created_at || null,
            total_members: members.length,
            registration_editing: await getRegistrationEditState(),
          },
          leader: {
            name: (team.leader && team.leader.name) || leader.name || '',
            email: leader.email,
            phone: (team.leader && team.leader.phone) || null,
            last_login_at: leader.last_login_at || null,
          },
          members,
        },
      });
    } catch (error) {
      return next(error);
    }
  }

  static async updateMember(req, res, next) {
    try {
      res.set('Cache-Control', 'no-store');
      const leader = req.teamLeader;
      const team = await TeamModel.getById(leader.team_id);
      if (!team || normalizeEmail(team.leader?.email) !== normalizeEmail(leader.email)) {
        return res.status(403).json({ success: false, code: 'FORBIDDEN', message: 'You can only edit your own team.' });
      }

      const editState = await getRegistrationEditState();
      if (!editState.enabled) {
        return res.status(423).json({ success: false, code: 'REGISTRATION_LOCKED', message: editState.reason, deadline: editState.deadline });
      }

      const memberKey = req.params.memberKey;
      if (!EDITABLE_MEMBER_KEYS.includes(memberKey)) {
        return res.status(400).json({ success: false, message: 'Invalid team member selection.' });
      }

      // Exactly four registered people: leader + member2 + member3 + member4.
      const currentMembers = [team.leader, ...TeamModel.MEMBER_KEYS.map((key) => team[key])];
      if (currentMembers.some((member) => !member || !member.name || !member.email)) {
        return res.status(409).json({ success: false, code: 'TEAM_NOT_COMPLETE', message: 'This team does not currently have exactly four complete registered members. Contact the organisers.' });
      }

      const mode = req.body.mode === 'replace' ? 'replace' : 'correct';
      if (mode === 'replace' && memberKey === 'leader') {
        return res.status(400).json({ success: false, message: 'The team leader cannot be replaced using this option.' });
      }

      const nextMember = cleanMemberInput(req.body);
      const duplicateInSameTeam = currentMembers.some((member, index) => {
        const key = index === 0 ? 'leader' : TeamModel.MEMBER_KEYS[index - 1];
        return key !== memberKey && normalizeEmail(member.email) === nextMember.email;
      });
      if (duplicateInSameTeam) {
        return res.status(409).json({ success: false, code: 'DUPLICATE_TEAM_EMAIL', message: 'This email address is already used by another member of your team.' });
      }
      if (await TeamModel.isEmailUsedByAnotherTeam(nextMember.email, team._id)) {
        return res.status(409).json({ success: false, code: 'EMAIL_ALREADY_REGISTERED', message: 'This email address is already registered with another team.' });
      }
      const leaderAccountWithEmail = await LeaderAuthModel.findByEmail(nextMember.email);
      if (leaderAccountWithEmail && leaderAccountWithEmail._id.toString() !== leader.id && memberKey !== 'leader') {
        return res.status(409).json({ success: false, code: 'EMAIL_ALREADY_REGISTERED', message: 'This email address is already linked to a team leader account.' });
      }

      if (memberKey === 'leader') {
        // Keep the team record and login identity in sync in one MongoDB transaction.
        const client = getClient();
        const session = client.startSession();
        try {
          await session.withTransaction(async () => {
            const collision = await LeaderAuthModel.findByEmail(nextMember.email, session);
            if (collision && collision._id.toString() !== leader.id) {
              const error = new Error('This email address is already used by another team leader account.');
              error.status = 409;
              throw error;
            }
            await TeamModel.updateMemberSlot(team._id, 'leader', nextMember, session);
            const updatedAccount = await LeaderAuthModel.updateLeaderProfile(leader.id, nextMember, session);
            if (!updatedAccount) throw new Error('Team leader account could not be updated.');
          });
        } finally {
          await session.endSession();
        }
      } else {
        // Replacing a member is one atomic update of the existing fixed slot.
        const memberToSave = mode === 'replace'
          ? nextMember
          : { ...nextMember, registration_status: team[memberKey]?.registration_status || 'registered', confirmation_email: team[memberKey]?.confirmation_email || 'pending' };
        await TeamModel.updateMemberSlot(team._id, memberKey, memberToSave);
        if (mode === 'replace') {
          const emailContent = buildMemberConfirmationEmail({
            memberName: nextMember.name,
            teamName: team.team_name,
            collegeName: team.college_name || '',
            leaderName: team.leader?.name || leader.name || '',
          });
          let emailStatus = 'sent';
          try {
            await sendEmail({ email: nextMember.email, ...emailContent });
          } catch (emailError) {
            emailStatus = 'failed';
            console.error('Replacement member confirmation email failed:', emailError.message);
          }
          await TeamModel.updateMemberSlot(team._id, memberKey, {
            ...nextMember,
            confirmation_email: emailStatus,
          });
        }
      }

      return res.status(200).json({
        success: true,
        message: mode === 'replace' ? 'Team member replaced successfully.' : 'Member information updated successfully.',
      });
    } catch (error) {
      if (error.status) return res.status(error.status).json({ success: false, message: error.message });
      return next(error);
    }
  }
}

module.exports = TeamDashboardController;
