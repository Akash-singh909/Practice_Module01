# Guidelines API Documentation

Base URL: `/api/guidelines`

## Overview
API endpoints for managing hackathon guidelines. Guidelines contain a title and an array of detail strings.

---

## Public Endpoints

### Get All Guidelines
**GET** `/api/guidelines`

Returns all guidelines.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "65f1234567890abcdef12345",
      "title": "Code of Conduct",
      "details": [
        "Be respectful to all participants",
        "No harassment or discrimination",
        "Follow fair play rules"
      ],
      "created_at": "2026-01-05T10:00:00.000Z",
      "updated_at": "2026-01-05T10:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

### Get Guideline by ID
**GET** `/api/guidelines/:id`

Returns a specific guideline.

**Parameters:**
- `id` (path parameter) - MongoDB ObjectId

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "65f1234567890abcdef12345",
    "title": "Code of Conduct",
    "details": ["Detail 1", "Detail 2"],
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z"
  }
}
```

---

## Protected Endpoints
**Authentication Required:** Bearer token in `Authorization` header

### Create Guideline
**POST** `/api/guidelines`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Judging Criteria",
  "details": [
    "Innovation and creativity",
    "Technical implementation",
    "Presentation and demo"
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Guideline created successfully",
  "data": {
    "_id": "65f1234567890abcdef12345",
    "title": "Judging Criteria",
    "details": ["Innovation and creativity", "Technical implementation", "Presentation and demo"],
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z"
  }
}
```

---

### Update Guideline
**PUT** `/api/guidelines/:id`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Updated Judging Criteria",
  "details": ["New detail 1", "New detail 2"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Guideline updated successfully",
  "data": {
    "_id": "65f1234567890abcdef12345",
    "title": "Updated Judging Criteria",
    "details": ["New detail 1", "New detail 2"],
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T11:00:00.000Z"
  }
}
```

---

### Delete Guideline
**DELETE** `/api/guidelines/:id`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response:**
```json
{
  "success": true,
  "message": "Guideline deleted successfully"
}
```

---

### Delete All Guidelines
**DELETE** `/api/guidelines`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response:**
```json
{
  "success": true,
  "message": "Deleted 5 guidelines",
  "deletedCount": 5
}
```

---

## Data Schema

```json
{
  "_id": "ObjectId",
  "title": "string (required)",
  "details": ["array of strings"],
  "created_at": "Date",
  "updated_at": "Date"
}
```

---

## Error Responses

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Title is required"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Access denied. No token provided."
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Guideline not found"
}
```

**500 Server Error:**
```json
{
  "success": false,
  "message": "Error fetching guidelines",
  "error": "Error details here"
}
```
