# Quick Start Guide

Follow these steps to get your Forex E-Learning backend up and running.

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages:
- express
- mongoose
- bcryptjs
- jsonwebtoken
- cookie-parser
- dotenv
- cors
- axios

## Step 2: Set Up Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/forex_elearning
JWT_SECRET=my_super_secret_jwt_key_12345
PAYSTACK_SECRET_KEY=sk_test_your_key_here
FRONTEND_URL=http://localhost:3000
```

**Important Notes:**
- For local MongoDB: Use `mongodb://localhost:27017/forex_elearning`
- For MongoDB Atlas: Use your Atlas connection string
- Generate a strong JWT_SECRET (you can use: `openssl rand -base64 32`)
- Get Paystack key from https://paystack.com (use test key for development)

## Step 3: Start MongoDB

**Option A: Local MongoDB**
- Make sure MongoDB is installed and running
- Start MongoDB service: `mongod` (or start MongoDB service on Windows)

**Option B: MongoDB Atlas (Cloud)**
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get your connection string
- Update `MONGODB_URI` in `.env`

## Step 4: Start the Server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

You should see:
```
Server is running on port 5000
Environment: development
MongoDB Connected: localhost
Database: forex_elearning
```

## Step 5: Test the API

### Test Server Health
```bash
curl http://localhost:5000/
```

Expected response:
```json
{"message":"Forex E-Learning API is running!"}
```

### Register a User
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

The `-c cookies.txt` saves the authentication cookie.

### Get Current User (Protected Route)
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -b cookies.txt
```

## Step 6: Create an Admin User

You need an admin user to create courses. You can do this in two ways:

### Method 1: Direct MongoDB Update
```javascript
// In MongoDB shell or Compass
db.users.updateOne(
  { email: "john@example.com" },
  { $set: { role: "admin" } }
)
```

### Method 2: Register with Admin Role
Temporarily modify the register route to allow admin registration, or use MongoDB directly.

## Step 7: Create Your First Course (Admin)

Once logged in as admin:

```bash
curl -X POST http://localhost:5000/api/admin/courses \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "title": "Forex Basics",
    "description": "Learn the fundamentals of forex trading",
    "isPaid": false,
    "price": 0,
    "category": "Basics"
  }'
```

## Step 8: Add a Lesson to the Course

```bash
curl -X POST http://localhost:5000/api/admin/courses/COURSE_ID/lessons \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "title": "Introduction to Forex",
    "videoUrl": "https://www.youtube.com/watch?v=example",
    "duration": 600,
    "description": "Learn the basics",
    "order": 1
  }'
```

Replace `COURSE_ID` with the actual course ID from step 7.

## Common Issues

### MongoDB Connection Error
- Make sure MongoDB is running
- Check your `MONGODB_URI` in `.env`
- For Atlas: Check your IP whitelist and connection string

### Port Already in Use
- Change `PORT` in `.env` to a different number (e.g., 5001)
- Or stop the process using port 5000

### JWT Secret Error
- Make sure `JWT_SECRET` is set in `.env`
- Use a strong, random string

### Paystack Errors
- Use test keys for development
- Make sure `PAYSTACK_SECRET_KEY` starts with `sk_test_` for test mode

## Next Steps

1. ✅ Backend is ready!
2. Build your frontend (HTML, CSS, Vanilla JavaScript)
3. Connect frontend to these API endpoints
4. Test payment flow with Paystack test cards
5. Deploy to production

## Testing with Postman

1. Import the API endpoints into Postman
2. Set up environment variables in Postman
3. Use the cookie manager to handle authentication
4. Test all endpoints systematically

## Need Help?

- Check `API_DOCUMENTATION.md` for complete API reference
- Review `README.md` for project overview
- Check server logs for error messages

Happy coding! 🚀

