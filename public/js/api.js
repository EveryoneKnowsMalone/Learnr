/**
 * api.js
 * 
 * This file contains all API utility functions for communicating with the backend.
 * It handles HTTP requests, error handling, and cookie management.
 */

// Base URL for the API
// Automatically uses the same origin (works for both localhost and production)
// In development: http://localhost:5000/api
// In production: https://your-app.vercel.app/api
const API_BASE_URL = (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000') + '/api';

/**
 * Make an API request with automatic cookie handling
 * 
 * @param {string} endpoint - API endpoint (e.g., '/auth/login')
 * @param {object} options - Fetch options (method, body, etc.)
 * @returns {Promise} - Response data or error
 */
async function apiRequest(endpoint, options = {}) {
    try {
        // Default options
        const defaultOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include', // Important: include cookies
        };

        // Merge with provided options
        const finalOptions = {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers,
            },
        };

        // Make the request
        const response = await fetch(`${API_BASE_URL}${endpoint}`, finalOptions);

        // Parse JSON response
        const data = await response.json();

        // If response is not ok, throw error
        if (!response.ok) {
            throw new Error(data.message || 'An error occurred');
        }

        return data;
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

/**
 * Authentication API functions
 */
const authAPI = {
    /**
     * Register a new user
     */
    async register(userData) {
        return apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    },

    /**
     * Login user
     */
    async login(email, password) {
        return apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
    },

    /**
     * Logout user
     */
    async logout() {
        return apiRequest('/auth/logout', {
            method: 'POST',
        });
    },

    /**
     * Get current user
     */
    async getCurrentUser() {
        return apiRequest('/auth/me');
    },
};

/**
 * Courses API functions
 */
const coursesAPI = {
    /**
     * Get all courses
     */
    async getAllCourses() {
        return apiRequest('/courses');
    },

    /**
     * Get single course by ID
     */
    async getCourseById(courseId) {
        return apiRequest(`/courses/${courseId}`);
    },
};

/**
 * Admin API functions
 */
const adminAPI = {
    /**
     * Create a new course
     */
    async createCourse(courseData) {
        return apiRequest('/admin/courses', {
            method: 'POST',
            body: JSON.stringify(courseData),
        });
    },

    /**
     * Get all courses (admin view)
     */
    async getAllCourses() {
        return apiRequest('/admin/courses');
    },

    /**
     * Update a course
     */
    async updateCourse(courseId, courseData) {
        return apiRequest(`/admin/courses/${courseId}`, {
            method: 'PUT',
            body: JSON.stringify(courseData),
        });
    },

    /**
     * Delete a course
     */
    async deleteCourse(courseId) {
        return apiRequest(`/admin/courses/${courseId}`, {
            method: 'DELETE',
        });
    },

    /**
     * Add a lesson to a course
     */
    async addLesson(courseId, lessonData) {
        return apiRequest(`/admin/courses/${courseId}/lessons`, {
            method: 'POST',
            body: JSON.stringify(lessonData),
        });
    },

    /**
     * Update a lesson
     */
    async updateLesson(lessonId, lessonData) {
        return apiRequest(`/admin/lessons/${lessonId}`, {
            method: 'PUT',
            body: JSON.stringify(lessonData),
        });
    },

    /**
     * Delete a lesson
     */
    async deleteLesson(lessonId) {
        return apiRequest(`/admin/lessons/${lessonId}`, {
            method: 'DELETE',
        });
    },
};

/**
 * Payment API functions
 */
const paymentAPI = {
    /**
     * Initialize payment for a course
     */
    async initializePayment(courseId) {
        return apiRequest('/payments/initialize', {
            method: 'POST',
            body: JSON.stringify({ courseId }),
        });
    },

    /**
     * Verify payment
     */
    async verifyPayment(reference) {
        return apiRequest(`/payments/verify/${reference}`);
    },
};

/**
 * Progress API functions
 */
const progressAPI = {
    /**
     * Save progress for a lesson
     */
    async saveProgress(lessonId, watchedSeconds, completed = false) {
        return apiRequest('/progress', {
            method: 'POST',
            body: JSON.stringify({
                lessonId,
                watchedSeconds,
                completed,
            }),
        });
    },

    /**
     * Get progress for a lesson
     */
    async getLessonProgress(lessonId) {
        return apiRequest(`/progress/lesson/${lessonId}`);
    },

    /**
     * Get progress for all lessons in a course
     */
    async getCourseProgress(courseId) {
        return apiRequest(`/progress/course/${courseId}`);
    },
};

// Export all API functions
window.api = {
    auth: authAPI,
    courses: coursesAPI,
    admin: adminAPI,
    payment: paymentAPI,
    progress: progressAPI,
};

