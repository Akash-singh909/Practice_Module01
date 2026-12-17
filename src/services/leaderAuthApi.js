import { API_BASE_URL as API_ROOT } from "../config/api";

export const LEADER_AUTH_ENDPOINTS = {
  login: `${API_ROOT}/v1/auth/leader/login`,
  session: `${API_ROOT}/v1/auth/leader/session`,
  logout: `${API_ROOT}/v1/auth/leader/logout`,
  dashboard: `${API_ROOT}/v1/team/dashboard`,
};

const parseResponsePayload = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return {};
    }
  }
  return {};
};

const buildAuthError = (response, payload) => {
  const retryAfterHeader = response.headers.get("Retry-After");
  const retryAfterSeconds =
    payload?.retryAfterSeconds ??
    (retryAfterHeader && !Number.isNaN(Number(retryAfterHeader))
      ? Number(retryAfterHeader)
      : undefined);

  const error = new Error(
    payload?.message || `Authentication request failed (HTTP ${response.status})`
  );
  error.status = response.status;
  error.code = payload?.code || null;
  error.attemptsRemaining =
    typeof payload?.attemptsRemaining === "number"
      ? payload.attemptsRemaining
      : undefined;
  error.retryAfterSeconds = retryAfterSeconds;
  return error;
};

/**
 * Authenticates a registered team leader.
 * Relies exclusively on backend-managed HttpOnly, Secure, SameSite cookies.
 */
export async function loginLeader({ email, password }) {
  const response = await fetch(LEADER_AUTH_ENDPOINTS.login, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });

  const payload = await parseResponsePayload(response);

  if (!response.ok || payload?.success === false) {
    throw buildAuthError(response, payload);
  }

  return payload;
}

/**
 * Verifies the active HttpOnly cookie session with the backend.
 */
export async function getLeaderSession() {
  const response = await fetch(LEADER_AUTH_ENDPOINTS.session, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  const payload = await parseResponsePayload(response);

  if (!response.ok || payload?.success === false) {
    throw buildAuthError(response, payload);
  }

  return payload;
}

/**
 * Terminates the backend session and clears the HttpOnly JWT cookie.
 */
export async function logoutLeader() {
  const response = await fetch(LEADER_AUTH_ENDPOINTS.logout, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const payload = await parseResponsePayload(response);

  if (!response.ok || payload?.success === false) {
    throw buildAuthError(response, payload);
  }

  return payload;
}

/**
 * Loads the logged-in team leader's own team dashboard.
 * The backend decides which team from the session cookie; no team id is sent.
 */
export async function getTeamDashboard({ signal } = {}) {
  const response = await fetch(LEADER_AUTH_ENDPOINTS.dashboard, {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
    signal,
  });

  const payload = await parseResponsePayload(response);

  if (!response.ok || payload?.success === false) {
    throw buildAuthError(response, payload);
  }

  return payload;
}
