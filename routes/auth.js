/**
 * routes/auth.js
 * 
 * This file contains all authentication-related routes:
 * - POST /api/auth/register - Register a new user
 * - POST /api/auth/login - Login an existing user
 * - POST /api/auth/logout - Logout current user
 * - GET /api/auth/me - Get current user info (protected route)
 */

// Import Express Router
const express = require('express');

// Import User model
const User = require('../models/User');

// Import JWT library
const jwt = require('jsonwebtoken');

// Import authentication middleware
const protect = require('../middleware/auth');

// Create router instance
const router = express.Router();

/**
 * Helper function to generate JWT token
 * 
 * @param {String} userId - The user's ID
 * @returns {String} - JWT token
 */
const generateToken = (userId) => {
  // Create a JWT token that expires in 30 days
  // The token contains the user's ID
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '30d' // Token expires in 30 days
  });
};

/**
 * POST /api/auth/register
 * 
 * Register a new user
 * 
 * Request body:
 * {
 *   "name": "John Doe",
 *   "email": "john@example.com",
 *   "password": "password123",
 *   "role": "user" (optional, defaults to "user")
 * }
 */
router.post('/register', async (req, res) => {
  try {
    // Extract data from request body
    const { name, email, password, role } = req.body;

    // Validation: Check if all required fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({ 
        message: 'Please provide name, email, and password' 
      });
    }

    // Check if user with this email already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ 
        message: 'User with this email already exists' 
      });
    }

    // Create new user
    // Note: Password will be automatically hashed by the pre-save middleware in User model
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user' // Default to 'user' if not provided
    });

    // Generate JWT token
    const token = generateToken(user._id);

    // Set HTTP-only cookie with the token
    // HTTP-only means JavaScript cannot access it (security feature)
    res.cookie('token', token, {
      httpOnly: true, // Cookie cannot be accessed by JavaScript
      secure: process.env.NODE_ENV === 'production', // Only send over HTTPS in production
      sameSite: 'strict', // Prevent CSRF attacks
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days in milliseconds
    });

    // Return success response with user data (excluding password)
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    // Handle errors
    console.error('Registration error:', error);
    res.status(500).json({ 
      message: 'Error registering user', 
      error: error.message 
    });
  }
});

/**
 * POST /api/auth/login
 * 
 * Login an existing user
 * 
 * Request body:
 * {
 *   "email": "john@example.com",
 *   "password": "password123"
 * }
 */
router.post('/login', async (req, res) => {
  try {
    // Extract email and password from request body
    const { email, password } = req.body;

    // Validation: Check if email and password are provided
    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Please provide email and password' 
      });
    }

    // Find user by email
    // We use .select('+password') because password field has select: false
    // This allows us to access the password for comparison
    const user = await User.findOne({ email }).select('+password');

    // Check if user exists
    if (!user) {
      return res.status(401).json({ 
        message: 'Invalid email or password' 
      });
    }

    // Compare provided password with hashed password in database
    // This uses the comparePassword method we defined in the User model
    const isPasswordMatch = await user.comparePassword(password);

    // Check if password is correct
    if (!isPasswordMatch) {
      return res.status(401).json({ 
        message: 'Invalid email or password' 
      });
    }

    // Generate JWT token
    const token = generateToken(user._id);

    // Set HTTP-only cookie with the token
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    // Return success response with user data
    res.status(200).json({
      message: 'Login successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    // Handle errors
    console.error('Login error:', error);
    res.status(500).json({ 
      message: 'Error logging in', 
      error: error.message 
    });
  }
});

/**
 * POST /api/auth/logout
 * 
 * Logout current user by clearing the token cookie
 */
router.post('/logout', (req, res) => {
  // Clear the token cookie
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0) // Set expiration to past date (deletes cookie)
  });

  res.status(200).json({ message: 'Logged out successfully' });
});

/**
 * GET /api/auth/me
 * 
 * Get current authenticated user's information
 * This is a protected route - requires authentication
 */
router.get('/me', protect, async (req, res) => {
  try {
    // req.user is set by the protect middleware
    // Return user information (password is already excluded)
    res.status(200).json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        purchasedCourses: req.user.purchasedCourses
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      message: 'Error fetching user data', 
      error: error.message 
    });
  }
});

// Export the router
module.exports = router;

