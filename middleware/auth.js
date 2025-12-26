/**
 * middleware/auth.js
 * 
 * This middleware protects routes by verifying JWT tokens.
 * It checks if a user is authenticated before allowing access to protected routes.
 */

// Import jsonwebtoken library
const jwt = require('jsonwebtoken');

// Import User model
const User = require('../models/User');

/**
 * protect Middleware
 * 
 * This middleware:
 * 1. Extracts JWT token from HTTP-only cookie
 * 2. Verifies the token is valid
 * 3. Finds the user associated with the token
 * 4. Attaches user info to request object for use in routes
 */
const protect = async (req, res, next) => {
  try {
    // Get token from HTTP-only cookie
    // We named it 'token' when we set it during login
    const token = req.cookies.token;

    // Check if token exists
    if (!token) {
      return res.status(401).json({ 
        message: 'Not authorized. No token provided.' 
      });
    }

    // Verify the token using our JWT secret
    // jwt.verify() will throw an error if token is invalid or expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user by ID from the decoded token
    // We exclude the password field for security
    const user = await User.findById(decoded.userId).select('-password');

    // Check if user still exists
    if (!user) {
      return res.status(401).json({ 
        message: 'User not found. Token invalid.' 
      });
    }

    // Attach user to request object
    // Now we can access req.user in any route that uses this middleware
    req.user = user;

    // Continue to the next middleware or route handler
    next();
  } catch (error) {
    // If token verification fails, return error
    return res.status(401).json({ 
      message: 'Not authorized. Token invalid or expired.' 
    });
  }
};

module.exports = protect;

