# Forex E-Learning Platform - Backend

A beginner-friendly Forex e-learning web application backend built with Node.js, Express, and MongoDB.

## Project Structure

```
Learnr/
├── server.js                 # Main server file
├── package.json              # Dependencies and scripts
├── config/
│   └── db.js                # MongoDB connection
├── models/
│   ├── User.js              # User model (with password hashing)
│   ├── Course.js            # Course model
│   ├── Lesson.js            # Lesson model
│   └── Progress.js          # Progress tracking model
├── routes/
│   ├── auth.js              # Authentication routes (register, login, logout)
│   ├── courses.js           # Course routes (view courses)
│   ├── admin.js             # Admin routes (manage courses & lessons)
│   ├── payments.js          # Paystack payment routes
│   └── progress.js          # Video progress tracking routes
├── middleware/
│   ├── auth.js              # Authentication middleware (JWT verification)
│   └── admin.js             # Admin authorization middleware
├── controllers/
│   └── paymentController.js # Paystack payment logic
└── .env                     # Environment variables (create this)
```

## Setup Instructions

1. **Install dependencies:**
```bash
npm install
```

2. **Create a `.env` file** in the root directory:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/forex_elearning
JWT_SECRET=your_super_secret_jwt_key_here
PAYSTACK_SECRET_KEY=sk_test_your_paystack_secret_key
FRONTEND_URL=http://localhost:3000
```

3. **Make sure MongoDB is running:**
   - Local MongoDB: Install and start MongoDB service
   - MongoDB Atlas: Use your Atlas connection string

4. **Start the server:**
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## Features

### ✅ Authentication
- User registration and login
- Password hashing with bcrypt
- JWT tokens stored in HTTP-only cookies
- User roles (user & admin)
- Protected routes middleware
- Admin-only routes middleware

### ✅ Course Management
- Free and paid courses
- Course creation, update, and deletion (admin)
- Lesson management (add, update, delete)
- Course access control (free courses + purchased courses)

### ✅ Payment Integration
- Paystack payment gateway integration
- Initialize payment transactions
- Verify payment and add course to user account
- Webhook support for payment notifications

### ✅ Progress Tracking
- Save video watch progress
- Resume from last watched position
- Track completion status
- Course-level progress overview

## API Endpoints

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for complete API reference.

### Quick Start Examples

**Register a user:**
```bash
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Login:**
```bash
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Get all courses:**
```bash
GET /api/courses
(Cookie with token required)
```

**Create a course (admin):**
```bash
POST /api/admin/courses
{
  "title": "Forex Basics",
  "description": "Learn the fundamentals",
  "isPaid": true,
  "price": 5000
}
```

## Creating an Admin User

To create an admin user, you can either:

1. **Register with admin role** (if you modify the register endpoint temporarily):
```json
POST /api/auth/register
{
  "name": "Admin",
  "email": "admin@example.com",
  "password": "admin123",
  "role": "admin"
}
```

2. **Update user in MongoDB directly:**
```javascript
// In MongoDB shell or Compass
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { role: "admin" } }
)
```

## Paystack Setup

1. Sign up at [Paystack](https://paystack.com)
2. Get your secret key from the dashboard
3. Add it to `.env` as `PAYSTACK_SECRET_KEY`
4. Configure webhook URL in Paystack dashboard: `http://your-domain.com/api/payments/webhook`

## Technologies Used

- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Paystack** - Payment gateway
- **Axios** - HTTP client for Paystack API

## Security Features

- Password hashing with bcrypt
- JWT tokens in HTTP-only cookies
- CORS configuration
- Input validation
- Protected routes
- Admin authorization

## Next Steps

1. Build the frontend (HTML, CSS, Vanilla JavaScript)
2. Connect frontend to these API endpoints
3. Add video player integration
4. Deploy to production

## License

ISC

