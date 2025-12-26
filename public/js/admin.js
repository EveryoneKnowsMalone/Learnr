/**
 * admin.js
 * 
 * Handles admin dashboard for managing courses and lessons
 */

let editingCourseId = null;
let editingLessonId = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication and admin role
    const isAuthenticated = await window.auth.checkAuth();
    if (!isAuthenticated) {
        window.location.href = 'login.html';
        return;
    }

    const currentUser = window.auth.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        alert('Access denied. Admin privileges required.');
        window.location.href = 'courses.html';
        return;
    }

    // Load courses
    await loadCourses();

    // Setup course form
    document.getElementById('courseForm').addEventListener('submit', handleCourseSubmit);
});

/**
 * Load all courses
 */
async function loadCourses() {
    const loadingMessage = document.getElementById('loadingMessage');
    const errorMessage = document.getElementById('errorMessage');
    const coursesList = document.getElementById('coursesList');

    try {
        loadingMessage.style.display = 'block';
        errorMessage.style.display = 'none';

        const response = await api.admin.getAllCourses();
        const courses = response.courses || [];

        loadingMessage.style.display = 'none';

        if (courses.length > 0) {
            displayCourses(courses);
            coursesList.style.display = 'block';
        } else {
            coursesList.innerHTML = '<p>No courses yet. Create your first course!</p>';
            coursesList.style.display = 'block';
        }
    } catch (error) {
        loadingMessage.style.display = 'none';
        showError(error.message || 'Failed to load courses.');
        console.error('Error loading courses:', error);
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
 * Create course card for admin view
 */
function createCourseCard(course) {
    const card = document.createElement('div');
    card.className = 'admin-card';
    card.style.marginTop = '1rem';

    const lessonsCount = course.lessons ? course.lessons.length : 0;

    card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
            <div>
                <h3>${course.title}</h3>
                <p style="color: var(--text-secondary); margin: 0.5rem 0;">${course.description || 'No description'}</p>
                <div style="display: flex; gap: 1rem; margin-top: 0.5rem;">
                    <span class="course-badge ${course.isPaid ? 'badge-paid' : 'badge-free'}">
                        ${course.isPaid ? `Paid - ₦${course.price.toLocaleString()}` : 'Free'}
                    </span>
                    <span style="color: var(--text-secondary);">${lessonsCount} lesson${lessonsCount !== 1 ? 's' : ''}</span>
                </div>
            </div>
            <div class="action-buttons">
                <button class="btn btn-primary btn-small" onclick="editCourse('${course._id}')">Edit</button>
                <button class="btn btn-primary btn-small" onclick="manageLessons('${course._id}')">Lessons</button>
                <button class="btn btn-danger btn-small" onclick="deleteCourse('${course._id}')">Delete</button>
            </div>
        </div>
    `;

    return card;
}

/**
 * Show create course form
 */
function showCreateCourseForm() {
    editingCourseId = null;
    document.getElementById('courseForm').reset();
    document.getElementById('createCourseForm').style.display = 'block';
    togglePriceField();
    document.getElementById('courseForm').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Hide create course form
 */
function hideCreateCourseForm() {
    document.getElementById('createCourseForm').style.display = 'none';
    editingCourseId = null;
}

/**
 * Toggle price field based on course type
 */
function togglePriceField() {
    const isPaid = document.getElementById('courseIsPaid').value === 'true';
    const priceGroup = document.getElementById('priceGroup');
    priceGroup.style.display = isPaid ? 'block' : 'none';
    if (isPaid) {
        document.getElementById('coursePrice').required = true;
    } else {
        document.getElementById('coursePrice').required = false;
    }
}

/**
 * Handle course form submission
 */
async function handleCourseSubmit(e) {
    e.preventDefault();

    const courseData = {
        title: document.getElementById('courseTitle').value.trim(),
        description: document.getElementById('courseDescription').value.trim(),
        isPaid: document.getElementById('courseIsPaid').value === 'true',
        price: document.getElementById('coursePrice').value ? parseFloat(document.getElementById('coursePrice').value) : 0,
        category: document.getElementById('courseCategory').value.trim() || 'General',
        thumbnail: document.getElementById('courseThumbnail').value.trim() || '',
    };

    try {
        if (editingCourseId) {
            // Update existing course
            await api.admin.updateCourse(editingCourseId, courseData);
            showSuccess('Course updated successfully!');
        } else {
            // Create new course
            await api.admin.createCourse(courseData);
            showSuccess('Course created successfully!');
        }

        hideCreateCourseForm();
        await loadCourses();
    } catch (error) {
        showError(error.message || 'Failed to save course.');
        console.error('Error saving course:', error);
    }
}

/**
 * Edit course
 */
async function editCourse(courseId) {
    try {
        const response = await api.courses.getCourseById(courseId);
        const course = response.course;

        editingCourseId = courseId;
        document.getElementById('courseTitle').value = course.title;
        document.getElementById('courseDescription').value = course.description || '';
        document.getElementById('courseIsPaid').value = course.isPaid ? 'true' : 'false';
        document.getElementById('coursePrice').value = course.price || 0;
        document.getElementById('courseCategory').value = course.category || 'General';
        document.getElementById('courseThumbnail').value = course.thumbnail || '';

        togglePriceField();
        document.getElementById('createCourseForm').style.display = 'block';
        document.getElementById('createCourseForm').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        showError(error.message || 'Failed to load course.');
        console.error('Error loading course:', error);
    }
}

/**
 * Delete course
 */
async function deleteCourse(courseId) {
    if (!confirm('Are you sure you want to delete this course? This will also delete all lessons in this course.')) {
        return;
    }

    try {
        await api.admin.deleteCourse(courseId);
        showSuccess('Course deleted successfully!');
        await loadCourses();
    } catch (error) {
        showError(error.message || 'Failed to delete course.');
        console.error('Error deleting course:', error);
    }
}

/**
 * Manage lessons for a course
 */
async function manageLessons(courseId) {
    // Store course ID in sessionStorage for lesson management page
    sessionStorage.setItem('manageCourseId', courseId);
    window.location.href = `manage-lessons.html?courseId=${courseId}`;
}

/**
 * Show error message
 */
function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

/**
 * Show success message
 */
function showSuccess(message) {
    const successMessage = document.getElementById('successMessage');
    successMessage.textContent = message;
    successMessage.style.display = 'block';
    setTimeout(() => {
        successMessage.style.display = 'none';
    }, 5000);
}

