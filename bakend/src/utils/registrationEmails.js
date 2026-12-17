function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrap(innerHtml) {
  return `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
    ${innerHtml}
    <p style="margin-top: 30px; font-size: 14px; color: #777;">Best Regards,<br>CodeBug Hackathon Team</p>
  </div>`;
}

function teamDetailsHtml({ teamName, collegeName, leaderName }) {
  return `
    <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #555;">Team Details</h3>
      <p><strong>Team Name:</strong> ${escapeHtml(teamName)}</p>
      <p><strong>College:</strong> ${escapeHtml(collegeName)}</p>
      <p><strong>Team Leader:</strong> ${escapeHtml(leaderName)}</p>
    </div>`;
}

function teamDetailsText({ teamName, collegeName, leaderName }) {
  return `Team Name: ${teamName}\nCollege: ${collegeName}\nTeam Leader: ${leaderName}`;
}

/** Registration confirmation for a (non-leader) team member. */
function buildMemberConfirmationEmail({ memberName, teamName, collegeName, leaderName }) {
  const details = { teamName, collegeName, leaderName };
  const greetingName = memberName || 'Participant';
  return {
    subject: 'Registration Successful - CodeBug Hackathon',
    message: [
      `Dear ${greetingName},`,
      '',
      `Congratulations! You have been registered as a member of team "${teamName}" for the CodeBug Hackathon.`,
      '',
      teamDetailsText(details),
      '',
      'Your team leader has received the login details for the Team Dashboard.',
      'Stay tuned for further updates.',
      '',
      'Best Regards,',
      'CodeBug Hackathon Team',
    ].join('\n'),
    html: wrap(`
      <h2 style="color: #333;">Registration Successful!</h2>
      <p>Dear <strong>${escapeHtml(greetingName)}</strong>,</p>
      <p>Congratulations! You have been registered as a member of team <strong>${escapeHtml(teamName)}</strong> for the <strong>CodeBug Hackathon</strong>.</p>
      ${teamDetailsHtml(details)}
      <p>Your team leader has received the login details for the Team Dashboard. Stay tuned for further updates.</p>`),
  };
}

/** Registration confirmation + one-time system password for the team leader. */
function buildLeaderCredentialsEmail({ leaderName, leaderEmail, teamName, collegeName, password, loginUrl }) {
  const details = { teamName, collegeName, leaderName };
  return {
    subject: 'Registration Successful & Team Leader Login - CodeBug Hackathon',
    message: [
      `Dear ${leaderName},`,
      '',
      `Congratulations! Your team "${teamName}" has been successfully registered for the CodeBug Hackathon.`,
      '',
      teamDetailsText(details),
      '',
      'Team Leader Login Credentials (keep these private):',
      `Registered Email: ${leaderEmail}`,
      `System-Generated Password: ${password}`,
      `Login Portal: ${loginUrl}`,
      '',
      'Do not share this password. CodeBug staff will never ask you for it.',
      '',
      'Best Regards,',
      'CodeBug Hackathon Team',
    ].join('\n'),
    html: wrap(`
      <h2 style="color: #333;">Registration Successful!</h2>
      <p>Dear <strong>${escapeHtml(leaderName)}</strong>,</p>
      <p>Your team <strong>${escapeHtml(teamName)}</strong> has been successfully registered for the <strong>CodeBug Hackathon</strong>.</p>
      ${teamDetailsHtml(details)}
      <div style="background-color: #f4f6ff; padding: 15px; border-left: 4px solid #5c6eea; border-radius: 4px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #333;">Team Leader Dashboard Login</h3>
        <p><strong>Registered Email:</strong> ${escapeHtml(leaderEmail)}</p>
        <p><strong>System-Generated Password:</strong> <code style="font-size: 15px;">${escapeHtml(password)}</code></p>
        <p><strong>Login URL:</strong> <a href="${escapeHtml(loginUrl)}">${escapeHtml(loginUrl)}</a></p>
      </div>
      <p style="font-size: 13px; color: #555;">Keep this password private. CodeBug staff will never ask you for it.</p>`),
  };
}

module.exports = {
  escapeHtml,
  buildMemberConfirmationEmail,
  buildLeaderCredentialsEmail,
};
