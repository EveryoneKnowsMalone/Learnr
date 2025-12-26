/**
 * models/User.js
 * 
 * This file defines the User model (schema) for our database.
 * A model is like a blueprint that tells MongoDB what fields
 * each user document should have.
 */

// Import mongoose
const mongoose = require('mongoose');

// Import bcrypt for password hashing
const bcrypt = require('bcryptjs');

/**
 * User Schema
 * 
 * This defines the structure of a user document in MongoDB.
 * Think of it as a table structure in SQL databases.
 */
const userSchema = new mongoose.Schema({
  // User's full name
  name: {
    type: String,
    required: [true, 'Please provide a name'], // Required field with custom error message
    trim: true, // Remove whitespace from beginning and end
    maxlength: [50, 'Name cannot be more than 50 characters']
  },

  // User's email address
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true, // No two users can have the same email
    lowercase: true, // Convert to lowercase
    trim: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, // Email regex pattern
      'Please provide a valid email'
    ]
  },

  // User's password (will be hashed before saving)
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password in queries by default (security)
  },

  // User role: 'user' or 'admin'
  role: {
    type: String,
    enum: ['user', 'admin'], // Only allow these two values
    default: 'user' // Default role is 'user'
  },

  // Array of course IDs that the user has purchased
  purchasedCourses: [{
    type: mongoose.Schema.Types.ObjectId, // Reference to Course model
    ref: 'Course' // This tells Mongoose which model to use
  }],

  // Account creation date
  createdAt: {
    type: Date,
    default: Date.now // Automatically set to current date/time
  }
}, {
  // Schema options
  timestamps: true // Automatically add createdAt and updatedAt fields
});

/**
 * Pre-save Middleware
 * 
 * This runs BEFORE saving a user to the database.
 * We use it to hash the password before storing it.
 */
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  // This prevents re-hashing already hashed passwords
  if (!this.isModified('password')) {
    return next();
  }

  // Hash the password with bcrypt
  // 10 is the salt rounds (higher = more secure but slower)
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  
  next(); // Continue with saving
});

/**
 * Instance Method: comparePassword
 * 
 * This method allows us to compare a plain text password
 * with the hashed password stored in the database.
 * 
 * Usage: user.comparePassword('plainPassword')
 */
userSchema.methods.comparePassword = async function(enteredPassword) {
  // bcrypt.compare() returns true if passwords match, false otherwise
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create and export the User model
// 'User' is the model name, userSchema is the schema
const User = mongoose.model('User', userSchema);

module.exports = User;

