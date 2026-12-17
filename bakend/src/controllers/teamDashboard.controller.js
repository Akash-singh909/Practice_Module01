const TeamModel = require('../models/team.model');
const { normalizeEmail } = require('../utils/leaderPassword');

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
}

module.exports = TeamDashboardController;
