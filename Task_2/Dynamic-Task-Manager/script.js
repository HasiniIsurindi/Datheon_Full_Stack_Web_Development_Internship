// =============================================
// 1. SELECT HTML ELEMENTS (DOM MANIPULATION)
// =============================================

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskCategory = document.getElementById("taskCategory");
const taskDate = document.getElementById("taskDate");

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const totalTasks = document.getElementById("totalTasks");
const activeTasks = document.getElementById("activeTasks");
const completedTasks = document.getElementById("completedTasks");

const searchInput = document.getElementById("searchInput");
const taskCount = document.getElementById("taskCount");

const filterButtons = document.querySelectorAll(".filter-btn");

const currentDate = document.getElementById("currentDate");

const progressPercentage = document.getElementById("progressPercentage");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const confirmModal = document.getElementById("confirmModal");
const cancelDelete = document.getElementById("cancelDelete");
const confirmDelete = document.getElementById("confirmDelete");

let pendingDeleteId = null;

const themeToggle = document.getElementById("themeToggle");

// =============================================
// 2. APPLICATION DATA
// =============================================

// Load existing tasks from localStorage

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";
let searchQuery = "";
let editingTaskId = null;
let draggedTaskId = null;

// =============================================
// 3. SAVE TASKS TO LOCAL STORAGE
// =============================================

function saveTasks() {

    localStorage.setItem("tasks", JSON.stringify(tasks));

}


// =============================================
// TOAST NOTIFICATION SYSTEM
// =============================================

const toast = document.getElementById("toast");
const toastIcon = document.getElementById("toastIcon");
const toastMessage = document.getElementById("toastMessage");

let toastTimeout;

function showToast(message, type = "success") {

    clearTimeout(toastTimeout);

    toastMessage.textContent = message;

    toast.className = "toast";

    if (type === "error") {
        toast.classList.add("error");
        toastIcon.textContent = "!";
    } else if (type === "info") {
        toast.classList.add("info");
        toastIcon.textContent = "i";
    } else {
        toastIcon.textContent = "✓";
    }

    // Display notification
    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    // Automatically hide after 3 seconds
    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);

}



// =============================================
// 4. DISPLAY CURRENT DATE
// =============================================

function displayCurrentDate() {

    const today = new Date();

    currentDate.textContent = today.toLocaleDateString(
        "en-US",
        {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    );

}


// =============================================
// 5. ADD NEW TASK (CREATE)
// =============================================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const category = taskCategory.value;
    const dueDate = taskDate.value;

    if (!title) {
        alert("Please enter a task title!");
        return;
    }

    // UPDATE existing task
    const wasEditing = editingTaskId !== null;

    if (editingTaskId !== null) {

        tasks = tasks.map(task => {

            if (task.id === editingTaskId) {

                return {
                    ...task,
                    title,
                    category,
                    dueDate
                };

            }

            return task;

        });

        editingTaskId = null;

    }

    // CREATE new task

    else {

        const newTask = {

            id: Date.now(),

            title,

            category,

            dueDate,

            completed: false

        };

        tasks.push(newTask);

    }

    saveTasks();

    renderTasks();

    showToast(
      wasEditing
        ? "Task updated successfully!"
        : "Task added successfully!"
    );

    taskForm.reset();

    taskCategory.value = "Study";

    const submitButton = taskForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.innerHTML = "<span>+</span> Add Task";

});


// =============================================
// 6. DISPLAY TASKS (READ)
// =============================================

