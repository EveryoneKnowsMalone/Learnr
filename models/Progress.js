/**
 * models/Progress.js
 * 
 * This file defines the Progress model.
 * Tracks how much of each lesson a user has watched.
 */

// Import mongoose
const mongoose = require('mongoose');

/**
 * Progress Schema
 * 
 * Tracks a user's progress on a specific lesson.
 * One Progress document per user per lesson.
 */
const progressSchema = new mongoose.Schema({
  // Reference to the user
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Progress must belong to a user']
  },

  // Reference to the lesson
  lessonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson',
    required: [true, 'Progress must belong to a lesson']
  },

  // Number of seconds the user has watched
  watchedSeconds: {
    type: Number,
    default: 0,
    min: [0, 'Watched seconds cannot be negative']
  },

  // Whether the user has completed the lesson
  completed: {
    type: Boolean,
    default: false
  },

  // Last updated timestamp
  lastWatched: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create a compound index to ensure one progress record per user per lesson
// This prevents duplicate progress records
progressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

// Create and export the Progress model
const Progress = mongoose.model('Progress', progressSchema);

module.exports = Progress;

