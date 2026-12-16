# About Us API Documentation

Base URL: `/api/about-us`

## Overview
API endpoints for managing "About Us" sections. Each item contains a title, details, and an optional URL.

---

## Public Endpoints

### Get All About Items
**GET** `/api/about-us`

Returns all about items.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "65f1234567890abcdef12345",
      "title": "ABOUT HACKATHON",
      "details": "CodeBug is a 24-hour hackathon where students from various colleges come together to build innovative solutions.",
      "url": "https://example.com/hackathon",
      "created_at": "2026-01-05T10:00:00.000Z",
      "updated_at": "2026-01-05T10:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

### Get About Item by ID
**GET** `/api/about-us/:id`

Returns a specific about item.

**Parameters:**
- `id` (path parameter) - MongoDB ObjectId

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "65f1234567890abcdef12345",
    "title": "ABOUT HACKATHON",
    "details": "Description here",
    "url": "https://example.com",
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z"
  }
}
```

---

## Protected Endpoints
**Authentication Required:** Bearer token in `Authorization` header

### Create About Item
**POST** `/api/about-us`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "ABOUT HACKATHON",
  "details": "CodeBug is a premier hackathon event...",
  "url": "https://codebug.com"
}
```

**Note:** `url` field is optional.

**Response:**
```json
{
  "success": true,
  "message": "About item created successfully",
  "data": {
    "_id": "65f1234567890abcdef12345",
    "title": "ABOUT HACKATHON",
    "details": "CodeBug is a premier hackathon event...",
    "url": "https://codebug.com",
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z"
  }
}
```

---

### Update About Item
**PUT** `/api/about-us/:id`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "UPDATED ABOUT HACKATHON",
  "details": "Updated description",
  "url": "https://newurl.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "About item updated successfully",
  "data": {
    "_id": "65f1234567890abcdef12345",
    "title": "UPDATED ABOUT HACKATHON",
    "details": "Updated description",
    "url": "https://newurl.com",
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T11:00:00.000Z"
  }
}
```

---

### Delete About Item
**DELETE** `/api/about-us/:id`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response:**
```json
{
  "success": true,
  "message": "About item deleted successfully"
}
```

---

### Delete All About Items
**DELETE** `/api/about-us`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response:**
```json
{
  "success": true,
  "message": "Deleted 3 about items",
  "deletedCount": 3
}
```

---

## Data Schema

```json
{
  "_id": "ObjectId",
  "title": "string (required)",
  "details": "string (required)",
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
  "message": "Title and details are required"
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
  "message": "About item not found"
}
```

**500 Server Error:**
```json
{
  "success": false,
  "message": "Error fetching about items",
  "error": "Error details here"
}
```
