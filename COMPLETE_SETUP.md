# Complete Setup Guide

Your Forex E-Learning Platform is now complete! Here's everything you need to know.

## 🎉 What's Been Built

### Backend (Node.js + Express + MongoDB)
✅ User authentication with JWT
✅ Course management system
✅ Paystack payment integration
✅ Video progress tracking
✅ Admin dashboard API
✅ Complete REST API

### Frontend (HTML + CSS + Vanilla JavaScript)
✅ Modern, responsive UI
✅ User authentication pages
✅ Course browsing and viewing
✅ Video player with progress tracking
✅ Payment integration
✅ User dashboard
✅ Admin dashboard

## 📁 Project Structure

```
Learnr/
├── server.js                    # Main server (serves API + static files)
├── package.json                 # Dependencies
├── config/
│   └── db.js                   # MongoDB connection
├── models/                      # Database models
│   ├── User.js
│   ├── Course.js
│   ├── Lesson.js
│   └── Progress.js
├── routes/                      # API routes
│   ├── auth.js
│   ├── courses.js
│   ├── admin.js
│   ├── payments.js
│   └── progress.js
├── middleware/                  # Auth & admin middleware
│   ├── auth.js
│   └── admin.js
├── controllers/
│   └── paymentController.js
└── public/                      # Frontend files
    ├── index.html
    ├── login.html
    ├── register.html
    ├── courses.html
    ├── course-detail.html
    ├── dashboard.html
    ├── admin.html
    ├── manage-lessons.html
    ├── css/
    │   └── style.css
    └── js/
        ├── api.js
        ├── auth.js
        ├── main.js
        ├── login.js
        ├── register.js
        ├── courses.js
        ├── course-detail.js
        ├── dashboard.js
        ├── admin.js
        └── manage-lessons.js
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/forex_elearning
JWT_SECRET=your_super_secret_jwt_key_here
PAYSTACK_SECRET_KEY=sk_test_your_paystack_key
FRONTEND_URL=http://localhost:5000
```

### 3. Start MongoDB

**Local MongoDB:**
```bash
# Make sure MongoDB is running
mongod
```

**MongoDB Atlas:**
- Use your Atlas connection string in `MONGODB_URI`

### 4. Start the Server

```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

### 5. Access the Application

Open your browser and go to:
```
http://localhost:5000
```

The server serves both:
- **Frontend**: `http://localhost:5000` (HTML pages)
- **API**: `http://localhost:5000/api/*` (REST endpoints)

## 👤 Creating Your First Admin User

### Method 1: Register and Update in MongoDB

1. Register a user through the frontend
2. Open MongoDB Compass or MongoDB shell
3. Update the user's role:

```javascript
db.users.updateOne(
  { email: "your@email.com" },
  { $set: { role: "admin" } }
)
```

### Method 2: Direct MongoDB Insert

```javascript
// In MongoDB shell
db.users.insertOne({
  name: "Admin",
  email: "admin@example.com",
  password: "$2a$10$hashed_password_here", // Use bcrypt to hash
  role: "admin",
  purchasedCourses: [],
  createdAt: new Date()
})
```

**Note:** For Method 2, you'll need to hash the password using bcrypt. It's easier to use Method 1.

## 📝 Testing the Application

### 1. Test User Registration
- Go to `http://localhost:5000/register.html`
- Create a new account
- Should redirect to login page

### 2. Test Login
- Go to `http://localhost:5000/login.html`
- Login with your credentials
- Should redirect to courses page

### 3. Create Admin User
- Update your user role to admin in MongoDB
- Logout and login again
- You should see "Admin" link in navigation

### 4. Create a Course (Admin)
- Go to Admin dashboard
- Click "Create New Course"
- Fill in course details
- Save course

### 5. Add Lessons (Admin)
- Click "Lessons" button on a course
- Add a lesson with video URL
- Save lesson

### 6. View Course (User)
- Go to Courses page
- Click on a course
- View lessons and watch videos

### 7. Test Payment (Optional)
- Create a paid course
- Try to purchase it
- Use Paystack test cards for testing

## 🔧 Configuration

### API Base URL

If your frontend and backend are on different servers, update `public/js/api.js`:

```javascript
const API_BASE_URL = 'http://your-backend-url:5000/api';
```

### CORS Settings

If serving from different origins, update `server.js`:

```javascript
app.use(cors({
  origin: 'http://your-frontend-url',
  credentials: true
}));
```

### Paystack Setup

1. Sign up at https://paystack.com
2. Get your secret key from dashboard
3. Add to `.env` as `PAYSTACK_SECRET_KEY`
4. Configure webhook URL: `http://your-domain.com/api/payments/webhook`

## 📚 Documentation

- **API Documentation**: See `API_DOCUMENTATION.md`
- **Frontend Guide**: See `FRONTEND_GUIDE.md`
- **Quick Start**: See `QUICK_START.md`
- **README**: See `README.md`

## 🎯 Features Overview

### User Features
- ✅ Register and login
- ✅ Browse courses (free + purchased)
- ✅ Watch video lessons
- ✅ Track learning progress
- ✅ Purchase paid courses
- ✅ View dashboard with stats

### Admin Features
- ✅ Create/edit/delete courses
- ✅ Add/edit/delete lessons
- ✅ Manage course pricing
- ✅ View all courses

## 🐛 Troubleshooting

### Server won't start
- Check if MongoDB is running
- Verify `.env` file exists and has correct values
- Check if port 5000 is available

### Can't login
- Check MongoDB connection
- Verify user exists in database
- Check browser console for errors

### API errors
- Check backend logs
- Verify API_BASE_URL in `api.js`
- Check CORS settings

### Video not playing
- Verify video URL is correct
- Check if video is public/accessible
- Try different video URL format

## 🚀 Deployment

### Backend Deployment (Heroku Example)

1. Install Heroku CLI
2. Create Heroku app
3. Set environment variables
4. Deploy:

```bash
heroku create your-app-name
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret
heroku config:set PAYSTACK_SECRET_KEY=your_paystack_key
git push heroku main
```

### Frontend Deployment (Netlify Example)

1. Build/zip your `public` folder
2. Upload to Netlify
3. Set environment variables if needed
4. Update API_BASE_URL to your backend URL

## 📈 Next Steps

1. **Customize Design**: Update colors, fonts, layout in `style.css`
2. **Add Features**: 
   - Search functionality
   - Course categories
   - User reviews
   - Certificates
3. **Enhance Security**: 
   - Add rate limiting
   - Implement CSRF protection
   - Add input sanitization
4. **Improve UX**:
   - Add loading animations
   - Implement error boundaries
   - Add toast notifications

## 🎓 Learning Resources

- Express.js: https://expressjs.com/
- MongoDB: https://www.mongodb.com/docs/
- Mongoose: https://mongoosejs.com/
- Paystack API: https://paystack.com/docs/

## ✅ Checklist

Before going live:
- [ ] Change JWT_SECRET to a strong random string
- [ ] Use production MongoDB (Atlas recommended)
- [ ] Update Paystack to live keys
- [ ] Set NODE_ENV=production
- [ ] Configure proper CORS origins
- [ ] Set up SSL/HTTPS
- [ ] Test all features thoroughly
- [ ] Set up error monitoring
- [ ] Configure backups

## 🎉 You're All Set!

Your Forex E-Learning Platform is ready to use. Start by creating an admin user and adding your first course!

For questions or issues, check the documentation files or review the code comments.

Happy coding! 🚀

