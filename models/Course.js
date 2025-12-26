/**
 * models/Course.js
 * 
 * This file defines the Course model.
 * A course contains multiple lessons and can be free or paid.
 */

// Import mongoose
const mongoose = require('mongoose');

/**
 * Course Schema
 * 
 * Defines the structure of a course document in MongoDB.
 */
const courseSchema = new mongoose.Schema({
  // Course title
  title: {
    type: String,
    required: [true, 'Please provide a course title'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },

  // Course description
  description: {
    type: String,
    required: [true, 'Please provide a course description'],
    trim: true
  },

  // Whether the course is paid or free
  isPaid: {
    type: Boolean,
    default: false // Default to free course
  },

  // Price in Naira (only relevant if isPaid is true)
  price: {
    type: Number,
    default: 0,
    min: [0, 'Price cannot be negative'],
    // Validate: if isPaid is true, price must be greater than 0
    validate: {
      validator: function(value) {
        // If course is paid, price must be > 0
        if (this.isPaid && value <= 0) {
          return false;
        }
        return true;
      },
      message: 'Paid courses must have a price greater than 0'
    }
  },

  // Array of lesson IDs that belong to this course
  lessons: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson' // Reference to Lesson model
  }],

  // Course thumbnail/image URL (optional)
  thumbnail: {
    type: String,
    default: ''
  },

  // Course category (e.g., "Forex Basics", "Advanced Trading")
  category: {
    type: String,
    trim: true,
    default: 'General'
  },

  // Course creation date
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true // Automatically add createdAt and updatedAt
});

// Create and export the Course model
const Course = mongoose.model('Course', courseSchema);

module.exports = Course;