function renderTasks() {

    taskList.innerHTML = "";

    // Filter tasks

    const filteredTasks = tasks.filter(task => {

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "active" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        const matchesSearch =
            task.title.toLowerCase().includes(searchQuery);

        return matchesFilter && matchesSearch;

    });


    // Create task elements dynamically

    filteredTasks.forEach(task => {

        const taskElement = document.createElement("div");

       taskElement.className = "task-item";
        taskElement.draggable = true;
        taskElement.dataset.id = task.id;

    // When dragging starts
taskElement.addEventListener("dragstart", () => {
    draggedTaskId = task.id;
    taskElement.classList.add("dragging");
});

// When dragging ends
taskElement.addEventListener("dragend", () => {
    taskElement.classList.remove("dragging");
});

// Allow dropping
taskElement.addEventListener("dragover", (event) => {
    event.preventDefault();
});

// Handle dropping
taskElement.addEventListener("drop", (event) => {
    event.preventDefault();

    const targetTaskId = task.id;

    if (draggedTaskId === null || draggedTaskId === targetTaskId) {
        return;
    }

    const draggedIndex = tasks.findIndex(
        item => item.id === draggedTaskId
    );

    const targetIndex = tasks.findIndex(
        item => item.id === targetTaskId
    );

    const [movedTask] = tasks.splice(draggedIndex, 1);

    tasks.splice(targetIndex, 0, movedTask);

    draggedTaskId = null;

    saveTasks();
    renderTasks();
});

        if (task.completed) {
            taskElement.classList.add("completed");
        }


        // Task checkbox

        const taskCheckbox = document.createElement("input");

        taskCheckbox.type = "checkbox";
        taskCheckbox.className = "task-checkbox";
        taskCheckbox.checked = task.completed;

        taskCheckbox.addEventListener("change", () => {

            toggleTask(task.id);

        });


        // Task title

        const titleElement = document.createElement("h3");

        titleElement.textContent = task.title;


        // Category

        const categoryElement = document.createElement("span");

        categoryElement.className = `category ${task.category}`;

        categoryElement.textContent = task.category;


        // Due date

const dateElement = document.createElement("span");

if (task.dueDate) {

    const dueDate = new Date(task.dueDate + "T00:00:00");

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const formattedDate = dueDate.toLocaleDateString(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    );

    dateElement.textContent = `📅 ${formattedDate}`;

    if (task.completed) {

        dateElement.classList.add("due-completed");

    } else if (dueDate < today) {

        dateElement.classList.add("due-overdue");
        dateElement.textContent += " • Overdue";

    } else if (dueDate.getTime() === today.getTime()) {

        dateElement.classList.add("due-today");
        dateElement.textContent += " • Due today";

    } else {

        const daysRemaining = Math.round(
            (dueDate - today) / (1000 * 60 * 60 * 24)
        );

        if (daysRemaining <= 3) {

            dateElement.classList.add("due-upcoming");
            dateElement.textContent += " • Upcoming";

        } else {

            dateElement.classList.add("due-normal");

        }

    }

} else {

    dateElement.textContent = "📅 No due date";
    dateElement.classList.add("due-normal");

}



        // Task information

        const taskMeta = document.createElement("div");

        taskMeta.className = "task-meta";

        taskMeta.append(categoryElement, dateElement);


        const taskInfo = document.createElement("div");

        taskInfo.className = "task-info";

        taskInfo.append(titleElement, taskMeta);


        // Task details

        const taskDetails = document.createElement("div");

        taskDetails.className = "task-details";

        taskDetails.append(taskCheckbox, taskInfo);


        // Action buttons

        const actions = document.createElement("div");

        actions.className = "task-actions";


        // Edit button

        const editButton = document.createElement("button");

        editButton.textContent = "✏️";

        editButton.title = "Edit task";

        editButton.addEventListener("click", () => {

            editTask(task.id);

        });


        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "🗑️";

        deleteButton.className = "delete-btn";

        deleteButton.title = "Delete task";

        deleteButton.addEventListener("click", () => {

            showDeleteConfirmation(task.id);

        });


        actions.append(editButton, deleteButton);


        // Add everything to task card

        taskElement.append(taskDetails, actions);

        taskList.appendChild(taskElement);

    });


    // Empty state

    emptyState.style.display =
        filteredTasks.length === 0 ? "block" : "none";


    // Update statistics

    updateStatistics();
    updateProgress();
}


