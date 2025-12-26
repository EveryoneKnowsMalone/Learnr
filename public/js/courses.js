/**
 * courses.js
 * 
 * Handles course listing and display
 */

document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication first
    const isAuthenticated = await window.auth.checkAuth();

    if (!isAuthenticated) {
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
        return;
    }

    loadCourses();
});

/**
 * Load and display all courses
 */
async function loadCourses() {
    const loadingMessage = document.getElementById('loadingMessage');
    const errorMessage = document.getElementById('errorMessage');
    const coursesGrid = document.getElementById('coursesGrid');

    try {
        loadingMessage.style.display = 'block';
        errorMessage.style.display = 'none';
        coursesGrid.innerHTML = '';

        // Fetch courses from API
        const response = await api.courses.getAllCourses();

        loadingMessage.style.display = 'none';

        if (response.courses && response.courses.length > 0) {
            // Display courses
            response.courses.forEach(course => {
                const courseCard = createCourseCard(course);
                coursesGrid.appendChild(courseCard);
            });
        } else {
            coursesGrid.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">No courses available yet.</p>';
        }
    } catch (error) {
        loadingMessage.style.display = 'none';
        errorMessage.textContent = error.message || 'Failed to load courses. Please try again.';
        errorMessage.style.display = 'block';
        console.error('Error loading courses:', error);
    }
}

/**
 * Create a course card element
 */
function createCourseCard(course) {
    const card = document.createElement('div');
    card.className = 'course-card';
    card.onclick = () => {
        window.location.href = `course-detail.html?id=${course._id}`;
    };

    const price = course.isPaid ? `₦${course.price.toLocaleString()}` : 'Free';
    const badgeClass = course.isPaid ? 'badge-paid' : 'badge-free';
    const badgeText = course.isPaid ? 'Paid' : 'Free';
    const priceClass = course.isPaid ? '' : 'free';

    // Check if user has purchased (if course is paid)
    const hasAccess = course.hasAccess || !course.isPaid;
    if (hasAccess && course.isPaid) {
        badgeText = 'Purchased';
        badgeClass = 'badge-purchased';
    }

    card.innerHTML = `
        <div class="course-thumbnail">
            ${course.thumbnail ? `<img src="${course.thumbnail}" alt="${course.title}">` : '📚'}
        </div>
        <div class="course-content">
            <h3 class="course-title">${course.title}</h3>
            <p class="course-description">${course.description || 'No description available.'}</p>
            <div class="course-meta">
                <span class="course-price ${priceClass}">${price}</span>
                <span class="course-badge ${badgeClass}">${badgeText}</span>
            </div>
            ${course.lessons ? `<p style="margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.875rem;">${course.lessons.length} lesson${course.lessons.length !== 1 ? 's' : ''}</p>` : ''}
        </div>
    `;

    return card;
}

