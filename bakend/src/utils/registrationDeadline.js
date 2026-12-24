const WebsiteDataModel = require('../models/websiteData.model');

/** One source of truth: the date/time configured in Admin > Website Content > General Info. */
async function getRegistrationStatus() {
  const websiteInfo = await WebsiteDataModel.get();
  const rawDeadline = websiteInfo?.registration_deadline || websiteInfo?.date_time;
  const timestamp = rawDeadline ? new Date(rawDeadline).getTime() : NaN;

  if (!Number.isFinite(timestamp)) {
    return {
      open: false,
      configured: false,
      deadline: null,
      message: 'Team registration is not open yet. The organisers have not configured the registration deadline.',
    };
  }

  const deadline = new Date(timestamp).toISOString();
  if (Date.now() >= timestamp) {
    return {
      open: false,
      configured: true,
      deadline,
      message: 'Team registration is now closed because the registration deadline has passed.',
    };
  }

  return { open: true, configured: true, deadline, message: '' };
}

module.exports = { getRegistrationStatus };
