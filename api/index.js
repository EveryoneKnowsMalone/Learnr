/**
 * api/index.js
 * 
 * Vercel serverless function entry point
 * This file wraps the Express app for Vercel deployment
 */

// Set Vercel environment flag
process.env.VERCEL = '1';

// Import the Express app from server.js
// The server.js file exports the app instead of starting a server when VERCEL=1
const app = require('../server');

// Export the app for Vercel
// Vercel will handle the serverless function execution
module.exports = app;

