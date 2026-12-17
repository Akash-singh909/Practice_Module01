# Team Leader Authentication API Documentation

## Base URL
```
http://localhost:3000/api/v1/auth/leader
```

## Implementation Files
- **Model:** [leaderAuth.model.js](file:///d:/College/SY%20BSC%20IT/HxG%20Technical%20Team/Dummy%20Project/Practice_Module01/bakend/src/models/leaderAuth.model.js)
- **Controller:** [leaderAuth.controller.js](file:///d:/College/SY%20BSC%20IT/HxG%20Technical%20Team/Dummy%20Project/Practice_Module01/bakend/src/controllers/leaderAuth.controller.js)
- **Middleware & Rate Limiter:** [leaderAuth.middleware.js](file:///d:/College/SY%20BSC%20IT/HxG%20Technical%20Team/Dummy%20Project/Practice_Module01/bakend/src/middleware/leaderAuth.middleware.js)
- **Routes:** [leaderAuth.routes.js](file:///d:/College/SY%20BSC%20IT/HxG%20Technical%20Team/Dummy%20Project/Practice_Module01/bakend/src/routes/leaderAuth.routes.js)
- **Password & Email Helpers:** [leaderPassword.js](file:///d:/College/SY%20BSC%20IT/HxG%20Technical%20Team/Dummy%20Project/Practice_Module01/bakend/src/utils/leaderPassword.js)
- **Onboarding Integration:** [team.controller.js](file:///d:/College/SY%20BSC%20IT/HxG%20Technical%20Team/Dummy%20Project/Practice_Module01/bakend/src/controllers/team.controller.js)

## Security & Cookie Configuration
- **Token Transport:** Signed JWT (`15m` TTL) stored exclusively in an HTTP-only cookie (`codebug_leader_token`).
- **Cookie Flags:** `HttpOnly: true`, `Secure` (enabled in production or when `COOKIE_SECURE=true`), `SameSite: 'strict'` (configurable via `COOKIE_SAME_SITE`).
- **CORS:** `bakend/index.js` echoes origins listed in `ALLOWED_ORIGINS` with `Access-Control-Allow-Credentials: true`.
- **Password Storage:** System-generated passwords sent privately to `leader.email` on team registration are stored solely as `bcryptjs` hashes (`password_hash`, cost 12) in the `team_leaders` MongoDB collection.
- **Role Enforcement:** Only records with `role: "team_leader"` and `is_active !== false` may authenticate. Non-leader team members (`member2`–`member4`) and admins receive `403 UNAUTHORIZED_ROLE`.
- **Rate Limiting & Brute-Force Protection:** IP-based `express-rate-limit` + MongoDB per-account tracking (`5` consecutive failed attempts lock the account for `15` minutes with `HTTP 429` + `Retry-After`).
- **Logout & Revocation:** `POST /logout` records the token's `jti` in `revoked_tokens` (with a MongoDB TTL index on `expires_at`) and clears the HTTP-only cookie.

---

## Endpoints

### 1. Team Leader Login
`POST /api/v1/auth/leader/login`

**Request Body:**
```json
{
  "email": "arjun.mehta@codebug.dev",
  "password": "<system-generated-password>"
}
```

**Success Response (`200 OK` + `Set-Cookie`):**
```json
{
  "success": true,
  "message": "Authentication successful",
  "data": {
    "leader": {
      "id": "677850b2c1a2f3d4e5f67890",
      "email": "arjun.mehta@codebug.dev",
      "name": "Arjun Mehta",
      "team_id": "677850b2c1a2f3d4e5f67891",
      "team_name": "Team Kernel",
      "role": "team_leader",
      "last_login_at": "2026-12-16T18:30:00.000Z"
    },
    "expiresInSeconds": 900
  }
}
```

**Error Responses:**
- `400` (`VALIDATION_ERROR`): Missing or invalid email/password.
- `401` (`INVALID_CREDENTIALS`): Email or password incorrect (`attemptsRemaining` included).
- `403` (`UNAUTHORIZED_ROLE` | `ACCOUNT_INACTIVE`): Non-leader account or inactive leader.
- `429` (`RATE_LIMITED`): Brute-force lockout active (`retryAfterSeconds` + `Retry-After` header).

### 2. Verify Active Session
`GET /api/v1/auth/leader/session`

Requires valid `codebug_leader_token` cookie. Returns `200 OK` with `leader` and remaining `expiresInSeconds`, or `401` (`NO_TOKEN`, `TOKEN_EXPIRED`, `INVALID_TOKEN`, `SESSION_REVOKED`) / `403` (`UNAUTHORIZED_ROLE`).

### 3. Secure Logout
`POST /api/v1/auth/leader/logout`

Revokes active JWT `jti` in `revoked_tokens` and clears the `codebug_leader_token` cookie.
