# Team Registration API Documentation

## Base URL
```
http://localhost:3000/api/team
```

## Database Collection
- `teams` - Separate collection for team registrations (NOT part of website_data)

---

## Team APIs

### 1. Get All Teams
```http
POST /api/team/get-all
```

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "677850b2c1a2f3d4e5f67890",
      "team_name": "Code Warriors",
      "leader": {
        "name": "John Doe",
        "phone": "1234567890",
        "email": "john@example.com"
      },
      "member2": {
        "name": "Jane Smith",
        "phone": "2345678901",
        "email": "jane@example.com"
      },
      "member3": {
        "name": "Bob Johnson",
        "phone": "3456789012",
        "email": "bob@example.com"
      },
      "member4": {
        "name": "Alice Brown",
        "phone": "4567890123",
        "email": "alice@example.com"
      },
      "college_name": "XYZ College of Engineering",
      "created_at": "2026-01-04T...",
      "updated_at": "2026-01-04T..."
    }
  ]
}
```

### 2. Get Team by ID
```http
POST /api/team/get
Content-Type: application/json

{
  "id": "677850b2c1a2f3d4e5f67890"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "677850b2c1a2f3d4e5f67890",
    "team_name": "Code Warriors",
    "leader": {
      "name": "John Doe",
      "phone": "1234567890",
      "email": "john@example.com"
    },
    "member2": {
      "name": "Jane Smith",
      "phone": "2345678901",
      "email": "jane@example.com"
    },
    "member3": {
      "name": "Bob Johnson",
      "phone": "3456789012",
      "email": "bob@example.com"
    },
    "member4": {
      "name": "Alice Brown",
      "phone": "4567890123",
      "email": "alice@example.com"
    },
    "college_name": "XYZ College of Engineering",
    "created_at": "2026-01-04T...",
    "updated_at": "2026-01-04T..."
  }
}
```

### 3. Create New Team
```http
POST /api/team/create
Content-Type: application/json

{
  "team_name": "Code Warriors",
  "leader": {
    "name": "John Doe",
    "phone": "1234567890",
    "email": "john@example.com"
  },
  "member2": {
    "name": "Jane Smith",
    "phone": "2345678901",
    "email": "jane@example.com"
  },
  "member3": {
    "name": "Bob Johnson",
    "phone": "3456789012",
    "email": "bob@example.com"
  },
  "member4": {
    "name": "Alice Brown",
    "phone": "4567890123",
    "email": "alice@example.com"
  },
  "college_name": "XYZ College of Engineering"
}
```

**Required Fields:**
- `team_name` (String) - Required
- `leader.name` (String) - Required
- `college_name` (String) - Required

**Optional Fields:**
- `leader.phone` (String)
- `leader.email` (String)
- `member2.name` (String)
- `member2.phone` (String)
- `member2.email` (String)
- `member3.name` (String)
- `member3.phone` (String)
- `member3.email` (String)
- `member4.name` (String)
- `member4.phone` (String)
- `member4.email` (String)

**Response:**
```json
{
  "success": true,
  "message": "Team created successfully",
  "data": {
    "_id": "677850b2c1a2f3d4e5f67890",
    "team_name": "Code Warriors",
    "leader": {
      "name": "John Doe",
      "phone": "1234567890",
      "email": "john@example.com"
    },
    "member2": {
      "name": "Jane Smith",
      "phone": "2345678901",
      "email": "jane@example.com"
    },
    "member3": {
      "name": "Bob Johnson",
      "phone": "3456789012",
      "email": "bob@example.com"
    },
    "member4": {
      "name": "Alice Brown",
      "phone": "4567890123",
      "email": "alice@example.com"
    },
    "college_name": "XYZ College of Engineering",
    "created_at": "2026-01-04T...",
    "updated_at": "2026-01-04T..."
  }
}
```

### 4. Update Team
```http
POST /api/team/update
Content-Type: application/json

{
  "id": "677850b2c1a2f3d4e5f67890",
  "team_name": "Updated Warriors",
  "leader": {
    "email": "newemail@example.com"
  }
}
```

**Note:** Provide only the fields you want to update. The `id` field is required. You can update entire objects or specific fields within them.

**Response:**
```json
{
  "success": true,
  "message": "Team updated successfully",
  "data": {
    "_id": "677850b2c1a2f3d4e5f67890",
    "team_name": "Updated Warriors",
    "leader": {
      "name": "John Doe",
      "phone": "1234567890",
      "email": "newemail@example.com"
    },
    "member2": {
      "name": "Jane Smith",
      "phone": "2345678901",
      "email": "jane@example.com"
    },
    "member3": {
      "name": "Bob Johnson",
      "phone": "3456789012",
      "email": "bob@example.com"
    },
    "member4": {
      "name": "Alice Brown",
      "phone": "4567890123",
      "email": "alice@example.com"
    },
    "college_name": "XYZ College of Engineering",
    "created_at": "2026-01-04T...",
    "updated_at": "2026-01-04T..."
  }
}
```

### 5. Delete Team
```http
POST /api/team/delete
Content-Type: application/json

{
  "id": "677850b2c1a2f3d4e5f67890"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Team deleted successfully"
}
```

### 6. Delete All Teams
```http
POST /api/team/delete-all
```

**Response:**
```json
{
  "success": true,
  "message": "Deleted 5 teams"
}
```

**Note:** Use with caution! This deletes all team registrations.

---

## Data Structure

### Team Object
```json
{
  "_id": "ObjectId",
  "team_name": "String",
  "leader": {
    "name": "String",
    "phone": "String",
    "email": "String"
  },
  "member2": {
    "name": "String",
    "phone": "String",
    "email": "String"
  },
  "member3": {
    "name": "String",
    "phone": "String",
    "email": "String"
  },
  "member4": {
    "name": "String",
    "phone": "String",
    "email": "String"
  },
  "college_name": "String",
  "created_at": "Date",
  "updated_at": "Date"
}
```

---

## cURL Examples

### Get all teams:
```bash
curl -X POST http://localhost:3000/api/team/get-all \
  -H "Content-Type: application/json"
```

### Create a team:
```bash
curl -X POST http://localhost:3000/api/team/create \
  -H "Content-Type: application/json" \
  -d '{
    "team_name": "Code Warriors",
    "leader": {
      "name": "John Doe",
      "phone": "1234567890",
      "email": "john@example.com"
    },
    "member2": {
      "name": "Jane Smith",
      "phone": "2345678901",
      "email": "jane@example.com"
    },
    "member3": {
      "name": "Bob Johnson",
      "phone": "3456789012",
      "email": "bob@example.com"
    },
    "member4": {
      "name": "Alice Brown",
      "phone": "4567890123",
      "email": "alice@example.com"
    },
    "college_name": "XYZ College of Engineering"
  }'
```

### Get a specific team:
```bash
curl -X POST http://localhost:3000/api/team/get \
  -H "Content-Type: application/json" \
  -d '{
    "id": "677850b2c1a2f3d4e5f67890"
  }'
```

### Update a team:
```bash
curl -X POST http://localhost:3000/api/team/update \
  -H "Content-Type: application/json" \
  -d '{
    "id": "677850b2c1a2f3d4e5f67890",
    "team_name": "Updated Warriors",
    "leader": {
      "email": "newemail@example.com"
    }
  }'
```

### Delete a team:
```bash
curl -X POST http://localhost:3000/api/team/delete \
  -H "Content-Type: application/json" \
  -d '{
    "id": "677850b2c1a2f3d4e5f67890"
  }'
```
