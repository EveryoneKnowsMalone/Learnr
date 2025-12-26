# API Documentation

Complete API reference for the Forex E-Learning Platform backend.

**Base URL:** `http://localhost:5000/api`

All protected routes require authentication via HTTP-only cookie (set automatically on login).

---

## Authentication Routes

### Register User
**POST** `/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user" // optional, defaults to "user"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

### Login
**POST** `/auth/login`

Login with email and password. Sets HTTP-only cookie with JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

### Logout
**POST** `/auth/logout`

Logout current user by clearing the token cookie.

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

---

### Get Current User
**GET** `/auth/me`

Get current authenticated user's information.

**Headers:** Cookie with token (automatic)

**Response:**
```json
{
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "purchasedCourses": ["course_id_1", "course_id_2"]
  }
}
```

---

## Course Routes

### Get All Courses
**GET** `/courses`

Get all courses that the user can access (free courses + purchased courses).

**Headers:** Cookie with token (automatic)

**Response:**
```json
{
  "success": true,
  "count": 5,
  "courses": [
    {
      "_id": "course_id",
      "title": "Forex Basics",
      "description": "Learn the fundamentals",
      "isPaid": false,
      "price": 0,
      "hasAccess": true,
      "lessons": [...]
    }
  ]
}
```

---

### Get Single Course
**GET** `/courses/:id`

Get a single course with all its lessons.

**Headers:** Cookie with token (automatic)

**Response:**
```json
{
  "success": true,
  "course": {
    "_id": "course_id",
    "title": "Forex Basics",
    "description": "Learn the fundamentals",
    "isPaid": true,
    "price": 5000,
    "lessons": [
      {
        "_id": "lesson_id",
        "title": "Introduction",
        "videoUrl": "https://...",
        "duration": 600,
        "order": 1
      }
    ],
    "hasAccess": true
  }
}
```

---

## Admin Routes

All admin routes require both authentication and admin role.

### Create Course
**POST** `/admin/courses`

Create a new course (admin only).

**Request Body:**
```json
{
  "title": "Forex Basics",
  "description": "Learn the fundamentals of forex trading",
  "isPaid": true,
  "price": 5000,
  "category": "Basics",
  "thumbnail": "https://example.com/image.jpg"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Course created successfully",
  "course": { ... }
}
```

---

### Get All Courses (Admin)
**GET** `/admin/courses`

Get all courses regardless of payment status (admin only).

---

### Update Course
**PUT** `/admin/courses/:id`

Update a course (admin only).

**Request Body:** (all fields optional)
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "isPaid": true,
  "price": 6000
}
```

---

### Delete Course
**DELETE** `/admin/courses/:id`

Delete a course and all its lessons (admin only).

---

### Add Lesson to Course
**POST** `/admin/courses/:courseId/lessons`

Add a new lesson to a course (admin only).

**Request Body:**
```json
{
  "title": "Introduction to Forex",
  "videoUrl": "https://youtube.com/watch?v=...",
  "duration": 600,
  "description": "Learn the basics",
  "order": 1
}
```

---

### Update Lesson
**PUT** `/admin/lessons/:id`

Update a lesson (admin only).

**Request Body:** (all fields optional)
```json
{
  "title": "Updated Title",
  "videoUrl": "https://...",
  "duration": 700,
  "order": 2
}
```

---

### Delete Lesson
**DELETE** `/admin/lessons/:id`

Delete a lesson (admin only).

---

## Payment Routes

### Initialize Payment
**POST** `/payments/initialize`

Initialize a Paystack payment for a course.

**Request Body:**
```json
{
  "courseId": "course_id_here"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment initialized successfully",
  "authorization_url": "https://paystack.com/pay/...",
  "access_code": "access_code",
  "reference": "REF_1234567890"
}
```

**Note:** Redirect user to `authorization_url` to complete payment.

---

### Verify Payment
**GET** `/payments/verify/:reference`

Verify a payment transaction. Called after user completes payment.

**Response:**
```json
{
  "success": true,
  "message": "Payment verified successfully. Course added to your account.",
  "course": {
    "id": "course_id",
    "title": "Forex Basics"
  },
  "transaction": {
    "reference": "REF_1234567890",
    "amount": 5000,
    "status": "success"
  }
}
```

---

### Payment Webhook
**POST** `/payments/webhook`

Paystack webhook endpoint (called by Paystack automatically).

**Note:** Configure this URL in your Paystack dashboard.

---

## Progress Tracking Routes

### Save Progress
**POST** `/progress`

Save or update progress for a lesson.

**Request Body:**
```json
{
  "lessonId": "lesson_id_here",
  "watchedSeconds": 120,
  "completed": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Progress saved successfully",
  "progress": {
    "userId": "user_id",
    "lessonId": "lesson_id",
    "watchedSeconds": 120,
    "completed": false,
    "lastWatched": "2024-01-01T12:00:00.000Z"
  }
}
```

---

### Get Lesson Progress
**GET** `/progress/lesson/:lessonId`

Get progress for a specific lesson.

**Response:**
```json
{
  "success": true,
  "progress": {
    "watchedSeconds": 120,
    "completed": false,
    "lastWatched": "2024-01-01T12:00:00.000Z"
  }
}
```

---

### Get Course Progress
**GET** `/progress/course/:courseId`

Get progress for all lessons in a course.

**Response:**
```json
{
  "success": true,
  "course": {
    "id": "course_id",
    "title": "Forex Basics"
  },
  "overallProgress": 45,
  "completedLessons": 2,
  "totalLessons": 5,
  "lessons": [
    {
      "lesson": {
        "id": "lesson_id",
        "title": "Introduction",
        "duration": 600
      },
      "progress": {
        "watchedSeconds": 300,
        "completed": true,
        "lastWatched": "2024-01-01T12:00:00.000Z"
      }
    }
  ]
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "message": "Error message here",
  "error": "Detailed error (development only)"
}
```

**Common Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (not authenticated)
- `403` - Forbidden (not authorized, e.g., not admin)
- `404` - Not Found
- `500` - Server Error

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"john@example.com","password":"password123"}'
```

### Get Courses (with cookie)
```bash
curl -X GET http://localhost:5000/api/courses \
  -b cookies.txt
```

---

## Environment Variables

Required environment variables in `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/forex_elearning
JWT_SECRET=your_secret_key_here
PAYSTACK_SECRET_KEY=sk_test_your_key
FRONTEND_URL=http://localhost:3000
```

