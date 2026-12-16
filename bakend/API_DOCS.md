# Codebug Hackathon API Documentation

## Base URL
```
/api
```

## Database Structure
Each section has its **own separate MongoDB collection/table**:
- `website_info` - Main website information
- `schedule` - Schedule items
- `agenda` - Agenda items
- `sponsors` - Sponsor information
- `technical_coordinators` - Technical coordinator details
- `conveners` - Convener information
- `developers` - Developer information
- `faqs` - FAQ items

---

## Website Info APIs

### 1. Get All Website Data (including all sections)
```http
POST /api/website-data/get
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "677850b2c1a2f3d4e5f67890",
    "title": "Codebug Hackathon",
    "short_details": "Inter-College 16 hour Hackathon showcasing innovative solutions and tech talents from across the country",
    "date_time": "2026-02-05T10:00:00Z",
    "created_at": "2026-01-04T...",
    "updated_at": "2026-01-04T...",
    "schedule": [
      {
        "_id": "677850b2c1a2f3d4e5f67891",
        "day": "Feb 5th",
        "title": "Registration opens",
        "details": "Registration is open for tech enthusiasts...",
        "created_at": "2026-01-04T...",
        "updated_at": "2026-01-04T..."
      }
    ],
    "agenda": [
      {
        "_id": "677850b2c1a2f3d4e5f67892",
        "title": "What is CodeBug?",
        "details": "A hackathon is an event...",
        "created_at": "2026-01-04T...",
        "updated_at": "2026-01-04T..."
      }
    ],
    "sponsors": [ /* array of sponsor objects with _id */ ],
    "technical_coordinators": [ /* array with _id */ ],
    "conveners": [ /* array with _id */ ],
    "developers": [ /* array with _id */ ],
    "faqs": [ /* array with _id */ ]
  }
}
```

**Note:** This returns all data in the same format as you created it - complete with all sections and their unique IDs.

### 2. Create Website Info (with all sections)
```http
POST /api/website-data/create
Content-Type: application/json

{
  "title": "Codebug Hackathon",
  "short_details": "Inter-College 16 hour Hackathon showcasing innovative solutions and tech talents from across the country",
  "date_time": "2026-02-05T10:00:00Z",
  "schedule": [
    {
      "day": "Feb 5th",
      "title": "Registration opens",
      "details": "Registration is open for tech enthusiasts..."
    }
  ],
  "agenda": [
    {
      "title": "What is CodeBug?",
      "details": "A hackathon is an event where individuals..."
    }
  ],
  "sponsors": [
    {
      "name": "Tech Corp",
      "photo_url": "https://example.com/logo.png",
      "details": "Leading technology company"
    }
  ],
  "technical_coordinators": [
    {
      "photo_url": "https://example.com/photo.jpg",
      "name": "Sahil Hode",
      "phone": "8652601566",
      "email": "sahilhode67@gmail.com"
    }
  ],
  "conveners": [
    {
      "photo_url": "https://example.com/photo.jpg",
      "role": "Assist. Prof. Pradnya Nehete",
      "name": "BscIT Coordinator"
    }
  ],
  "developers": [
    {
      "name": "Jitesh Patil",
      "photo_url": "https://example.com/photo.jpg",
      "role": "Developer"
    }
  ],
  "faqs": [
    {
      "question": "What is the hackathon?",
      "answer": "A hackathon is a social coding event..."
    }
  ]
}
```

**Note:** You can create all website data including all sections in a single request. Each section will be stored in its own collection/table automatically. **All created items will be returned with their unique `_id` which you can use for updates and deletions.**

**Response Example:**
```json
{
  "success": true,
  "message": "Website data created successfully",
  "data": {
    "websiteInfo": {
      "_id": "677850b2c1a2f3d4e5f67890",
      "title": "Codebug Hackathon",
      "short_details": "Inter-College 16 hour Hackathon...",
      "date_time": "2026-02-05T10:00:00Z"
    },
    "schedule": [
      {
        "_id": "677850b2c1a2f3d4e5f67891",
        "day": "Feb 5th",
        "title": "Registration opens",
        "details": "Registration is open...",
        "created_at": "2026-01-04T...",
        "updated_at": "2026-01-04T..."
      }
    ],
    "agenda": [ /* items with _id */ ],
    "sponsors": [ /* items with _id */ ],
    "technical_coordinators": [ /* items with _id */ ],
    "conveners": [ /* items with _id */ ],
    "developers": [ /* items with _id */ ],
    "faqs": [ /* items with _id */ ]
  }
}
```

