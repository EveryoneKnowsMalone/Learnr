/**
 * dashboard.js
 * 
 * Handles user dashboard with stats and purchased courses
 */

document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication
    const isAuthenticated = await window.auth.checkAuth();
    if (!isAuthenticated) {
        window.location.href = 'login.html';
        return;
    }

    await loadDashboard();
});

/**
 * Load dashboard data
 */
async function loadDashboard() {
    const loadingMessage = document.getElementById('loadingMessage');
    const errorMessage = document.getElementById('errorMessage');
    const statsGrid = document.getElementById('statsGrid');
    const myCourses = document.getElementById('myCourses');

    try {
        loadingMessage.style.display = 'block';
        errorMessage.style.display = 'none';

        // Get user's courses
        const response = await api.courses.getAllCourses();
        const userCourses = response.courses || [];

        // Filter to only purchased/accessible courses
        const purchasedCourses = userCourses.filter(course => course.hasAccess);

        // Calculate stats
        let totalCompletedLessons = 0;
        let totalLessons = 0;

        // Get progress for each course
        for (const course of purchasedCourses) {
            try {
                const progressResponse = await api.progress.getCourseProgress(course._id);
                if (progressResponse) {
                    totalCompletedLessons += progressResponse.completedLessons || 0;
                    totalLessons += progressResponse.totalLessons || 0;
                }
            } catch (error) {
                // Course might not have lessons yet
                console.error('Error loading progress for course:', course._id);
            }
        }

        // Display stats
        document.getElementById('totalCourses').textContent = purchasedCourses.length;
        document.getElementById('completedLessons').textContent = totalCompletedLessons;
        
        const overallProgress = totalLessons > 0 
            ? Math.round((totalCompletedLessons / totalLessons) * 100) 
            : 0;
        document.getElementById('totalProgress').textContent = `${overallProgress}%`;

        statsGrid.style.display = 'grid';
        loadingMessage.style.display = 'none';

        // Display courses
        if (purchasedCourses.length > 0) {
            displayCourses(purchasedCourses);
            myCourses.style.display = 'block';
        } else {
            myCourses.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">You haven\'t purchased any courses yet. <a href="courses.html">Browse courses</a></p>';
            myCourses.style.display = 'block';
        }
    } catch (error) {
        loadingMessage.style.display = 'none';
        errorMessage.textContent = error.message || 'Failed to load dashboard. Please try again.';
        errorMessage.style.display = 'block';
        console.error('Error loading dashboard:', error);
    }
}

/**
 * Display courses
 */
function displayCourses(courses) {
    const container = document.getElementById('coursesContainer');
    container.innerHTML = '';

    courses.forEach(course => {
        const courseCard = createCourseCard(course);
        container.appendChild(courseCard);
    });
}

/**
 * Create course card element
 */
function createCourseCard(course) {
    const card = document.createElement('div');
    card.className = 'course-card';
    card.onclick = () => {
        window.location.href = `course-detail.html?id=${course._id}`;
    };

    card.innerHTML = `
        <div class="course-thumbnail">
            ${course.thumbnail ? `<img src="${course.thumbnail}" alt="${course.title}">` : '📚'}
        </div>
        <div class="course-content">
            <h3 class="course-title">${course.title}</h3>
            <p class="course-description">${course.description || 'No description available.'}</p>
            <div class="course-meta">
                <span class="course-badge badge-purchased">Purchased</span>
            </div>
            ${course.lessons ? `<p style="margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.875rem;">${course.lessons.length} lesson${course.lessons.length !== 1 ? 's' : ''}</p>` : ''}
        </div>
    `;

    return card;
}

