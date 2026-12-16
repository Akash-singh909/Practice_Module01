# Problem Statements API Documentation

Base URL: `/api/problem-statements`

## Overview
API endpoints for managing problem statements. There are two separate collections:
- Problem Statements 1 (`/api/problem-statements/1`)
- Problem Statements 2 (`/api/problem-statements/2`)

Each collection stores a single document with a theme and an array of problem statements.

---

## Public Endpoints

### Get Problem Statements
**GET** `/api/problem-statements/:num`

Returns problem statements for collection 1 or 2.

**Parameters:**
- `num` (path parameter) - Collection number: `1` or `2`

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "65f1234567890abcdef12345",
    "theme": "AI & Machine Learning",
    "ps": [
      {
        "title": "Predictive Healthcare",
        "details": "Build an AI system that predicts patient health risks using medical history and lifestyle data."
      },
      {
        "title": "Smart Traffic Management",
        "details": "Develop an ML-based traffic prediction and routing system for urban areas."
      }
    ],
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T10:00:00.000Z"
  }
}
```

---

## Protected Endpoints
**Authentication Required:** Bearer token in `Authorization` header

### Create or Update Problem Statements
**POST** `/api/problem-statements/:num`

Creates or updates the entire problem statements document.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

**Parameters:**
- `num` (path parameter) - Collection number: `1` or `2`

**Request Body:**
```json
{
  "theme": "Web3 & Blockchain",
  "ps": [
    {
      "title": "Decentralized Voting System",
      "details": "Create a secure blockchain-based voting platform ensuring transparency and anonymity."
    },
    {
      "title": "NFT Marketplace",
      "details": "Build a marketplace for digital artists to mint and sell NFTs."
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Problem statements saved successfully",
  "data": {
    "_id": "65f1234567890abcdef12345",
    "theme": "Web3 & Blockchain",
    "ps": [
      {
        "title": "Decentralized Voting System",
        "details": "Create a secure blockchain-based voting platform ensuring transparency and anonymity."
      },
      {
        "title": "NFT Marketplace",
        "details": "Build a marketplace for digital artists to mint and sell NFTs."
      }
    ],
    "created_at": "2026-01-05T10:00:00.000Z",
    "updated_at": "2026-01-05T11:00:00.000Z"
  }
}
```

---

### Add Single Problem
**POST** `/api/problem-statements/:num/problems`

Adds a new problem to the existing theme.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

**Parameters:**
- `num` (path parameter) - Collection number: `1` or `2`

**Request Body:**
```json
{
  "title": "Smart Contract Auditor",
  "details": "Develop an automated tool to audit smart contracts for vulnerabilities."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Problem added successfully"
}
```

---

### Update Specific Problem
**PUT** `/api/problem-statements/:num/problems/:index`

Updates a problem at a specific index.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

**Parameters:**
- `num` (path parameter) - Collection number: `1` or `2`
- `index` (path parameter) - Problem index (0-based)

**Request Body:**
```json
{
  "title": "Updated Problem Title",
  "details": "Updated problem description"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Problem updated successfully"
}
```

---

### Delete Specific Problem
**DELETE** `/api/problem-statements/:num/problems/:index`

Deletes a problem at a specific index.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Parameters:**
- `num` (path parameter) - Collection number: `1` or `2`
- `index` (path parameter) - Problem index (0-based)

**Response:**
```json
{
  "success": true,
  "message": "Problem deleted successfully"
}
```

---

### Delete All Problem Statements
**DELETE** `/api/problem-statements/:num`

Deletes the entire problem statements document.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Parameters:**
- `num` (path parameter) - Collection number: `1` or `2`

**Response:**
```json
{
  "success": true,
  "message": "Deleted problem statements",
  "deletedCount": 1
}
```

---

## Data Schema

### Main Document
```json
{
  "_id": "ObjectId",
  "theme": "string (required)",
  "ps": [
    {
      "title": "string (required)",
      "details": "string (required)"
    }
  ],
  "created_at": "Date",
  "updated_at": "Date"
}
```

### Problem Object
```json
{
  "title": "string (required)",
  "details": "string (required)"
}
```

---

## Usage Examples

### Example 1: Create Problem Statements Set 1
```bash
POST /api/problem-statements/1
{
  "theme": "Healthcare Innovation",
  "ps": [
    {
      "title": "Mental Health Chatbot",
      "details": "AI-powered chatbot for mental health support"
    }
  ]
}
```

### Example 2: Add Problem to Set 2
```bash
POST /api/problem-statements/2/problems
{
  "title": "Climate Change Monitor",
  "details": "Real-time environmental data tracking system"
}
```

### Example 3: Update Problem at Index 0 in Set 1
```bash
PUT /api/problem-statements/1/problems/0
{
  "title": "Enhanced Mental Health Chatbot",
  "details": "Advanced AI chatbot with multilingual support"
}
```

### Example 4: Delete Problem at Index 1 in Set 2
```bash
DELETE /api/problem-statements/2/problems/1
```

---

## Error Responses

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Invalid collection number. Use 1 or 2"
}
```

```json
{
  "success": false,
  "message": "Theme is required"
}
```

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
  "message": "Problem not found"
}
```

```json
{
  "success": false,
  "message": "Problem statements not found. Create theme first."
}
```

**500 Server Error:**
```json
{
  "success": false,
  "message": "Error fetching problem statements",
  "error": "Error details here"
}
```