// =============================================
// PRODUCTIVITY PROGRESS TRACKER
// =============================================

function updateProgress() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    progressPercentage.textContent = `${percentage}%`;

    progressFill.style.width = `${percentage}%`;

    progressText.textContent =
        `${completed} of ${total} tasks completed`;

}


// =============================================
// 7. EDIT TASK (UPDATE)
// =============================================

function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    taskTitle.value = task.title;

    taskCategory.value = task.category;

    taskDate.value = task.dueDate;

    editingTaskId = id;

    const submitButton = taskForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.innerHTML = "✓ Update Task";

    taskForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    taskTitle.focus();

}


// =============================================
// 8. DELETE TASK (DELETE)
// =============================================


// =============================================
// CUSTOM DELETE CONFIRMATION
// =============================================

const cancelDeleteBtn = document.getElementById("cancelDelete");
const confirmDeleteBtn = document.getElementById("confirmDelete");

// Open confirmation modal

function showDeleteConfirmation(id) {

    pendingDeleteId = id;

    confirmModal.classList.add("show");

}


// Close confirmation modal

function closeDeleteConfirmation() {

    confirmModal.classList.remove("show");

    pendingDeleteId = null;

}


// Cancel deletion

cancelDeleteBtn.addEventListener("click", () => {

    closeDeleteConfirmation();

});


// Confirm deletion

confirmDeleteBtn.addEventListener("click", () => {

    if (pendingDeleteId === null) return;

    const id = pendingDeleteId;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();

    renderTasks();

    closeDeleteConfirmation();

    showToast("Task deleted successfully!");

});


// Click outside modal to close

confirmModal.addEventListener("click", (event) => {

    if (event.target === confirmModal) {
        closeDeleteConfirmation();
    }

});


// Escape key closes modal

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        closeDeleteConfirmation();
    }

});



// =============================================
// 9. MARK TASK AS COMPLETED
// =============================================

function toggleTask(id) {

    let completedStatus = false;

    tasks = tasks.map(task => {

        if (task.id === id) {

            completedStatus = !task.completed;

            return {
                ...task,
                completed: completedStatus
            };

        }

        return task;

    });

    saveTasks();

    renderTasks();

    showToast(
        completedStatus
            ? "Task completed successfully!"
            : "Task marked as active!"
    );

}



// =============================================
// 10. SEARCH TASKS
// =============================================

searchInput.addEventListener("input", function() {

    searchQuery = this.value.toLowerCase().trim();

    renderTasks();

});


// =============================================
// 11. FILTER TASKS
// =============================================

filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        // Remove active class from all buttons

        filterButtons.forEach(btn => {

            btn.classList.remove("active");

        });

        // Activate selected button

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        renderTasks();

    });

});


// =============================================
// 12. UPDATE DASHBOARD STATISTICS
// =============================================

function updateStatistics() {

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const active = tasks.length - completed;

    totalTasks.textContent = tasks.length;

    activeTasks.textContent = active;

    completedTasks.textContent = completed;

    taskCount.textContent =
        `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

}


// =============================================
// 13. INITIALIZE APPLICATION
// =============================================

function initializeApp() {

    displayCurrentDate();

    renderTasks();

}

// Start application

initializeApp();

// Load saved theme or use light mode
let currentTheme = localStorage.getItem("theme") || "light";

// Apply theme
function applyTheme() {
    document.documentElement.setAttribute("data-theme", currentTheme);

    if (currentTheme === "dark") {
        themeToggle.textContent = "☀";
        themeToggle.setAttribute("aria-label", "Switch to light mode");
    } else {
        themeToggle.textContent = "☾";
        themeToggle.setAttribute("aria-label", "Switch to dark mode");
    }
}

// Toggle theme
themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "light" ? "dark" : "light";

    localStorage.setItem("theme", currentTheme);

    applyTheme();
});

// Apply saved theme when page loads
applyTheme();