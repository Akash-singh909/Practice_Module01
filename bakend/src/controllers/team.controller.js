const TeamModel = require('../models/team.model');
const LeaderAuthModel = require('../models/leaderAuth.model');
const sendEmail = require('../utils/sendEmail');
const {
  generateSystemPassword,
  isValidEmail,
  normalizeEmail,
} = require('../utils/leaderPassword');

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

  // Create new team
  static async create(req, res) {
    try {
      const {
        team_name,
        leader,
        member2,
        member3,
        member4,
        college_name
      } = req.body;

      if (!team_name || !leader || !leader.name || !leader.email || !college_name) {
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

      const normalizedLeaderEmail = normalizeEmail(leader.email);
      const existingLeader = await LeaderAuthModel.findByEmail(normalizedLeaderEmail);
      if (existingLeader) {
        return res.status(409).json({
          success: false,
          message: 'A team leader with this email is already registered'
        });
      }

      const systemGeneratedPassword = generateSystemPassword(12);

      const team = await TeamModel.create({
        team_name,
        leader: {
          ...leader,
          email: normalizedLeaderEmail,
        },
        member2,
        member3,
        member4,
        college_name
      });

      try {
        await LeaderAuthModel.createLeaderAccount({
          teamId: team._id,
          teamName: team_name,
          name: leader.name,
          email: normalizedLeaderEmail,
          phone: leader.phone,
          plainPassword: systemGeneratedPassword,
        });
      } catch (leaderError) {
        await TeamModel.delete(team._id.toString());
        throw leaderError;
      }

      // Send confirmation email to team members & private credentials email to team leader
      try {
        const memberEmails = [];
        if (member2 && member2.email) memberEmails.push(member2.email);
        if (member3 && member3.email) memberEmails.push(member3.email);
        if (member4 && member4.email) memberEmails.push(member4.email);

        if (memberEmails.length > 0) {
          const message = `
            Dear ${team_name} Members,
            
            Congratulations! Your team has been successfully registered for the CodeBug Hackathon.
            
            Team Details:
            Team Name: ${team_name}
            College: ${college_name}
            Leader: ${leader.name}
            
            We are excited to have you with us. Stay tuned for further updates.
            
            Best Regards,
            CodeBug Hackathon Team
          `;

          const htmlMessage = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
              <h2 style="color: #333;">Registration Successful!</h2>
              <p>Dear <strong>${team_name}</strong> Members,</p>
              <p>Congratulations! Your team has been successfully registered for the <strong>CodeBug Hackathon</strong>.</p>
              
              <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <h3 style="margin-top: 0; color: #555;">Team Details:</h3>
                <p><strong>Team Name:</strong> ${team_name}</p>
                <p><strong>College:</strong> ${college_name}</p>
                <p><strong>Leader:</strong> ${leader.name}</p>
              </div>
              
              <p>We are excited to have you with us. Stay tuned for further updates.</p>
              
              <p style="margin-top: 30px; font-size: 14px; color: #777;">Best Regards,<br>CodeBug Hackathon Team</p>
            </div>
          `;

          await sendEmail({
            email: memberEmails.join(','),
            subject: 'Registration Successful - CodeBug Hackathon',
            message: message,
            html: htmlMessage
          });
        }

        const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:4444'}/leader-login`;
        const leaderMessage = `
          Dear ${leader.name},

          Congratulations! Your team "${team_name}" (${college_name}) is registered for the CodeBug Hackathon.

          Team Leader Login Credentials (Keep Private):
          Registered Email: ${normalizedLeaderEmail}
          System-Generated Password: ${systemGeneratedPassword}
          Login Portal: ${loginUrl}

          Best Regards,
          CodeBug Hackathon Team
        `;

        const leaderHtml = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
            <h2 style="color: #333;">Team Registration &amp; Leader Credentials</h2>
            <p>Dear <strong>${leader.name}</strong>,</p>
            <p>Your team <strong>${team_name}</strong> (${college_name}) has been registered for the <strong>CodeBug Hackathon</strong>.</p>
            <div style="background-color: #f4f6ff; padding: 15px; border-left: 4px solid #5c6eea; border-radius: 4px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #333;">Team Leader Portal Credentials</h3>
              <p><strong>Registered Email:</strong> ${normalizedLeaderEmail}</p>
              <p><strong>System-Generated Password:</strong> <code>${systemGeneratedPassword}</code></p>
              <p><strong>Login URL:</strong> <a href="${loginUrl}">${loginUrl}</a></p>
            </div>
            <p style="font-size: 13px; color: #555;">Keep this password private. Only registered team leaders can access the Team Leader Portal.</p>
            <p style="margin-top: 30px; font-size: 14px; color: #777;">Best Regards,<br>CodeBug Hackathon Team</p>
          </div>
        `;

        await sendEmail({
          email: normalizedLeaderEmail,
          subject: 'Team Leader Login Credentials - CodeBug Hackathon',
          message: leaderMessage,
          html: leaderHtml
        });
      } catch (emailError) {
        console.error('Email sending failed:', emailError);
        // We don't fail the request if email fails, but we log it
      }

      res.status(201).json({
        success: true,
        message: 'Team created successfully',
        data: team
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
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

  // Delete team by ID
  static async delete(req, res) {
    try {
      const { id } = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Team ID is required'
        });
      }

      const deleted = await TeamModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Team not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Team deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Delete all teams
  static async deleteAll(req, res) {
    try {
      const count = await TeamModel.deleteAll();

      res.status(200).json({
        success: true,
        message: `Deleted ${count} teams`
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = TeamController;
