/**
 * config/db.js
 * 
 * This file handles the connection to MongoDB database.
 * We use Mongoose, which is a library that makes working with MongoDB easier.
 */

// Import mongoose library
const mongoose = require('mongoose');

/**
 * connectDB function
 * 
 * This function connects our application to MongoDB.
 * It reads the connection string from environment variables.
 */
const connectDB = async () => {
  try {
    // Get MongoDB connection string from environment variables
    // Format: mongodb://localhost:27017/forex_elearning
    // Or for MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/dbname
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/forex_elearning';

    // Connect to MongoDB
    // mongoose.connect() returns a promise, so we use await
    const conn = await mongoose.connect(mongoURI);

    // If connection is successful, log the host
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);
  } catch (error) {
    // If connection fails, log the error and exit the application
    console.error('❌ Error connecting to MongoDB:', error.message);
    console.error('\n💡 Troubleshooting tips:');
    console.error('1. Check if MONGODB_URI is set in .env file');
    console.error('2. For MongoDB Atlas: Make sure your IP is whitelisted');
    console.error('3. For Local MongoDB: Make sure MongoDB service is running');
    console.error('4. Verify your connection string is correct\n');
    process.exit(1); // Exit with failure code
  }
};

// Export the function so we can use it in server.js
module.exports = connectDB;

