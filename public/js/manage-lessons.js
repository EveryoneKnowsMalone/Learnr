/**
 * manage-lessons.js
 * 
 * Handles lesson management for admin
 */

let courseId = null;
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

    // Get course ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    courseId = urlParams.get('courseId');

    if (!courseId) {
        showError('Course ID not found');
        return;
    }

    // Load course and lessons
    await loadCourseAndLessons();

    // Setup lesson form
    document.getElementById('lessonForm').addEventListener('submit', handleLessonSubmit);
});

/**
 * Load course and lessons
 */
async function loadCourseAndLessons() {
    const loadingMessage = document.getElementById('loadingMessage');
    const errorMessage = document.getElementById('errorMessage');
    const lessonsList = document.getElementById('lessonsList');

    try {
        loadingMessage.style.display = 'block';
        errorMessage.style.display = 'none';

        const response = await api.courses.getCourseById(courseId);
        const course = response.course;

        document.getElementById('courseTitle').textContent = `Manage Lessons: ${course.title}`;

        loadingMessage.style.display = 'none';

        if (course.lessons && course.lessons.length > 0) {
            displayLessons(course.lessons);
            lessonsList.style.display = 'block';
        } else {
            lessonsList.innerHTML = '<p>No lessons yet. Add your first lesson!</p>';
            lessonsList.style.display = 'block';
        }
    } catch (error) {
        loadingMessage.style.display = 'none';
        showError(error.message || 'Failed to load course.');
        console.error('Error loading course:', error);
    }
}

/**
 * Display lessons
 */
function displayLessons(lessons) {
    const container = document.getElementById('lessonsContainer');
    container.innerHTML = '';

    // Sort lessons by order
    const sortedLessons = [...lessons].sort((a, b) => (a.order || 0) - (b.order || 0));

    sortedLessons.forEach((lesson, index) => {
        const lessonItem = createLessonItem(lesson, index);
        container.appendChild(lessonItem);
    });
}

/**
 * Create lesson item
 */
function createLessonItem(lesson, index) {
    const item = document.createElement('div');
    item.className = 'lesson-item';
    item.style.cursor = 'default';

    const durationMinutes = Math.floor(lesson.duration / 60);
    const durationSeconds = lesson.duration % 60;

    item.innerHTML = `
        <div class="lesson-header">
            <div style="flex: 1;">
                <h3 class="lesson-title">${index + 1}. ${lesson.title}</h3>
                <div class="lesson-meta">
                    <span>Duration: ${durationMinutes}:${durationSeconds.toString().padStart(2, '0')}</span>
                    <span>Order: ${lesson.order || 0}</span>
                </div>
                ${lesson.description ? `<p style="margin-top: 0.5rem; color: var(--text-secondary);">${lesson.description}</p>` : ''}
            </div>
            <div class="action-buttons">
                <button class="btn btn-primary btn-small" onclick="editLesson('${lesson._id}')">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteLesson('${lesson._id}')">Delete</button>
            </div>
        </div>
    `;

    return item;
}

/**
 * Show create lesson form
 */
function showCreateLessonForm() {
    editingLessonId = null;
    document.getElementById('lessonForm').reset();
    document.getElementById('lessonFormTitle').textContent = 'Add New Lesson';
    document.getElementById('createLessonForm').style.display = 'block';
    document.getElementById('createLessonForm').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Hide create lesson form
 */
function hideCreateLessonForm() {
    document.getElementById('createLessonForm').style.display = 'none';
    editingLessonId = null;
}

/**
 * Handle lesson form submission
 */
async function handleLessonSubmit(e) {
    e.preventDefault();

    const lessonData = {
        title: document.getElementById('lessonTitle').value.trim(),
        videoUrl: document.getElementById('lessonVideoUrl').value.trim(),
        duration: parseInt(document.getElementById('lessonDuration').value),
        description: document.getElementById('lessonDescription').value.trim() || '',
        order: parseInt(document.getElementById('lessonOrder').value) || 0,
    };

    try {
        if (editingLessonId) {
            // Update existing lesson
            await api.admin.updateLesson(editingLessonId, lessonData);
            showSuccess('Lesson updated successfully!');
        } else {
            // Create new lesson
            await api.admin.addLesson(courseId, lessonData);
            showSuccess('Lesson added successfully!');
        }

        hideCreateLessonForm();
        await loadCourseAndLessons();
    } catch (error) {
        showError(error.message || 'Failed to save lesson.');
        console.error('Error saving lesson:', error);
    }
}

/**
 * Edit lesson
 */
async function editLesson(lessonId) {
    try {
        // Get course to find lesson
        const response = await api.courses.getCourseById(courseId);
        const course = response.course;
        const lesson = course.lessons.find(l => l._id === lessonId);

        if (!lesson) {
            showError('Lesson not found');
            return;
        }

        editingLessonId = lessonId;
        document.getElementById('lessonTitle').value = lesson.title;
        document.getElementById('lessonVideoUrl').value = lesson.videoUrl;
        document.getElementById('lessonDuration').value = lesson.duration;
        document.getElementById('lessonDescription').value = lesson.description || '';
        document.getElementById('lessonOrder').value = lesson.order || 0;

        document.getElementById('lessonFormTitle').textContent = 'Edit Lesson';
        document.getElementById('createLessonForm').style.display = 'block';
        document.getElementById('createLessonForm').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        showError(error.message || 'Failed to load lesson.');
        console.error('Error loading lesson:', error);
    }
}

/**
 * Delete lesson
 */
async function deleteLesson(lessonId) {
    if (!confirm('Are you sure you want to delete this lesson?')) {
        return;
    }

    try {
        await api.admin.deleteLesson(lessonId);
        showSuccess('Lesson deleted successfully!');
        await loadCourseAndLessons();
    } catch (error) {
        showError(error.message || 'Failed to delete lesson.');
        console.error('Error deleting lesson:', error);
    }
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

