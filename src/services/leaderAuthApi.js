import { API_BASE_URL as API_ROOT } from '../config/api';

export const LEADER_AUTH_ENDPOINTS = {
  login: `${API_ROOT}/v1/auth/leader/login`,
  session: `${API_ROOT}/v1/auth/leader/session`,
  logout: `${API_ROOT}/v1/auth/leader/logout`,
  dashboard: `${API_ROOT}/v1/team/dashboard`,
  updateMember: (memberKey) => `${API_ROOT}/v1/team/members/${encodeURIComponent(memberKey)}`,
  requestPasswordReset: `${API_ROOT}/v1/auth/leader/forgot-password/request`,
  resetPassword: `${API_ROOT}/v1/auth/leader/forgot-password/reset`,
  changePassword: `${API_ROOT}/v1/auth/leader/change-password`,
};

async function parseResponse(response) {
  try { return response.headers.get('content-type')?.includes('application/json') ? await response.json() : {}; }
  catch { return {}; }
}

function makeError(response, payload) {
  const error = new Error(payload?.message || `Request failed (HTTP ${response.status})`);
  error.status = response.status;
  error.code = payload?.code || null;
  error.attemptsRemaining = payload?.attemptsRemaining;
  error.retryAfterSeconds = payload?.retryAfterSeconds || Number(response.headers.get('Retry-After')) || undefined;
  return error;
}

async function request(url, { method = 'GET', body, signal } = {}) {
  const response = await fetch(url, {
    method,
    credentials: 'include',
    headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal,
  });
  const payload = await parseResponse(response);
  if (!response.ok || payload?.success === false) throw makeError(response, payload);
  return payload;
}

export const loginLeader = ({ email, password }) => request(LEADER_AUTH_ENDPOINTS.login, { method: 'POST', body: { email: email.trim().toLowerCase(), password } });
export const getLeaderSession = () => request(LEADER_AUTH_ENDPOINTS.session);
export const logoutLeader = () => request(LEADER_AUTH_ENDPOINTS.logout, { method: 'POST', body: {} });
export const getTeamDashboard = ({ signal } = {}) => request(LEADER_AUTH_ENDPOINTS.dashboard, { signal });
export const requestLeaderPasswordReset = (email) => request(LEADER_AUTH_ENDPOINTS.requestPasswordReset, { method: 'POST', body: { email: email.trim().toLowerCase() } });
export const resetLeaderPassword = ({ email, otp, newPassword }) => request(LEADER_AUTH_ENDPOINTS.resetPassword, { method: 'POST', body: { email: email.trim().toLowerCase(), otp, newPassword } });
export const changeLeaderPassword = ({ currentPassword, newPassword }) => request(LEADER_AUTH_ENDPOINTS.changePassword, { method: 'POST', body: { currentPassword, newPassword } });

export const updateTeamMember = ({ memberKey, mode, name, email, phone }) =>
  request(LEADER_AUTH_ENDPOINTS.updateMember(memberKey), {
    method: 'PATCH',
    body: { mode, name, email, phone },
  });
