# Frontend Guide

Complete guide to the Forex E-Learning Platform frontend.

## Project Structure

```
public/
├── index.html              # Home page
├── login.html              # Login page
├── register.html           # Registration page
├── courses.html            # Course listing page
├── course-detail.html      # Course detail with video player
├── dashboard.html           # User dashboard
├── admin.html              # Admin dashboard
├── manage-lessons.html     # Lesson management (admin)
├── css/
│   └── style.css          # Main stylesheet
└── js/
    ├── api.js             # API utility functions
    ├── auth.js            # Authentication state management
    ├── main.js            # Main page script
    ├── login.js           # Login functionality
    ├── register.js        # Registration functionality
    ├── courses.js         # Course listing
    ├── course-detail.js   # Course detail & video player
    ├── dashboard.js       # User dashboard
    ├── admin.js           # Admin dashboard
    └── manage-lessons.js  # Lesson management
```

## Features

### ✅ User Authentication
- **Login Page** (`login.html`): User login with email and password
- **Register Page** (`register.html`): New user registration
- **Auto-redirect**: Unauthenticated users redirected to login
- **Session Management**: JWT tokens stored in HTTP-only cookies

### ✅ Course Browsing
- **Course Listing** (`courses.html`): View all accessible courses
- **Course Cards**: Display course info, price, and access status
- **Free & Paid**: Visual distinction between free and paid courses

### ✅ Course Detail & Learning
- **Course Detail Page** (`course-detail.html`): Full course information
- **Video Player**: Embedded YouTube/Vimeo video support
- **Lessons List**: All lessons with progress indicators
- **Progress Tracking**: Automatic progress saving every 10 seconds
- **Resume Watching**: Progress bars show completion status

### ✅ Payment Integration
- **Paystack Integration**: Seamless payment flow
- **Purchase Button**: One-click course purchase
- **Payment Verification**: Automatic course access after payment

### ✅ User Dashboard
- **Statistics**: Total courses, completed lessons, overall progress
- **My Courses**: List of purchased courses
- **Quick Access**: Direct links to continue learning

### ✅ Admin Dashboard
- **Course Management**: Create, edit, delete courses
- **Lesson Management**: Add, edit, delete lessons
- **Full CRUD**: Complete admin functionality

## How It Works

### API Communication

All frontend-backend communication happens through `api.js`:

```javascript
// Example: Login
const response = await api.auth.login(email, password);

// Example: Get courses
const courses = await api.courses.getAllCourses();

// Example: Save progress
await api.progress.saveProgress(lessonId, watchedSeconds, completed);
```

### Authentication Flow

1. User logs in → JWT token stored in HTTP-only cookie
2. All API requests include cookie automatically (`credentials: 'include'`)
3. Backend verifies token on protected routes
4. Frontend checks auth status on page load

### Progress Tracking

1. User watches video → Progress tracked every 10 seconds
2. Progress saved to backend → `POST /api/progress`
3. Progress bars update → Visual feedback for completion
4. Resume capability → Can continue from last position

### Payment Flow

1. User clicks "Purchase Course" → `POST /api/payments/initialize`
2. Redirected to Paystack → Payment page
3. User completes payment → Paystack redirects back
4. Backend verifies payment → `GET /api/payments/verify/:reference`
5. Course added to account → User gains access

## Styling

The frontend uses a modern, clean design with:
- **Color Scheme**: Blue primary, clean grays
- **Responsive Design**: Works on mobile and desktop
- **Modern UI**: Cards, shadows, smooth transitions
- **User-Friendly**: Clear navigation, intuitive layout

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Requires JavaScript enabled
- Cookies must be enabled for authentication

## Customization

### Change API Base URL

Edit `public/js/api.js`:

```javascript
const API_BASE_URL = 'http://your-backend-url:5000/api';
```

### Change Colors

Edit `public/css/style.css` variables:

```css
:root {
    --primary-color: #2563eb;  /* Change this */
    --primary-dark: #1e40af;   /* Change this */
    /* ... */
}
```

### Add New Pages

1. Create HTML file in `public/`
2. Include necessary scripts:
   ```html
   <script src="js/api.js"></script>
   <script src="js/auth.js"></script>
   ```
3. Add navigation link in navbar

## Testing

### Manual Testing Checklist

- [ ] Register new user
- [ ] Login with credentials
- [ ] View courses list
- [ ] Access free course
- [ ] Purchase paid course
- [ ] Watch video and check progress
- [ ] Admin: Create course
- [ ] Admin: Add lessons
- [ ] Admin: Edit/delete course

### Common Issues

**Cookies not working:**
- Check browser settings
- Ensure `credentials: 'include'` in fetch requests
- Check CORS configuration

**API errors:**
- Check backend is running
- Verify API_BASE_URL is correct
- Check browser console for errors

**Video not playing:**
- Verify video URL format (YouTube/Vimeo)
- Check if video is public/accessible
- Try different video URL

## Next Steps

1. **Deploy Backend**: Deploy to Heroku, AWS, etc.
2. **Deploy Frontend**: Deploy to Netlify, Vercel, etc.
3. **Add Features**: 
   - Search functionality
   - Course categories/filters
   - User reviews/ratings
   - Certificate generation
4. **Enhancements**:
   - Email notifications
   - Social sharing
   - Mobile app
   - Offline support

## Support

For issues or questions:
1. Check browser console for errors
2. Check backend logs
3. Review API documentation
4. Test API endpoints directly

Happy coding! 🚀

