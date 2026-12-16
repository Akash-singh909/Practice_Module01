# Admin Authentication API Documentation

## Base URL
```
http://localhost:3000/api/admin
```

## Authentication
Protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

Token expires in 1 day (24 hours).

---

## Endpoints

### 1. Admin Signup
**POST** `/api/admin/signup`

Create a new admin account.

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "password123",
  "name": "Admin Name" // optional
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Admin registered successfully",
  "data": {
    "admin": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "admin@example.com",
      "name": "Admin Name",
      "role": "admin",
      "created_at": "2026-01-04T10:30:00.000Z",
      "updated_at": "2026-01-04T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400` - Validation error (missing fields, invalid email, password too short)
- `400` - Admin already exists

---

### 2. Admin Login
**POST** `/api/admin/login`

Login with existing admin credentials.

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "admin": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "admin@example.com",
      "name": "Admin Name",
      "role": "admin",
      "created_at": "2026-01-04T10:30:00.000Z",
      "updated_at": "2026-01-04T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400` - Missing email or password
- `401` - Invalid email or password

---

### 3. Get Admin Profile
**POST** `/api/admin/profile`

Get the current logged-in admin's profile. **Requires authentication.**

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

**Request Body:**
```json
{}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "admin@example.com",
    "name": "Admin Name",
    "role": "admin",
    "created_at": "2026-01-04T10:30:00.000Z",
    "updated_at": "2026-01-04T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `401` - No token provided / Invalid token / Token expired
- `404` - Admin not found

---

### 4. Get All Admins
**POST** `/api/admin/get-all`

Get a list of all admins. **Requires authentication.**

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

**Request Body:**
```json
{}
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "email": "admin1@example.com",
      "name": "Admin One",
      "role": "admin",
      "created_at": "2026-01-04T10:30:00.000Z",
      "updated_at": "2026-01-04T10:30:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "email": "admin2@example.com",
      "name": "Admin Two",
      "role": "admin",
      "created_at": "2026-01-04T11:00:00.000Z",
      "updated_at": "2026-01-04T11:00:00.000Z"
    }
  ]
}
```

**Error Responses:**
- `401` - No token provided / Invalid token / Token expired
- `500` - Server error

---

## Database Collection

**Collection Name:** `admins`

**Schema:**
```javascript
{
  _id: ObjectId,
  email: String,           // unique, required
  password: String,        // hashed with bcrypt, required
  name: String,           // optional
  role: String,           // default: "admin"
  created_at: Date,
  updated_at: Date
}
```

---

## Example Usage

### Using cURL:

**Signup:**
```bash
curl -X POST http://localhost:3000/api/admin/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

**Get Profile (with token):**
```bash
curl -X POST http://localhost:3000/api/admin/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{}'
```

---

## Security Notes

1. **JWT Token:** Expires in 1 day (24 hours)
2. **Password Hashing:** Uses bcrypt with salt rounds of 10
3. **Password Requirements:** Minimum 6 characters
4. **Email Validation:** Basic email format validation
5. **Token Storage:** Store the token securely on the client side (e.g., localStorage or httpOnly cookies)

---

## Error Response Format

All error responses follow this format:
```json
{
  "success": false,
  "message": "Error description here"
}
```
