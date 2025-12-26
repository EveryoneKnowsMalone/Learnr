/**
 * course-detail.js
 * 
 * Handles course detail page with video player and progress tracking
 */

let currentCourse = null;
let currentLesson = null;
let courseProgress = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication
    const isAuthenticated = await window.auth.checkAuth();
    if (!isAuthenticated) {
        window.location.href = 'login.html';
        return;
    }

    // Get course ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('id');

    if (!courseId) {
        showError('Course ID not found');
        return;
    }

    // Load course data
    await loadCourse(courseId);
});

/**
 * Load course data
 */
async function loadCourse(courseId) {
    const loadingMessage = document.getElementById('loadingMessage');
    const errorMessage = document.getElementById('errorMessage');

    try {
        loadingMessage.style.display = 'block';
        errorMessage.style.display = 'none';

        // Fetch course and progress
        const [courseResponse, progressResponse] = await Promise.all([
            api.courses.getCourseById(courseId),
            api.progress.getCourseProgress(courseId).catch(() => null), // Progress is optional
        ]);

        currentCourse = courseResponse.course;
        courseProgress = progressResponse;

        loadingMessage.style.display = 'none';
        displayCourse();
    } catch (error) {
        loadingMessage.style.display = 'none';
        showError(error.message || 'Failed to load course. You may not have access to this course.');
        console.error('Error loading course:', error);
    }
}

/**
 * Display course information
 */
function displayCourse() {
    const courseHeader = document.getElementById('courseHeader');
    const lessonsList = document.getElementById('lessonsList');

    // Display course header
    document.getElementById('courseTitle').textContent = currentCourse.title;
    document.getElementById('courseDescription').textContent = currentCourse.description || 'No description available.';

    // Display course actions (purchase button if needed)
    const courseActions = document.getElementById('courseActions');
    if (!currentCourse.hasAccess && currentCourse.isPaid) {
        courseActions.innerHTML = `
            <button class="btn btn-primary" onclick="purchaseCourse('${currentCourse._id}')">
                Purchase Course - ₦${currentCourse.price.toLocaleString()}
            </button>
        `;
    } else {
        courseActions.innerHTML = '<span class="badge-purchased">You have access to this course</span>';
    }

    courseHeader.style.display = 'block';

    // Display lessons
    if (currentCourse.lessons && currentCourse.lessons.length > 0) {
        displayLessons(currentCourse.lessons);
        lessonsList.style.display = 'block';
    } else {
        lessonsList.innerHTML = '<p>No lessons available yet.</p>';
        lessonsList.style.display = 'block';
    }
}

/**
 * Display lessons list
 */
function displayLessons(lessons) {
    const container = document.getElementById('lessonsContainer');
    container.innerHTML = '';

    lessons.forEach((lesson, index) => {
        const lessonItem = createLessonItem(lesson, index);
        container.appendChild(lessonItem);
    });
}

/**
 * Create lesson item element
 */
function createLessonItem(lesson, index) {
    const item = document.createElement('div');
    item.className = 'lesson-item';
    
    // Get progress for this lesson
    const progress = courseProgress?.lessons?.find(l => l.lesson.id === lesson._id)?.progress;
    const watchedSeconds = progress?.watchedSeconds || 0;
    const completed = progress?.completed || false;
    const progressPercent = lesson.duration > 0 ? (watchedSeconds / lesson.duration) * 100 : 0;

    const durationMinutes = Math.floor(lesson.duration / 60);
    const durationSeconds = lesson.duration % 60;

    item.innerHTML = `
        <div class="lesson-header">
            <div>
                <h3 class="lesson-title">
                    ${index + 1}. ${lesson.title}
                    ${completed ? ' ✓' : ''}
                </h3>
                <div class="lesson-meta">
                    <span>Duration: ${durationMinutes}:${durationSeconds.toString().padStart(2, '0')}</span>
                    ${watchedSeconds > 0 ? `<span>Watched: ${Math.floor(watchedSeconds / 60)}:${(watchedSeconds % 60).toString().padStart(2, '0')}</span>` : ''}
                </div>
            </div>
        </div>
        ${progressPercent > 0 ? `
            <div class="lesson-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progressPercent}%"></div>
                </div>
            </div>
        ` : ''}
    `;

    item.onclick = () => {
        loadLesson(lesson);
    };

    return item;
}

/**
 * Load and display a lesson
 */
