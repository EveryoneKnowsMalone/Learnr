/**
 * routes/admin.js
 * 
 * This file contains admin-only routes for managing courses and lessons.
 * All routes require both authentication (protect) and admin role (admin middleware).
 * 
 * Course Management:
 * - POST /api/admin/courses - Create a new course
 * - PUT /api/admin/courses/:id - Update a course
 * - DELETE /api/admin/courses/:id - Delete a course
 * - GET /api/admin/courses - Get all courses (admin view)
 * 
 * Lesson Management:
 * - POST /api/admin/courses/:courseId/lessons - Add a lesson to a course
 * - PUT /api/admin/lessons/:id - Update a lesson
 * - DELETE /api/admin/lessons/:id - Delete a lesson
 */

// Import Express Router
const express = require('express');

// Import models
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');

// Import middleware
const protect = require('../middleware/auth');
const admin = require('../middleware/admin');

// Create router instance
const router = express.Router();

// ============================================
// COURSE MANAGEMENT ROUTES
// ============================================

/**
 * POST /api/admin/courses
 * 
 * Create a new course
 * 
 * Request body:
 * {
 *   "title": "Forex Basics",
 *   "description": "Learn the fundamentals of forex trading",
 *   "isPaid": true,
 *   "price": 5000,
 *   "category": "Basics",
 *   "thumbnail": "https://example.com/image.jpg"
 * }
 */
router.post('/courses', protect, admin, async (req, res) => {
  try {
    const { title, description, isPaid, price, category, thumbnail } = req.body;

    // Validation
    if (!title || !description) {
      return res.status(400).json({ 
        message: 'Please provide title and description' 
      });
    }

    // Create new course
    const course = await Course.create({
      title,
      description,
      isPaid: isPaid || false,
      price: isPaid ? (price || 0) : 0,
      category: category || 'General',
      thumbnail: thumbnail || ''
    });

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      course
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ 
      message: 'Error creating course', 
      error: error.message 
    });
  }
});

/**
 * GET /api/admin/courses
 * 
 * Get all courses (admin view - includes all courses regardless of payment status)
 */
router.get('/courses', protect, admin, async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('lessons', 'title duration order')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      courses
    });
  } catch (error) {
    console.error('Get all courses error:', error);
    res.status(500).json({ 
      message: 'Error fetching courses', 
      error: error.message 
    });
  }
});

/**
 * PUT /api/admin/courses/:id
 * 
 * Update a course
 */
router.put('/courses/:id', protect, admin, async (req, res) => {
  try {
    const courseId = req.params.id;
    const { title, description, isPaid, price, category, thumbnail } = req.body;

    // Find and update course
    const course = await Course.findByIdAndUpdate(
      courseId,
      {
        title,
        description,
        isPaid,
        price,
        category,
        thumbnail
      },
      {
        new: true, // Return updated document
        runValidators: true // Run schema validators
      }
    );

    if (!course) {
      return res.status(404).json({ 
        message: 'Course not found' 
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      course
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ 
      message: 'Error updating course', 
      error: error.message 
    });
  }
});

/**
 * DELETE /api/admin/courses/:id
 * 
 * Delete a course and all its lessons
 */
router.delete('/courses/:id', protect, admin, async (req, res) => {
  try {
    const courseId = req.params.id;

    // Find the course
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ 
        message: 'Course not found' 
      });
    }

    // Delete all lessons associated with this course
    await Lesson.deleteMany({ course: courseId });

    // Delete the course
    await Course.findByIdAndDelete(courseId);

    res.status(200).json({
      success: true,
      message: 'Course and all its lessons deleted successfully'
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ 
      message: 'Error deleting course', 
      error: error.message 
    });
  }
});

// ============================================
// LESSON MANAGEMENT ROUTES
// ============================================

/**
 * POST /api/admin/courses/:courseId/lessons
 * 
 * Add a new lesson to a course
 * 
 * Request body:
 * {
 *   "title": "Introduction to Forex",
 *   "videoUrl": "https://youtube.com/watch?v=...",
 *   "duration": 600,
 *   "description": "Learn the basics",
 *   "order": 1
 * }
 */
router.post('/courses/:courseId/lessons', protect, admin, async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const { title, videoUrl, duration, description, order } = req.body;

    // Validation
    if (!title || !videoUrl || !duration) {
      return res.status(400).json({ 
        message: 'Please provide title, videoUrl, and duration' 
      });
    }

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ 
        message: 'Course not found' 
      });
    }

    // Create new lesson
    const lesson = await Lesson.create({
      title,
      videoUrl,
      duration,
      description: description || '',
      order: order || 0,
      course: courseId
    });

    // Add lesson to course's lessons array
    course.lessons.push(lesson._id);
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Lesson added successfully',
      lesson
    });
  } catch (error) {
    console.error('Create lesson error:', error);
    res.status(500).json({ 
      message: 'Error creating lesson', 
      error: error.message 
    });
  }
});

/**
 * PUT /api/admin/lessons/:id
 * 
 * Update a lesson
 */
router.put('/lessons/:id', protect, admin, async (req, res) => {
  try {
    const lessonId = req.params.id;
    const { title, videoUrl, duration, description, order } = req.body;

    // Find and update lesson
    const lesson = await Lesson.findByIdAndUpdate(
      lessonId,
      {
        title,
        videoUrl,
        duration,
        description,
        order
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!lesson) {
      return res.status(404).json({ 
        message: 'Lesson not found' 
      });
    }

    res.status(200).json({
      success: true,
      message: 'Lesson updated successfully',
      lesson
    });
  } catch (error) {
    console.error('Update lesson error:', error);
    res.status(500).json({ 
      message: 'Error updating lesson', 
      error: error.message 
    });
  }
});

/**
 * DELETE /api/admin/lessons/:id
 * 
 * Delete a lesson
 */
router.delete('/lessons/:id', protect, admin, async (req, res) => {
  try {
    const lessonId = req.params.id;

    // Find the lesson
    const lesson = await Lesson.findById(lessonId);

    if (!lesson) {
      return res.status(404).json({ 
        message: 'Lesson not found' 
      });
    }

    // Remove lesson from course's lessons array
    await Course.findByIdAndUpdate(
      lesson.course,
      { $pull: { lessons: lessonId } } // Remove lesson ID from array
    );

    // Delete the lesson
    await Lesson.findByIdAndDelete(lessonId);

    res.status(200).json({
      success: true,
      message: 'Lesson deleted successfully'
    });
  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({ 
      message: 'Error deleting lesson', 
      error: error.message 
    });
  }
});

// Export the router
module.exports = router;

