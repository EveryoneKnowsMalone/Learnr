/**
 * server.js
 * 
 * This is the main entry point of our application.
 * It sets up the Express server, connects to MongoDB,
 * and registers all our routes.
 */

// Load environment variables from .env file
require('dotenv').config();

// Import Express framework
const express = require('express');

// Import cookie parser to handle HTTP-only cookies
const cookieParser = require('cookie-parser');

// Import CORS to allow frontend to communicate with backend
const cors = require('cors');

// Import MongoDB connection function
const connectDB = require('./config/db');

// Import route handlers
const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const adminRoutes = require('./routes/admin');
const paymentRoutes = require('./routes/payments');
const progressRoutes = require('./routes/progress');

// Initialize Express app
const app = express();

// Get port from environment variables or use 5000 as default
const PORT = process.env.PORT || 5000;

// Connect to MongoDB database
connectDB();

// ============================================
// MIDDLEWARE SETUP
// ============================================

// CORS middleware - allows requests from frontend
// Since we're serving static files from the same server, we can allow same-origin
app.use(cors({
  origin: process.env.FRONTEND_URL || true, // Allow same-origin requests
  credentials: true // Important: allows cookies to be sent
}));

// Parse JSON data from request body
app.use(express.json());

// Parse URL-encoded data (form data)
app.use(express.urlencoded({ extended: true }));

// Parse cookies from request
app.use(cookieParser());

// Serve static files from public directory (HTML, CSS, JS)
app.use(express.static('public'));

// ============================================
// ROUTES
// ============================================

// Health check route - to test if server is running
app.get('/', (req, res) => {
  res.json({ message: 'Forex E-Learning API is running!' });
});

// Authentication routes (register, login, logout, get current user)
app.use('/api/auth', authRoutes);

// Course routes (view courses - protected)
app.use('/api/courses', courseRoutes);

// Admin routes (manage courses and lessons - protected + admin only)
app.use('/api/admin', adminRoutes);

// Payment routes (Paystack integration - protected)
app.use('/api/payments', paymentRoutes);

// Progress tracking routes (video progress - protected)
app.use('/api/progress', progressRoutes);

// ============================================
// ERROR HANDLING MIDDLEWARE
// ============================================

// Handle 404 errors (routes that don't exist)
// For API routes, return JSON. For other routes, serve index.html (for SPA routing)
app.use((req, res) => {
  // If it's an API route, return JSON error
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ message: 'Route not found' });
  }
  // Otherwise, serve the frontend (for client-side routing)
  res.sendFile('index.html', { root: 'public' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// ============================================
// START SERVER
// ============================================

// Only start the server if not in Vercel (serverless) environment
// Vercel will handle the server, so we just export the app
if (process.env.VERCEL !== '1') {
  // Start listening on the specified port
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

// Export the app for Vercel serverless functions
module.exports = app;

