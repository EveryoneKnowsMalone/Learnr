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
// Cache the connection to reuse in serverless environments (like Vercel)
let cachedConnection = null;

const connectDB = async () => {
  try {
    // If connection already exists (serverless), reuse it
    if (cachedConnection) {
      return cachedConnection;
    }

    // Get MongoDB connection string from environment variables
    // Format: mongodb://localhost:27017/forex_elearning
    // Or for MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/dbname
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/forex_elearning';

    // Connect to MongoDB
    // For serverless (Vercel), use connection options to handle cold starts
    const options = {
      bufferCommands: false, // Disable mongoose buffering
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    };

    const conn = await mongoose.connect(mongoURI, options);

    // Cache the connection for serverless environments
    cachedConnection = conn;

    // If connection is successful, log the host
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);
    
    return conn;
  } catch (error) {
    // If connection fails, log the error
    console.error('❌ Error connecting to MongoDB:', error.message);
    
    // Only exit if not in serverless environment
    if (process.env.VERCEL !== '1') {
      console.error('\n💡 Troubleshooting tips:');
      console.error('1. Check if MONGODB_URI is set in .env file');
      console.error('2. For MongoDB Atlas: Make sure your IP is whitelisted');
      console.error('3. For Local MongoDB: Make sure MongoDB service is running');
      console.error('4. Verify your connection string is correct\n');
      process.exit(1); // Exit with failure code
    }
    
    // In serverless, throw error but don't exit
    throw error;
  }
};

// Export the function so we can use it in server.js
module.exports = connectDB;

