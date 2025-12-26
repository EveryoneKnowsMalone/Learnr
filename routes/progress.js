/**
 * routes/progress.js
 * 
 * This file contains routes for tracking video progress.
 * - POST /api/progress - Save/update progress for a lesson
 * - GET /api/progress/lesson/:lessonId - Get progress for a specific lesson
 * - GET /api/progress/course/:courseId - Get progress for all lessons in a course
 */

// Import Express Router
const express = require('express');

// Import models
const Progress = require('../models/Progress');
const Lesson = require('../models/Lesson');
const Course = require('../models/Course');

// Import middleware
const protect = require('../middleware/auth');

// Create router instance
const router = express.Router();

/**
 * POST /api/progress
 * 
 * Save or update progress for a lesson
 * 
 * Request body:
 * {
 *   "lessonId": "lesson_id_here",
 *   "watchedSeconds": 120,
 *   "completed": false
 * }
 */
router.post('/', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { lessonId, watchedSeconds, completed } = req.body;

    // Validation
    if (!lessonId) {
      return res.status(400).json({ 
        message: 'Please provide a lesson ID' 
      });
    }

    // Check if lesson exists
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ 
        message: 'Lesson not found' 
      });
    }

    // Validate watchedSeconds doesn't exceed lesson duration
    const finalWatchedSeconds = Math.min(
      watchedSeconds || 0,
      lesson.duration
    );

    // Check if progress already exists
    let progress = await Progress.findOne({ userId, lessonId });

    if (progress) {
      // Update existing progress
      progress.watchedSeconds = finalWatchedSeconds;
      progress.completed = completed !== undefined ? completed : (finalWatchedSeconds >= lesson.duration * 0.9); // 90% watched = completed
      progress.lastWatched = new Date();
      await progress.save();
    } else {
      // Create new progress
      progress = await Progress.create({
        userId,
        lessonId,
        watchedSeconds: finalWatchedSeconds,
        completed: completed !== undefined ? completed : (finalWatchedSeconds >= lesson.duration * 0.9),
        lastWatched: new Date()
      });
    }

    res.status(200).json({
      success: true,
      message: 'Progress saved successfully',
      progress
    });
  } catch (error) {
    console.error('Save progress error:', error);
    res.status(500).json({ 
      message: 'Error saving progress', 
      error: error.message 
    });
  }
});

/**
 * GET /api/progress/lesson/:lessonId
 * 
 * Get progress for a specific lesson
 */
router.get('/lesson/:lessonId', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { lessonId } = req.params;

    // Find progress for this user and lesson
    const progress = await Progress.findOne({ userId, lessonId })
      .populate('lessonId', 'title duration');

    if (!progress) {
      // Return default progress if none exists
      return res.status(200).json({
        success: true,
        progress: {
          watchedSeconds: 0,
          completed: false,
          lessonId: lessonId
        }
      });
    }

    res.status(200).json({
      success: true,
      progress
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ 
      message: 'Error fetching progress', 
      error: error.message 
    });
  }
});

/**
 * GET /api/progress/course/:courseId
 * 
 * Get progress for all lessons in a course
 */
router.get('/course/:courseId', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { courseId } = req.params;

    // Find the course
    const course = await Course.findById(courseId).populate('lessons');
    if (!course) {
      return res.status(404).json({ 
        message: 'Course not found' 
      });
    }

    // Get all progress records for this user and course lessons
    const progressRecords = await Progress.find({
      userId,
      lessonId: { $in: course.lessons.map(lesson => lesson._id) }
    });

    // Create a map of lessonId to progress for easy lookup
    const progressMap = {};
    progressRecords.forEach(progress => {
      progressMap[progress.lessonId.toString()] = progress;
    });

    // Combine lessons with their progress
    const lessonsWithProgress = course.lessons.map(lesson => {
      const progress = progressMap[lesson._id.toString()];
      return {
        lesson: {
          id: lesson._id,
          title: lesson.title,
          duration: lesson.duration,
          videoUrl: lesson.videoUrl,
          order: lesson.order
        },
        progress: progress ? {
          watchedSeconds: progress.watchedSeconds,
          completed: progress.completed,
          lastWatched: progress.lastWatched
        } : {
          watchedSeconds: 0,
          completed: false,
          lastWatched: null
        }
      };
    });

    // Calculate overall course progress
    const totalLessons = course.lessons.length;
    const completedLessons = progressRecords.filter(p => p.completed).length;
    const overallProgress = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

    res.status(200).json({
      success: true,
      course: {
        id: course._id,
        title: course.title
      },
      overallProgress: Math.round(overallProgress),
      completedLessons,
      totalLessons,
      lessons: lessonsWithProgress
    });
  } catch (error) {
    console.error('Get course progress error:', error);
    res.status(500).json({ 
      message: 'Error fetching course progress', 
      error: error.message 
    });
  }
});

// Export the router
module.exports = router;

