/**
 * auth.js
 * 
 * This file handles authentication state and user session management.
 * It checks if user is logged in and updates the UI accordingly.
 */

let currentUser = null;

/**
 * Check if user is authenticated
 */
async function checkAuth() {
    try {
        const response = await api.auth.getCurrentUser();
        currentUser = response.user;
        updateUIForAuth();
        return true;
    } catch (error) {
        currentUser = null;
        updateUIForAuth();
        return false;
    }
}

/**
 * Update UI based on authentication state
 */
function updateUIForAuth() {
    const userMenu = document.getElementById('userMenu');
    const adminMenu = document.getElementById('adminMenu');
    const authMenu = document.getElementById('authMenu');

    if (currentUser) {
        // User is logged in
        if (userMenu) userMenu.style.display = 'inline';
        if (authMenu) authMenu.style.display = 'none';

        // Show admin menu if user is admin
        if (currentUser.role === 'admin' && adminMenu) {
            adminMenu.style.display = 'inline';
        } else if (adminMenu) {
            adminMenu.style.display = 'none';
        }
    } else {
        // User is not logged in
        if (userMenu) userMenu.style.display = 'none';
        if (adminMenu) adminMenu.style.display = 'none';
        if (authMenu) authMenu.style.display = 'inline';
    }
}

/**
 * Logout user
 */
async function logout() {
    try {
        await api.auth.logout();
        currentUser = null;
        updateUIForAuth();
        // Redirect to home page
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
        alert('Error logging out. Please try again.');
    }
}

/**
 * Setup logout button if it exists
 */
function setupLogoutButton() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
}

/**
 * Initialize authentication check when page loads
 */
document.addEventListener('DOMContentLoaded', async () => {
    await checkAuth();
    setupLogoutButton();
});

// Export functions for use in other files
window.auth = {
    checkAuth,
    logout,
    getCurrentUser: () => currentUser,
    setCurrentUser: (user) => {
        currentUser = user;
        updateUIForAuth();
    },
};

