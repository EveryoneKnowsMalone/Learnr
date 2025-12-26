/**
 * controllers/paymentController.js
 * 
 * This file handles Paystack payment integration.
 * Paystack is a popular payment gateway in Nigeria.
 */

// Import axios for making HTTP requests
const axios = require('axios');

// Import models
const User = require('../models/User');
const Course = require('../models/Course');

/**
 * Initialize Payment
 * 
 * Creates a payment transaction with Paystack
 * 
 * @param {String} email - User's email
 * @param {Number} amount - Amount in kobo (Naira * 100)
 * @param {String} reference - Unique transaction reference
 * @param {String} metadata - Additional data (courseId, userId)
 * @returns {Object} - Paystack response with authorization_url
 */
const initializePayment = async (email, amount, reference, metadata) => {
  try {
    // Paystack API endpoint
    const url = 'https://api.paystack.co/transaction/initialize';

    // Paystack secret key from environment variables
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey) {
      throw new Error('Paystack secret key not configured');
    }

    // Request headers
    const headers = {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json'
    };

    // Request body
    const data = {
      email,
      amount, // Amount in kobo (e.g., 5000 Naira = 500000 kobo)
      reference,
      callback_url: process.env.PAYSTACK_CALLBACK_URL || 'http://localhost:5000/api/payments/verify',
      metadata
    };

    // Make request to Paystack
    const response = await axios.post(url, data, { headers });

    return response.data;
  } catch (error) {
    console.error('Paystack initialization error:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Verify Payment
 * 
 * Verifies a payment transaction with Paystack
 * 
 * @param {String} reference - Transaction reference
 * @returns {Object} - Paystack response with transaction details
 */
const verifyPayment = async (reference) => {
  try {
    // Paystack API endpoint
    const url = `https://api.paystack.co/transaction/verify/${reference}`;

    // Paystack secret key
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey) {
      throw new Error('Paystack secret key not configured');
    }

    // Request headers
    const headers = {
      Authorization: `Bearer ${secretKey}`
    };

    // Make request to Paystack
    const response = await axios.get(url, { headers });

    return response.data;
  } catch (error) {
    console.error('Paystack verification error:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Generate unique reference
 * 
 * Creates a unique transaction reference for Paystack
 * 
 * @returns {String} - Unique reference string
 */
const generateReference = () => {
  // Generate a unique reference using timestamp and random string
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  return `REF_${timestamp}_${random}`.toUpperCase();
};

module.exports = {
  initializePayment,
  verifyPayment,
  generateReference
};