async function loadLesson(lesson) {
    currentLesson = lesson;
    const videoSection = document.getElementById('videoSection');
    const videoWrapper = document.getElementById('videoWrapper');
    const videoTitle = document.getElementById('videoTitle');
    const videoDescription = document.getElementById('videoDescription');

    // Extract video ID from URL (supports YouTube and Vimeo)
    const videoUrl = lesson.videoUrl;
    let embedUrl = '';

    // Handle YouTube URLs
    if (videoUrl.includes('youtube.com/watch') || videoUrl.includes('youtu.be/')) {
        const videoId = extractYouTubeId(videoUrl);
        embedUrl = `https://www.youtube.com/embed/${videoId}?enablejsapi=1`;
    }
    // Handle Vimeo URLs
    else if (videoUrl.includes('vimeo.com/')) {
        const videoId = extractVimeoId(videoUrl);
        embedUrl = `https://player.vimeo.com/video/${videoId}`;
    }
    // Direct video URL
    else {
        embedUrl = videoUrl;
    }

    // Create iframe
    videoWrapper.innerHTML = `<iframe src="${embedUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;

    videoTitle.textContent = lesson.title;
    videoDescription.textContent = lesson.description || 'No description available.';

    videoSection.style.display = 'block';

    // Scroll to video
    videoSection.scrollIntoView({ behavior: 'smooth' });

    // Load existing progress
    await loadLessonProgress(lesson._id);

    // Start tracking progress
    startProgressTracking(lesson);
}

/**
 * Extract YouTube video ID from URL
 */
function extractYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

/**
 * Extract Vimeo video ID from URL
 */
function extractVimeoId(url) {
    const match = url.match(/vimeo.com\/(\d+)/);
    return match ? match[1] : null;
}

/**
 * Load lesson progress
 */
async function loadLessonProgress(lessonId) {
    try {
        const response = await api.progress.getLessonProgress(lessonId);
        if (response.progress && response.progress.watchedSeconds > 0) {
            // Note: For YouTube/Vimeo embeds, we can't directly seek
            // This would require their API integration
            console.log('Previous progress:', response.progress.watchedSeconds, 'seconds');
        }
    } catch (error) {
        console.error('Error loading progress:', error);
    }
}

/**
 * Start tracking video progress
 */
let progressInterval = null;

function startProgressTracking(lesson) {
    // Clear any existing interval
    if (progressInterval) {
        clearInterval(progressInterval);
    }

    let lastSavedSeconds = 0;

    // Save progress every 10 seconds
    progressInterval = setInterval(async () => {
        try {
            // For YouTube/Vimeo, we can't get current time directly
            // In a real implementation, you'd use their APIs
            // For now, we'll estimate based on time spent on page
            const estimatedSeconds = lastSavedSeconds + 10;
            
            if (estimatedSeconds <= lesson.duration) {
                const completed = estimatedSeconds >= lesson.duration * 0.9;
                
                await api.progress.saveProgress(
                    lesson._id,
                    estimatedSeconds,
                    completed
                );

                lastSavedSeconds = estimatedSeconds;

                // Reload course to update progress bars
                if (completed || estimatedSeconds % 60 === 0) {
                    await loadCourse(currentCourse._id);
                }
            }
        } catch (error) {
            console.error('Error saving progress:', error);
        }
    }, 10000); // Every 10 seconds
}

/**
 * Purchase course
 */
async function purchaseCourse(courseId) {
    try {
        const response = await api.payment.initializePayment(courseId);
        
        // Redirect to Paystack payment page
        window.location.href = response.authorization_url;
    } catch (error) {
        alert(error.message || 'Failed to initialize payment. Please try again.');
        console.error('Payment initialization error:', error);
    }
}

/**
 * Show error message
 */
function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

// Handle payment verification callback
window.addEventListener('load', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const reference = urlParams.get('reference');
    
    if (reference) {
        verifyPayment(reference);
    }
});

async function verifyPayment(reference) {
    try {
        const response = await api.payment.verifyPayment(reference);
        alert('Payment successful! Course added to your account.');
        // Reload course
        const courseId = currentCourse?._id || new URLSearchParams(window.location.search).get('id');
        if (courseId) {
            await loadCourse(courseId);
        }
    } catch (error) {
        alert('Payment verification failed. Please contact support.');
        console.error('Payment verification error:', error);
    }
}

