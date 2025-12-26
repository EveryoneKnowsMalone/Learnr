/**
 * routes/payments.js
 * 
 * This file contains routes for Paystack payment integration.
 * - POST /api/payments/initialize - Initialize a payment
 * - GET /api/payments/verify/:reference - Verify a payment
 */

// Import Express Router
const express = require('express');

// Import models
const User = require('../models/User');
const Course = require('../models/Course');

// Import middleware
const protect = require('../middleware/auth');

// Import payment controller
const { initializePayment, verifyPayment, generateReference } = require('../controllers/paymentController');

// Create router instance
const router = express.Router();

/**
 * POST /api/payments/initialize
 * 
 * Initialize a payment for a course
 * 
 * Request body:
 * {
 *   "courseId": "course_id_here"
 * }
 */
router.post('/initialize', protect, async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user._id;

    // Validation
    if (!courseId) {
      return res.status(400).json({ 
        message: 'Please provide a course ID' 
      });
    }

    // Find the course
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ 
        message: 'Course not found' 
      });
    }

    // Check if course is paid
    if (!course.isPaid) {
      return res.status(400).json({ 
        message: 'This course is free. No payment required.' 
      });
    }

    // Check if user already purchased this course
    const user = await User.findById(userId);
    if (user.purchasedCourses.includes(courseId)) {
      return res.status(400).json({ 
        message: 'You have already purchased this course' 
      });
    }

    // Generate unique reference
    const reference = generateReference();

    // Convert price from Naira to kobo (Paystack uses kobo)
    const amountInKobo = course.price * 100;

    // Initialize payment with Paystack
    const paymentData = await initializePayment(
      user.email,
      amountInKobo,
      reference,
      {
        courseId: courseId.toString(),
        userId: userId.toString(),
        courseTitle: course.title
      }
    );

    // Return payment authorization URL
    res.status(200).json({
      success: true,
      message: 'Payment initialized successfully',
      authorization_url: paymentData.data.authorization_url,
      access_code: paymentData.data.access_code,
      reference: paymentData.data.reference
    });
  } catch (error) {
    console.error('Initialize payment error:', error);
    res.status(500).json({ 
      message: 'Error initializing payment', 
      error: error.message 
    });
  }
});

/**
 * GET /api/payments/verify/:reference
 * 
 * Verify a payment transaction
 * This endpoint is called by Paystack after payment (webhook or redirect)
 * 
 * URL params:
 * - reference: Transaction reference from Paystack
 */
router.get('/verify/:reference', protect, async (req, res) => {
  try {
    const { reference } = req.params;
    const userId = req.user._id;

    // Verify payment with Paystack
    const verification = await verifyPayment(reference);

    // Check if payment was successful
    if (verification.data.status !== 'success') {
      return res.status(400).json({ 
        message: 'Payment not successful',
        status: verification.data.status
      });
    }

    // Extract course ID from metadata
    const courseId = verification.data.metadata?.courseId;

    if (!courseId) {
      return res.status(400).json({ 
        message: 'Course ID not found in payment metadata' 
      });
    }

    // Verify the course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ 
        message: 'Course not found' 
      });
    }

    // Add course to user's purchasedCourses array
    const user = await User.findById(userId);

    // Check if already purchased (avoid duplicates)
    if (!user.purchasedCourses.includes(courseId)) {
      user.purchasedCourses.push(courseId);
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully. Course added to your account.',
      course: {
        id: course._id,
        title: course.title
      },
      transaction: {
        reference: verification.data.reference,
        amount: verification.data.amount / 100, // Convert from kobo to Naira
        status: verification.data.status
      }
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ 
      message: 'Error verifying payment', 
      error: error.message 
    });
  }
});

/**
 * POST /api/payments/webhook
 * 
 * Paystack webhook endpoint
 * Paystack will call this endpoint when payment status changes
 * This is more reliable than the redirect callback
 * 
 * Note: In production, you should verify the webhook signature from Paystack
 */
router.post('/webhook', async (req, res) => {
  try {
    const event = req.body;

    // Paystack sends different event types
    // We're interested in 'charge.success' event
    if (event.event === 'charge.success') {
      const { reference, metadata } = event.data;

      // Verify payment
      const verification = await verifyPayment(reference);

      if (verification.data.status === 'success') {
        const courseId = metadata?.courseId || verification.data.metadata?.courseId;
        const userId = metadata?.userId || verification.data.metadata?.userId;

        if (courseId && userId) {
          // Add course to user's purchasedCourses
          const user = await User.findById(userId);
          if (user && !user.purchasedCourses.includes(courseId)) {
            user.purchasedCourses.push(courseId);
            await user.save();
          }
        }
      }
    }

    // Always return 200 to acknowledge receipt
    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    // Still return 200 to prevent Paystack from retrying
    res.status(200).json({ received: true, error: error.message });
  }
});

// Export the router
module.exports = router;

