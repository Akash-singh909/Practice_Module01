# Events API Documentation

Base URL: `/api/events`

## Overview
API endpoints for managing hackathon events. Each event contains a title, array of detail strings, and an optional URL.

---

## Public Endpoints

### Get All Events
**GET** `/api/events`

Returns all events.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "65f1234567890abcdef12345",
      "title": "Registration",
      "details": [
        "Online registration opens on Jan 10",
        "Team size: 2-4 members",
        "Registration closes on Jan 20"
      ],
      "url": "https://register.codebug.com",
      "created_at": "2026-01-05T10:00:00.000Z",
      "updated_at": "2026-01-05T10:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

### Get Event by ID
**GET** `/api/events/:id`

Returns a specific event.

**Parameters:**
- `id` (path parameter) - MongoDB ObjectId

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "65f1234567890abcdef12345",
    "title": "Registration",
    "details": ["Detail 1", "Detail 2"],
    "url": "https://example.com",
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z"
  }
}
```

---

## Protected Endpoints
**Authentication Required:** Bearer token in `Authorization` header

### Create Event
**POST** `/api/events`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Opening Ceremony",
  "details": [
    "Date: Jan 25, 2026",
    "Time: 9:00 AM",
    "Venue: Main Auditorium"
  ],
  "url": "https://ceremony.codebug.com"
}
```

**Note:** `url` and `details` fields are optional.

**Response:**
```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "_id": "65f1234567890abcdef12345",
    "title": "Opening Ceremony",
    "details": ["Date: Jan 25, 2026", "Time: 9:00 AM", "Venue: Main Auditorium"],
    "url": "https://ceremony.codebug.com",
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z"
  }
}
```

---

### Update Event
**PUT** `/api/events/:id`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Updated Opening Ceremony",
  "details": ["New detail 1", "New detail 2"],
  "url": "https://newurl.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "_id": "65f1234567890abcdef12345",
    "title": "Updated Opening Ceremony",
    "details": ["New detail 1", "New detail 2"],
    "url": "https://newurl.com",
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T11:00:00.000Z"
  }
}
```

---

### Delete Event
**DELETE** `/api/events/:id`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response:**
```json
{
  "success": true,
  "message": "Event deleted successfully"
}
```

---

### Delete All Events
**DELETE** `/api/events`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response:**
```json
{
  "success": true,
  "message": "Deleted 5 events",
  "deletedCount": 5
}
```

---

## Data Schema

```json
{
  "_id": "ObjectId",
  "title": "string (required)",
  "details": ["array of strings (optional)"],
  "url": "string (optional)",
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
  "message": "Event not found"
}
```

**500 Server Error:**
```json
{
  "success": false,
  "message": "Error fetching events",
  "error": "Error details here"
}
```