### 3. Update Website Info (with sections)
```http
POST /api/website-data/update
Content-Type: application/json

{
  "title": "Updated Title",
  "short_details": "Updated details",
  "schedule": [
    {
      "day": "Feb 5th",
      "title": "Updated Registration",
      "details": "Updated timing"
    }
  ],
  "faqs": [
    {
      "question": "Updated question?",
      "answer": "Updated answer"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Website data updated successfully",
  "data": {
    "websiteInfo": {
      "_id": "677850b2c1a2f3d4e5f67890",
      "title": "Updated Title",
      "short_details": "Updated details",
      "date_time": "2026-02-05T10:00:00Z"
    },
    "schedule": [
      {
        "_id": "677850b2c1a2f3d4e5f67893",
        "day": "Feb 5th",
        "title": "Updated Registration",
        "details": "Updated timing",
        "created_at": "2026-01-04T...",
        "updated_at": "2026-01-04T..."
      }
    ],
    "faqs": [
      {
        "_id": "677850b2c1a2f3d4e5f67894",
        "question": "Updated question?",
        "answer": "Updated answer",
        "created_at": "2026-01-04T...",
        "updated_at": "2026-01-04T..."
      }
    ]
  }
}
```

**Note:** 
- Update website info (title, short_details, date_time) and/or entire sections at once
- **IMPORTANT:** If you provide a section array, it will **replace all existing items** in that section
- To add items without replacing, use `/api/website-data/add-new` instead
- To update a single item, use `/api/website-data/section/update` instead
- All updated section items will be returned with their new `_id`

### 4. Delete Website Info
```http
POST /api/website-data/delete
```

**Request:**
```json
No body required
```

**Response:**
```json
{
  "success": true,
  "message": "Website data deleted successfully"
}
```

**Note:** This endpoint deletes **only the main website information** (title, short_details, date_time). It does **not** delete the sections (schedule, agenda, sponsors, etc.). Use the section endpoints to delete individual sections or items.

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/website-data/delete \
  -H "Content-Type: application/json"
```

### 5. Add New Data to Existing Sections
```http
POST /api/website-data/add-new
Content-Type: application/json

