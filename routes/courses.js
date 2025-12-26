/**
 * routes/courses.js
 * 
 * This file contains routes for viewing courses.
 * - GET /api/courses - Get all courses (free + purchased)
 * - GET /api/courses/:id - Get single course with lessons
 */

// Import Express Router
const express = require('express');

// Import models
const Course = require('../models/Course');
const User = require('../models/User');

// Import middleware
const protect = require('../middleware/auth');

// Create router instance
const router = express.Router();

/**
 * GET /api/courses
 * 
 * Get all courses that the user can access:
 * - All free courses
 * - All paid courses that the user has purchased
 * 
 * This is a protected route (requires authentication)
 */
router.get('/', protect, async (req, res) => {
  try {
    // Get current user's purchased course IDs
    const purchasedCourseIds = req.user.purchasedCourses || [];

    // Find all courses that are either:
    // 1. Free (isPaid: false), OR
    // 2. Paid courses that the user has purchased
    const courses = await Course.find({
      $or: [
        { isPaid: false }, // Free courses
        { _id: { $in: purchasedCourseIds } } // User's purchased courses
      ]
    })
    .populate('lessons', 'title duration order') // Populate lessons with selected fields
    .sort({ createdAt: -1 }); // Sort by newest first

    // Add a flag to each course indicating if user has access
    const coursesWithAccess = courses.map(course => {
      const courseObj = course.toObject();
      courseObj.hasAccess = !course.isPaid || purchasedCourseIds.includes(course._id.toString());
      return courseObj;
    });

    res.status(200).json({
      success: true,
      count: coursesWithAccess.length,
      courses: coursesWithAccess
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ 
      message: 'Error fetching courses', 
      error: error.message 
    });
  }
});

/**
 * GET /api/courses/:id
 * 
 * Get a single course with all its lessons
 * 
 * This is a protected route (requires authentication)
 */
router.get('/:id', protect, async (req, res) => {
  try {
    const courseId = req.params.id;

    // Find the course
    const course = await Course.findById(courseId)
      .populate({
        path: 'lessons',
        select: 'title videoUrl duration description order',
        options: { sort: { order: 1 } } // Sort lessons by order
      });

    // Check if course exists
    if (!course) {
      return res.status(404).json({ 
        message: 'Course not found' 
      });
    }

    // Check if user has access to this course
    const purchasedCourseIds = req.user.purchasedCourses || [];
    const hasAccess = !course.isPaid || purchasedCourseIds.includes(courseId);

    if (!hasAccess) {
      return res.status(403).json({ 
        message: 'You do not have access to this course. Please purchase it first.' 
      });
    }

    res.status(200).json({
      success: true,
      course: {
        ...course.toObject(),
        hasAccess: true
      }
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ 
      message: 'Error fetching course', 
      error: error.message 
    });
  }
});

// Export the router
module.exports = router;

