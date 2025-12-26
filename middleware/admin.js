/**
 * middleware/admin.js
 * 
 * This middleware checks if the authenticated user is an admin.
 * It should be used AFTER the protect middleware.
 * 
 * Usage: router.get('/admin-route', protect, admin, (req, res) => {...})
 */

/**
 * admin Middleware
 * 
 * Checks if the user (from req.user set by protect middleware) is an admin.
 */
const admin = (req, res, next) => {
  // Check if user exists and has admin role
  if (req.user && req.user.role === 'admin') {
    // User is admin, allow access
    next();
  } else {
    // User is not admin, deny access
    return res.status(403).json({ 
      message: 'Access denied. Admin privileges required.' 
    });
  }
};

module.exports = admin;

