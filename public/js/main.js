/**
 * main.js
 * 
 * Main JavaScript for index.html
 * Handles general page functionality
 */

document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication status (for navigation)
    await window.auth.checkAuth();
});

