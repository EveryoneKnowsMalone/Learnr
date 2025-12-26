/**
 * models/Lesson.js
 * 
 * This file defines the Lesson model.
 * A lesson belongs to a course and contains video content.
 */

// Import mongoose
const mongoose = require('mongoose');

/**
 * Lesson Schema
 * 
 * Defines the structure of a lesson document in MongoDB.
 */
const lessonSchema = new mongoose.Schema({
  // Lesson title
  title: {
    type: String,
    required: [true, 'Please provide a lesson title'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },

  // URL to the video file
  // This could be a YouTube URL, Vimeo URL, or direct video file URL
  videoUrl: {
    type: String,
    required: [true, 'Please provide a video URL'],
    trim: true
  },

  // Duration of the video in seconds
  duration: {
    type: Number,
    required: [true, 'Please provide video duration'],
    min: [0, 'Duration cannot be negative']
  },

  // Lesson description (optional)
  description: {
    type: String,
    trim: true,
    default: ''
  },

  // Order/position of this lesson within the course
  // Lower numbers appear first
  order: {
    type: Number,
    default: 0
  },

  // Reference to the course this lesson belongs to
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Lesson must belong to a course']
  },

  // Lesson creation date
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create and export the Lesson model
const Lesson = mongoose.model('Lesson', lessonSchema);

module.exports = Lesson;