{
  "schedule": [
    {
      "day": "Feb 27th",
      "title": "New Event",
      "details": "Additional event details"
    }
  ],
  "faqs": [
    {
      "question": "New question?",
      "answer": "New answer here"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "New data added successfully",
  "data": {
    "schedule": [
      {
        "_id": "677850b2c1a2f3d4e5f67899",
        "day": "Feb 27th",
        "title": "New Event",
        "details": "Additional event details",
        "created_at": "2026-01-04T...",
        "updated_at": "2026-01-04T..."
      }
    ],
    "faqs": [
      {
        "_id": "677850b2c1a2f3d4e5f67900",
        "question": "New question?",
        "answer": "New answer here",
        "created_at": "2026-01-04T...",
        "updated_at": "2026-01-04T..."
      }
    ]
  }
}
```

**Note:** Use this endpoint to add new items to any existing section without affecting other data. You can add to one or multiple sections at once. All new items will be returned with their unique `_id`.

---

## Section APIs (Schedule, Agenda, Sponsors, etc.)

**Available Sections:**
- `schedule`
- `agenda`
- `sponsors`
- `technical_coordinators`
- `conveners`
- `developers`
- `faqs`

**Note:** These endpoints allow you to work with individual sections separately. Use `/api/website-data/get` to get all sections at once in the same format as creation.

### 1. Get All Items in Section
```http
POST /api/website-data/section/get-all
Content-Type: application/json

{
  "section": "schedule"
}
```

### 2. Get Single Item by ID
```http
POST /api/website-data/section/get
Content-Type: application/json

{
  "section": "schedule",
  "id": "677850b2c1a2f3d4e5f67890"
}
```

### 3. Create New Item
```http
POST /api/website-data/section/create
Content-Type: application/json

{
  "section": "schedule",
  "item": {
    "day": "Feb 5th",
    "title": "Registration",
    "details": "Opens at 9 AM"
  }
}
```

**Examples for different sections:**

**Agenda:**
```json
{
  "section": "agenda",
  "item": {
    "title": "Opening Ceremony",
    "details": "Welcome address"
  }
}
```

**Sponsors:**
```json
{
  "section": "sponsors",
  "item": {
    "name": "Tech Corp",
    "photo_url": "https://example.com/logo.png",
    "details": "Leading technology company"
  }
}
```

**Technical Coordinators:**
```json
{
  "section": "technical_coordinators",
  "item": {
    "photo_url": "https://example.com/photo.jpg",
    "name": "Rakesh",
    "phone": "269835",
    "email": "rakesh@gmail.com"
  }
}
```

**Conveners:**
```json
{
  "section": "conveners",
  "item": {
    "photo_url": "https://example.com/photo.jpg",
    "role": "Head Convener",
    "name": "Dr. Smith"
  }
}
```

**Developers:**
```json
{
  "section": "developers",
  "item": {
    "name": "Saf",
    "photo_url": "https://example.com/photo.jpg",
    "role": "Full Stack Developer"
  }
}
```

**FAQs:**
```json
{
  "section": "faqs",
  "item": {
    "question": "What is the hackathon duration?",
    "answer": "16 hours"
  }
}
```

### 4. Update Item by ID
```http
POST /api/website-data/section/update
Content-Type: application/json

{
  "section": "schedule",
  "id": "677850b2c1a2f3d4e5f67890",
  "item": {
    "day": "Feb 5th",
    "title": "Registration Updated",
    "details": "New timing"
  }
}
```

**Note:** Use the `_id` returned when creating items to update specific items.

### 5. Delete Item by ID
```http
POST /api/website-data/section/delete
Content-Type: application/json

{
  "section": "schedule",
  "id": "677850b2c1a2f3d4e5f67890"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Item deleted from schedule successfully"
}
```

**Note:** Use the `_id` value returned when creating items as the `id` parameter to delete specific items.

### 6. Delete All Items in Section
```http
POST /api/website-data/section/delete-all
Content-Type: application/json

{
  "section": "schedule"
}
```

### 7. Bulk Create Items
```http
POST /api/website-data/section/bulk-create
Content-Type: application/json

{
  "section": "schedule",
  "items": [
    {
      "day": "Feb 5th",
      "title": "Registration",
      "details": "Opens at 9 AM"
    },
    {
      "day": "Feb 5th",
      "title": "Opening Ceremony",
      "details": "Starts at 10 AM"
    }
  ]

**Response includes all created items with their `_id`:**
```json
{
  "success": true,
  "message": "Created 2 items in schedule",
  "count": 2,
  "data": [
    {
      "_id": "677850b2c1a2f3d4e5f67891",
      "day": "Feb 5th",
      "title": "Registration",
      "details": "Opens at 9 AM",
      "created_at": "2026-01-04T...",
      "updated_at": "2026-01-04T..."
    },
    {
      "_id": "677850b2c1a2f3d4e5f67892",
      "day": "Feb 5th",
      "title": "Opening Ceremony",
      "details": "Starts at 10 AM",
      "created_at": "2026-01-04T...",
      "updated_at": "2026-01-04T..."
    }
  ]
}
```
}
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### List Response
```json
{
  "success": true,
  "section": "schedule",
  "count": 5,
  "data": [ /* array of items */ ]
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message"
}
```

---

## Data Structures

### Website Info
```json
{
  "_id": "ObjectId",
  "title": "String",
  "short_details": "String",
  "date_time": "Date",
  "created_at": "Date",
  "updated_at": "Date"
}
```

### Schedule Item
```json
{
  "_id": "ObjectId",
  "day": "String",
  "title": "String",
  "details": "String",
  "created_at": "Date",
  "updated_at": "Date"
}
```

### Agenda Item
```json
{
  "_id": "ObjectId",
  "title": "String",
  "details": "String",
  "created_at": "Date",
  "updated_at": "Date"
}
```

### Sponsor
```json
{
  "_id": "ObjectId",
  "name": "String",
  "photo_url": "String",
  "details": "String",
  "created_at": "Date",
  "updated_at": "Date"
}
```

### Technical Coordinator
```json
{
  "_id": "ObjectId",
  "photo_url": "String",
  "name": "String",
  "phone": "String",
  "email": "String",
  "created_at": "Date",
  "updated_at": "Date"
}
```

### Convener
```json
{
  "_id": "ObjectId",
  "photo_url": "String",
  "role": "String",
  "name": "String",
  "created_at": "Date",
  "updated_at": "Date"
}
```

### Developer
```json
{
  "_id": "ObjectId",
  "name": "String",
  "photo_url": "String",
  "role": "String",
  "created_at": "Date",
  "updated_at": "Date"
}
```

### FAQ
```json
{
  "_id": "ObjectId",
  "question": "String",
  "answer": "String",
  "created_at": "Date",
  "updated_at": "Date"
}
```

---

## cURL Examples

### Get all website data (complete):
```bash
curl -X POST http://localhost:3000/api/website-data/get \
  -H "Content-Type: application/json"
```


### Add new data to existing sections:
```bash
curl -X POST http://localhost:3000/api/website-data/add-new \
  -H "Content-Type: application/json" \
  -d '{
    "schedule": [
      {
        "day": "Feb 27th",
        "title": "New Event",
        "details": "Additional event"
      }
    ],
    "faqs": [
      {
        "question": "Can I register late?",
        "answer": "Registration closes on Feb 4th"
      }
    ]
  }'
```

### Get all schedule items:
```bash
curl -X POST http://localhost:3000/api/website-data/section/get-all \
  -H "Content-Type: application/json" \
  -d '{"section": "schedule"}'
```

### Add a schedule item:
```bash
curl -X POST http://localhost:3000/api/website-data/section/create \
  -H "Content-Type: application/json" \
  -d '{
    "section": "schedule",
    "item": {
      "day": "Feb 5th",
      "title": "Registration",
      "details": "Registration opens at 9 AM"
    }
  }'
```

### Update a schedule item:
```bash
curl -X POST http://localhost:3000/api/website-data/section/update \
  -H "Content-Type: application/json" \
  -d '{
    "section": "schedule",
    "id": "677850b2c1a2f3d4e5f67890",
    "item": {
      "day": "Feb 5th",
      "title": "Registration Updated",
      "details": "New timing"
    }
  }'
```

### Delete a schedule item:
```bash
curl -X POST http://localhost:3000/api/website-data/section/delete \
  -H "Content-Type: application/json" \
  -d '{
    "section": "schedule",
    "id": "677850b2c1a2f3d4e5f67890"
  }'
```
