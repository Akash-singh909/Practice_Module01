# CodeBug Hackathon - Complete API Documentation

## Base URL
```
Production: https://codebug-backend-lh1vepmal.vercel.app/api
Local: http://localhost:3000/api
```

---

## Table of Contents
1. [Authentication](#authentication)
2. [Guidelines API](#guidelines-api)
3. [About Us API](#about-us-api)
4. [Events API](#events-api)
5. [Problem Statements API](#problem-statements-api)
6. [Admin API](#admin-api)
7. [Team API](#team-api)
8. [Website Data API](#website-data-api)

---

## Authentication

Most POST, PUT, and DELETE endpoints require authentication using JWT tokens.

### Headers
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

### Getting a Token
See [ADMIN_API_DOCS.md](ADMIN_API_DOCS.md) for admin signup/login endpoints to obtain JWT tokens.

---

## Guidelines API

**Base Path:** `/api/guidelines`

### Endpoints Summary
| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | `/` | No | Get all guidelines |
| GET | `/:id` | No | Get guideline by ID |
| POST | `/` | Yes | Create new guideline |
| PUT | `/:id` | Yes | Update guideline |
| DELETE | `/:id` | Yes | Delete guideline |
| DELETE | `/` | Yes | Delete all guidelines |

### Data Structure
```json
{
  "title": "string (required)",
  "details": ["array of strings"]
}
```

**Full Documentation:** [GUIDELINES_API_DOCS.md](GUIDELINES_API_DOCS.md)

---

## About Us API

**Base Path:** `/api/about-us`

### Endpoints Summary
| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | `/` | No | Get all about items |
| GET | `/:id` | No | Get about item by ID |
| POST | `/` | Yes | Create new about item |
| PUT | `/:id` | Yes | Update about item |
| DELETE | `/:id` | Yes | Delete about item |
| DELETE | `/` | Yes | Delete all about items |

### Data Structure
```json
{
  "title": "string (required)",
  "details": "string (required)",
  "url": "string (optional)"
}
```

**Full Documentation:** [ABOUTUS_API_DOCS.md](ABOUTUS_API_DOCS.md)

---

## Events API

**Base Path:** `/api/events`

### Endpoints Summary
| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | `/` | No | Get all events |
| GET | `/:id` | No | Get event by ID |
| POST | `/` | Yes | Create new event |
| PUT | `/:id` | Yes | Update event |
| DELETE | `/:id` | Yes | Delete event |
| DELETE | `/` | Yes | Delete all events |

### Data Structure
```json
{
  "title": "string (required)",
  "details": ["array of strings (optional)"],
  "url": "string (optional)"
}
```

**Full Documentation:** [EVENTS_API_DOCS.md](EVENTS_API_DOCS.md)

---

## Problem Statements API

**Base Path:** `/api/problem-statements`

Two separate collections available:
- Collection 1: `/api/problem-statements/1`
- Collection 2: `/api/problem-statements/2`

### Endpoints Summary
| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | `/:num` | No | Get problem statements (num = 1 or 2) |
| POST | `/:num` | Yes | Create/update problem statements |
| POST | `/:num/problems` | Yes | Add single problem |
| PUT | `/:num/problems/:index` | Yes | Update problem by index |
| DELETE | `/:num/problems/:index` | Yes | Delete problem by index |
| DELETE | `/:num` | Yes | Delete all problem statements |

### Data Structure
```json
{
  "theme": "string (required)",
  "ps": [
    {
      "title": "string (required)",
      "details": "string (required)"
    }
  ]
}
```

**Full Documentation:** [PROBLEMSTATEMENTS_API_DOCS.md](PROBLEMSTATEMENTS_API_DOCS.md)

---

## Admin API

**Base Path:** `/api/admin`

### Endpoints
- `POST /signup` - Create admin account
- `POST /login` - Login and get JWT token
- `GET /profile` - Get admin profile (auth required)
- `GET /all` - Get all admins (auth required)

**Full Documentation:** [ADMIN_API_DOCS.md](ADMIN_API_DOCS.md)

---

## Team API

**Base Path:** `/api/team`

Manage hackathon team registrations.

**Full Documentation:** [TEAM_API_DOCS.md](TEAM_API_DOCS.md)

---

## Website Data API

**Base Path:** `/api/website-data`

Manage website content and sections.

**Full Documentation:** [API_DOCS.md](API_DOCS.md)

---

## Quick Start Examples

### 1. Create Guidelines (Protected)
```bash
# First, login as admin to get token
curl -X POST https://codebug-backend-lh1vepmal.vercel.app/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'

# Use the token to create guidelines
curl -X POST https://codebug-backend-lh1vepmal.vercel.app/api/guidelines \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Code of Conduct",
    "details": ["Be respectful", "Follow rules", "Have fun"]
  }'
```

### 2. Get All Events (Public)
```bash
curl https://codebug-backend-lh1vepmal.vercel.app/api/events
```

### 3. Create About Us Item (Protected)
```bash
curl -X POST https://codebug-backend-lh1vepmal.vercel.app/api/about-us \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "ABOUT HACKATHON",
    "details": "CodeBug is an innovative 24-hour hackathon...",
    "url": "https://codebug.com"
  }'
```

### 4. Create Problem Statements (Protected)
```bash
curl -X POST https://codebug-backend-lh1vepmal.vercel.app/api/problem-statements/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "theme": "AI & Machine Learning",
    "ps": [
      {
        "title": "Healthcare Prediction",
        "details": "Build an AI system for patient health prediction"
      },
      {
        "title": "Traffic Management",
        "details": "ML-based smart traffic routing system"
      }
    ]
  }'
```

---

## Response Format

All endpoints return JSON responses in this format:

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

---

## HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 404 | Not Found - Resource not found |
| 500 | Server Error - Internal server error |

---

## Database Collections

- `admins` - Admin users
- `teams` - Hackathon teams
- `sections` - Website sections
- `websiteData` - General website data
- `guidelines` - Hackathon guidelines
- `aboutUs` - About us sections
- `events` - Hackathon events
- `problemStatements1` - Problem statements set 1
- `problemStatements2` - Problem statements set 2

---

## Environment Variables

Required environment variables for the backend:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/codebug
JWT_SECRET=your-secret-key-here
PORT=3000
```

---

## Support

For issues or questions, contact the development team.

**API Version:** 1.0.0  
**Last Updated:** January 5, 2026
