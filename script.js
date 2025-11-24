// Course class definition
class Course {
    constructor(data) {
        this.id = data.id || '';
        this.title = data.title || '';
        this.department = data.department || '';
        this.level = data.level || '';
        this.credits = data.credits || '';
        this.instructor = data.instructor || '';
        this.description = data.description || '';
        this.semester = data.semester || '';
    }
    
    // Method to get formatted semester for sorting
    getSemesterValue() {
        if (!this.semester) return 0;
        
        const [season, year] = this.semester.split(' ');
        const yearNum = parseInt(year);
        
        // Assign numeric values to seasons for sorting
        const seasonValues = {
            'Winter': 0,
            'Spring': 1,
            'Summer': 2,
            'Fall': 3
        };
        
        return (yearNum * 10) + (seasonValues[season] || 0);
    }
}

// Application state
let courses = [];
let filteredCourses = [];
let selectedCourse = null;

// DOM elements
const fileInput = document.getElementById('json-file');
const errorMessage = document.getElementById('error-message');
const departmentFilter = document.getElementById('department-filter');
const levelFilter = document.getElementById('level-filter');
const creditsFilter = document.getElementById('credits-filter');
const instructorFilter = document.getElementById('instructor-filter');
const sortBy = document.getElementById('sort-by');
const courseList = document.getElementById('course-list');
const courseDetails = document.getElementById('course-details');

// Event listeners
fileInput.addEventListener('change', handleFileUpload);
departmentFilter.addEventListener('change', applyFiltersAndSort);
levelFilter.addEventListener('change', applyFiltersAndSort);
creditsFilter.addEventListener('change', applyFiltersAndSort);
instructorFilter.addEventListener('change', applyFiltersAndSort);
sortBy.addEventListener('change', applyFiltersAndSort);

// File upload handler
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            loadCourses(data);
            hideError();
        } catch (error) {
            showError('Invalid JSON file format.');
        }
    };
    
    reader.onerror = function() {
        showError('Error reading file.');
    };
    
    reader.readAsText(file);
}

// Load courses from JSON data
function loadCourses(data) {
    if (!Array.isArray(data)) {
        showError('Invalid data format. Expected an array of courses.');
        return;
    }
    
    courses = data.map(item => new Course(item));
    updateFilterOptions();
    applyFiltersAndSort();
}

// Update filter dropdowns based on available data
function updateFilterOptions() {
    // Get unique values for each filter
    const departments = [...new Set(courses.map(course => course.department))].filter(Boolean);
    const levels = [...new Set(courses.map(course => course.level))].filter(Boolean).sort((a, b) => a - b);
    const credits = [...new Set(courses.map(course => course.credits))].filter(Boolean).sort((a, b) => a - b);
    const instructors = [...new Set(courses.map(course => course.instructor))].filter(Boolean).sort();
    
    // Update department filter
    updateSelectOptions(departmentFilter, departments);
    
    // Update level filter
    updateSelectOptions(levelFilter, levels);
    
    // Update credits filter
    updateSelectOptions(creditsFilter, credits);
    
    // Update instructor filter
    updateSelectOptions(instructorFilter, instructors);
}

// Helper function to update select options
function updateSelectOptions(selectElement, options) {
    // Keep the "All" option
    const allOption = selectElement.querySelector('option[value="all"]');
    selectElement.innerHTML = '';
    selectElement.appendChild(allOption);
    
    // Add new options
    options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option;
        optionElement.textContent = option;
        selectElement.appendChild(optionElement);
    });
}

// Apply filters and sorting
function applyFiltersAndSort() {
    // Apply filters
    filteredCourses = courses.filter(course => {
        const departmentMatch = departmentFilter.value === 'all' || course.department === departmentFilter.value;
        const levelMatch = levelFilter.value === 'all' || course.level.toString() === levelFilter.value;
        const creditsMatch = creditsFilter.value === 'all' || course.credits.toString() === creditsFilter.value;
        const instructorMatch = instructorFilter.value === 'all' || course.instructor === instructorFilter.value;
        
        return departmentMatch && levelMatch && creditsMatch && instructorMatch;
    });
    
    // Apply sorting (either ascending or descending order)
    const sortOption = sortBy.value;
    if (sortOption !== 'none') {
        filteredCourses.sort((a, b) => {
            switch (sortOption) {
                case 'id-asc':
                    return a.id.localeCompare(b.id);
                case 'id-desc':
                    return b.id.localeCompare(a.id);
                case 'title-asc':
                    return a.title.localeCompare(b.title);
                case 'title-desc':
                    return b.title.localeCompare(a.title);
                case 'semester-asc':
                    return a.getSemesterValue() - b.getSemesterValue();
                case 'semester-desc':
                    return b.getSemesterValue() - a.getSemesterValue();
                default:
                    return 0;
            }
        });
    }
    
    renderCourseList();
    
    // If the selected course is no longer in the filtered list, clear details
    if (selectedCourse && !filteredCourses.includes(selectedCourse)) {
        selectedCourse = null;
        renderCourseDetails();
    }
}

// Render course list
function renderCourseList() {
    if (filteredCourses.length === 0) {
        courseList.innerHTML = '<div class="no-data">No courses match the selected filters</div>';
        return;
    }
    
    courseList.innerHTML = '';
    
    filteredCourses.forEach(course => {
        const courseElement = document.createElement('div');
        courseElement.className = 'course-item';
        if (course === selectedCourse) {
            courseElement.classList.add('active');
        }
        
        courseElement.innerHTML = `
            <div class="course-id">${course.id}</div>
            <div class="course-title">${course.title}</div>
        `;
        
        courseElement.addEventListener('click', () => {
            selectedCourse = course;
            renderCourseList();
            renderCourseDetails();
        });
        
        courseList.appendChild(courseElement);
    });
}

// Render course details
function renderCourseDetails() {
    if (!selectedCourse) {
        courseDetails.innerHTML = '<div class="no-data">Select a course to view details</div>';
        return;
    }
    
    const course = selectedCourse;
    courseDetails.innerHTML = `
        <h2>${course.id}</h2>
        <div class="detail-row">
            <div class="detail-label">Title:</div>
            <div class="detail-value">${course.title}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Department:</div>
            <div class="detail-value">${course.department}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Level:</div>
            <div class="detail-value">${course.level}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Credits:</div>
            <div class="detail-value">${course.credits}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Instructor:</div>
            <div class="detail-value">${course.instructor || 'Not assigned'}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Semester:</div>
            <div class="detail-value">${course.semester}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Description:</div>
            <div class="detail-value">${course.description}</div>
        </div>
    `;
}

// Error handling
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

function hideError() {
    errorMessage.style.display = 'none';
}