/**
 * StudyMate — Student Study Planner
 * Pure Vanilla JavaScript Application Logic
 */

// Storage Keys
const STORAGE_KEY = 'studymate_tasks_v2';
const USER_NAME = 'Alex';

// Helper to get today's date in YYYY-MM-DD format
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Initial Sample Data
function getInitialTasks() {
  const todayStr = getTodayString();
  const currYear = new Date().getFullYear();
  const currMonth = String(new Date().getMonth() + 1).padStart(2, '0');
  
  return [
    {
      id: 'task-1',
      title: 'Complete Math Assignment',
      subject: 'Mathematics',
      type: 'Assignment',
      dueDate: todayStr,
      dueTime: '17:00',
      priority: 'high',
      notes: 'Complete exercises 4.1 to 4.5 in Calculus workbook.',
      completed: false,
      createdAt: Date.now() - 100000
    },
    {
      id: 'task-2',
      title: 'Study Biology Chapter 4',
      subject: 'Biology',
      type: 'Study',
      dueDate: todayStr,
      dueTime: '20:00',
      notes: 'Review cellular respiration and photosynthesis diagrams.',
      priority: 'medium',
      completed: false,
      createdAt: Date.now() - 90000
    },
    {
      id: 'task-3',
      title: 'Prepare English Presentation',
      subject: 'English',
      type: 'Project',
      dueDate: todayStr,
      dueTime: '21:00',
      notes: 'Prepare 5 slides analyzing Shakespeare theme of fate.',
      priority: 'low',
      completed: false,
      createdAt: Date.now() - 80000
    },
    {
      id: 'task-4',
      title: 'Physics Quiz',
      subject: 'Physics',
      type: 'Quiz',
      dueDate: `${currYear}-${currMonth}-03`,
      dueTime: '10:00',
      notes: 'Chapters 2 & 3: Kinematics and Vectors.',
      priority: 'high',
      completed: false,
      createdAt: Date.now() - 70000
    },
    {
      id: 'task-5',
      title: 'Computer Science Project',
      subject: 'Computer Science',
      type: 'Project',
      dueDate: `${currYear}-${currMonth}-05`,
      dueTime: '23:59',
      notes: 'Build responsive portfolio layout with semantic HTML/CSS.',
      priority: 'medium',
      completed: false,
      createdAt: Date.now() - 60000
    },
    {
      id: 'task-6',
      title: 'History Assignment',
      subject: 'History',
      type: 'Assignment',
      dueDate: `${currYear}-${currMonth}-08`,
      dueTime: '15:00',
      notes: 'Write 500-word essay on the Industrial Revolution.',
      priority: 'low',
      completed: false,
      createdAt: Date.now() - 50000
    },
    {
      id: 'task-7',
      title: 'Physics Midterm Exam',
      subject: 'Physics',
      type: 'Exam',
      dueDate: `${currYear}-${currMonth}-10`,
      dueTime: '09:00',
      notes: 'Midterm covering Modules 1 to 5. Bring scientific calculator.',
      priority: 'high',
      completed: false,
      createdAt: Date.now() - 40000
    }
  ];
}

// App State
let tasks = [];
let currentFilter = 'All';
let currentView = 'dashboard';
let calendarCurrentDate = new Date();
let selectedPlannerDate = getTodayString();

// Load tasks from localStorage
function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      tasks = JSON.parse(stored);
    } catch (e) {
      tasks = getInitialTasks();
    }
  } else {
    tasks = getInitialTasks();
    saveTasks();
  }
}

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Date Formatting Utilities
function formatTime12h(time24) {
  if (!time24) return '';
  const [hoursStr, minsStr] = time24.split(':');
  let h = parseInt(hoursStr, 10);
  const m = minsStr || '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12; // the hour '0' should be '12'
  return `${h}:${m} ${ampm}`;
}

function formatDateDisplay(dateStr, timeStr) {
  if (!dateStr) return '';
  const today = getTodayString();
  const timeFormatted = timeStr ? formatTime12h(timeStr) : '';

  if (dateStr === today) {
    return timeFormatted ? `Due Today, ${timeFormatted}` : 'Due Today';
  }

  // Parse YYYY-MM-DD
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const d = new Date(year, month, day);
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const formatted = `${monthNames[month]} ${day}, ${year}`;
    return timeFormatted ? `${formatted} at ${timeFormatted}` : formatted;
  }

  return dateStr;
}

function calculateDaysRemaining(targetDateStr) {
  if (!targetDateStr) return 0;
  const parts = targetDateStr.split('-');
  if (parts.length !== 3) return 0;
  
  const targetDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

// Navigation & View Switching
function switchView(viewName) {
  currentView = viewName;

  // Update Nav link styles
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('data-view') === viewName) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Toggle View Containers
  document.querySelectorAll('.view-section').forEach(section => {
    section.classList.remove('active');
  });

  const activeSection = document.getElementById(`view-${viewName}`);
  if (activeSection) {
    activeSection.classList.add('active');
  }

  // Close mobile drawer if open
  const drawer = document.getElementById('mobileNavDrawer');
  if (drawer) drawer.classList.remove('open');

  // Trigger view specific rendering
  if (viewName === 'dashboard') {
    renderDashboard();
  } else if (viewName === 'planner') {
    renderPlanner();
  } else if (viewName === 'add-task') {
    initAddTaskForm();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Toast Notification
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-message ${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✓' : 'ℹ'}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      if (container.contains(toast)) {
        container.removeChild(toast);
      }
    }, 300);
  }, 2500);
}

// Filtering Helper
function matchesSubject(taskSubject, filter) {
  if (filter === 'All') return true;
  if (filter === 'Science') {
    return ['Physics', 'Chemistry', 'Biology', 'Science'].includes(taskSubject);
  }
  if (filter === 'Other') {
    return !['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 'History'].includes(taskSubject);
  }
  return taskSubject.toLowerCase() === filter.toLowerCase();
}

// Priority HTML Badge Helper
function getPriorityBadge(priority) {
  const p = (priority || 'medium').toLowerCase();
  let emoji = '🟡';
  let label = 'Medium';
  let badgeClass = 'medium';

  if (p === 'high') {
    emoji = '🔴';
    label = 'High';
    badgeClass = 'high';
  } else if (p === 'low') {
    emoji = '🟢';
    label = 'Low';
    badgeClass = 'low';
  }

  return `<span class="priority-badge ${badgeClass}">${emoji} ${label}</span>`;
}

// Subject class helper for badge colors
function getSubjectClass(subject) {
  return (subject || 'Other').replace(/\s+/g, '-');
}

// Render Task Card Item HTML
function createTaskCardHTML(task) {
  const isCompleted = task.completed;
  const priorityClass = `priority-${task.priority || 'medium'}`;
  const subjectClass = getSubjectClass(task.subject);
  const deadlineFormatted = formatDateDisplay(task.dueDate, task.dueTime);
  const isDueToday = task.dueDate === getTodayString();

  return `
    <div class="task-card ${priorityClass} ${isCompleted ? 'completed' : ''}" id="task-card-${task.id}">
      <div class="task-checkbox-wrap">
        <input 
          type="checkbox" 
          class="task-checkbox" 
          id="chk-${task.id}" 
          ${isCompleted ? 'checked' : ''} 
          onchange="toggleTaskComplete('${task.id}')"
          title="Mark task as ${isCompleted ? 'pending' : 'complete'}"
        />
      </div>
      <div class="task-body">
        <div class="task-title-line">
          <label for="chk-${task.id}" class="task-title">${escapeHTML(task.title)}</label>
          <div class="task-actions">
            <button class="btn-icon-action" onclick="deleteTask('${task.id}')" title="Delete Task">
              🗑️
            </button>
          </div>
        </div>
        <div class="task-meta-row">
          <span class="meta-pill badge-subject ${subjectClass}">
            ${escapeHTML(task.subject)}
          </span>
          <span class="meta-pill badge-type">
            ${escapeHTML(task.type || 'Assignment')}
          </span>
          <span class="meta-deadline ${isDueToday ? 'due-today' : ''}">
            🕒 ${deadlineFormatted}
          </span>
          ${getPriorityBadge(task.priority)}
        </div>
        ${task.notes ? `<div class="task-notes-preview">${escapeHTML(task.notes)}</div>` : ''}
      </div>
    </div>
  `;
}

function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// Update Statistics & Progress
function updateStatsAndProgress() {
  const todayStr = getTodayString();
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const dueToday = tasks.filter(t => t.dueDate === todayStr && !t.completed).length;

  // Update Stat Cards in UI
  const totalEl = document.getElementById('statTotalTasks');
  const pendingEl = document.getElementById('statPendingTasks');
  const completedEl = document.getElementById('statCompletedTasks');
  const dueTodayEl = document.getElementById('statDueToday');

  if (totalEl) totalEl.textContent = total;
  if (pendingEl) pendingEl.textContent = pending;
  if (completedEl) completedEl.textContent = completed;
  if (dueTodayEl) dueTodayEl.textContent = dueToday;

  // Progress Bar & Percentage
  const progressPercent = total === 0 ? 0 : Math.round((completed / total) * 100);
  const progressPercentEl = document.getElementById('progressPercentBadge');
  const progressBarFillEl = document.getElementById('progressBarFill');
  const progressDetailTextEl = document.getElementById('progressDetailText');

  if (progressPercentEl) progressPercentEl.textContent = `${progressPercent}% Completed`;
  if (progressBarFillEl) progressBarFillEl.style.width = `${progressPercent}%`;
  if (progressDetailTextEl) progressDetailTextEl.textContent = `${completed} of ${total} tasks completed`;

  // Update Exam Reminder Card
  updateExamReminder();
}

// Update Upcoming Exam Reminder
function updateExamReminder() {
  const examTitleEl = document.getElementById('examCardTitle');
  const examDateEl = document.getElementById('examCardDate');
  const examDaysEl = document.getElementById('examDaysRemaining');
  const examCardContainer = document.getElementById('upcomingExamCard');

  if (!examCardContainer) return;

  // Find upcoming exam (task of type 'Exam' or with 'Exam' in title, not completed, future date)
  const todayStr = getTodayString();
  const examTasks = tasks.filter(t => 
    (t.type === 'Exam' || t.title.toLowerCase().includes('midterm') || t.title.toLowerCase().includes('exam')) &&
    !t.completed &&
    t.dueDate >= todayStr
  ).sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  if (examTasks.length > 0) {
    const nextExam = examTasks[0];
    const daysRemaining = calculateDaysRemaining(nextExam.dueDate);
    
    examTitleEl.textContent = nextExam.title;
    examDateEl.textContent = formatDateDisplay(nextExam.dueDate, '');
    
    if (daysRemaining === 0) {
      examDaysEl.textContent = 'Today!';
    } else if (daysRemaining === 1) {
      examDaysEl.textContent = '1 day remaining';
    } else {
      examDaysEl.textContent = `${daysRemaining} days remaining`;
    }
    examCardContainer.style.display = 'flex';
  } else {
    // Default fallback or show Physics Midterm demo
    examTitleEl.textContent = 'Physics Midterm';
    examDateEl.textContent = 'September 10, 2026';
    const days = calculateDaysRemaining('2026-09-10');
    examDaysEl.textContent = days > 0 ? `${days} days remaining` : 'Upcoming soon';
    examCardContainer.style.display = 'flex';
  }
}

// Render Dashboard View
function renderDashboard() {
  const todayStr = getTodayString();
  const todayTasksListEl = document.getElementById('todayTasksList');
  const upcomingTasksListEl = document.getElementById('upcomingTasksList');
  const todayCountBadge = document.getElementById('todayCountBadge');
  const upcomingCountBadge = document.getElementById('upcomingCountBadge');
  const emptyStateGlobal = document.getElementById('emptyStateGlobal');
  const dashboardTasksContainer = document.getElementById('dashboardTasksContainer');

  // Filter tasks
  const filteredTasks = tasks.filter(t => matchesSubject(t.subject, currentFilter));

  // Today's tasks (due today)
  const todayTasks = filteredTasks.filter(t => t.dueDate === todayStr);
  // Upcoming tasks (due after today)
  const upcomingTasks = filteredTasks.filter(t => t.dueDate > todayStr).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  // Past pending tasks
  const pastPendingTasks = filteredTasks.filter(t => t.dueDate < todayStr && !t.completed);

  // If there are zero total tasks in system
  if (tasks.length === 0) {
    if (emptyStateGlobal) emptyStateGlobal.style.display = 'block';
    if (dashboardTasksContainer) dashboardTasksContainer.style.display = 'none';
  } else {
    if (emptyStateGlobal) emptyStateGlobal.style.display = 'none';
    if (dashboardTasksContainer) dashboardTasksContainer.style.display = 'flex';
  }

  // Render Today's Tasks
  if (todayCountBadge) todayCountBadge.textContent = todayTasks.length;
  if (todayTasksListEl) {
    if (todayTasks.length === 0) {
      todayTasksListEl.innerHTML = `
        <div class="empty-state-box">
          <div class="empty-state-emoji">🎉</div>
          <div class="empty-state-title">No tasks due today!</div>
          <div class="empty-state-desc">You're clear for today or check your upcoming deadlines.</div>
          <button class="btn-empty-add" onclick="switchView('add-task')">+ Add New Task</button>
        </div>
      `;
    } else {
      todayTasksListEl.innerHTML = todayTasks.map(createTaskCardHTML).join('');
    }
  }

  // Render Upcoming Tasks (including any overdue tasks at top)
  const combinedUpcoming = [...pastPendingTasks, ...upcomingTasks];
  if (upcomingCountBadge) upcomingCountBadge.textContent = combinedUpcoming.length;
  if (upcomingTasksListEl) {
    if (combinedUpcoming.length === 0) {
      upcomingTasksListEl.innerHTML = `
        <div class="empty-state-box">
          <div class="empty-state-emoji">📅</div>
          <div class="empty-state-title">No upcoming tasks found</div>
          <div class="empty-state-desc">Stay ahead of the curve by adding upcoming assignments.</div>
          <button class="btn-empty-add" onclick="switchView('add-task')">+ Add New Task</button>
        </div>
      `;
    } else {
      upcomingTasksListEl.innerHTML = combinedUpcoming.map(createTaskCardHTML).join('');
    }
  }

  // Update Stats & Progress
  updateStatsAndProgress();
}

// Toggle Task Complete
window.toggleTaskComplete = function(taskId) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

  task.completed = !task.completed;
  saveTasks();

  // If we're on the dashboard, re-render
  if (currentView === 'dashboard') {
    renderDashboard();
  } else if (currentView === 'planner') {
    renderPlanner();
  }

  updateStatsAndProgress();
  showToast(task.completed ? 'Task Marked Complete! 🎉' : 'Task Marked Pending');
};

// Delete Task
window.deleteTask = function(taskId) {
  const index = tasks.findIndex(t => t.id === taskId);
  if (index === -1) return;

  const deletedTitle = tasks[index].title;
  tasks.splice(index, 1);
  saveTasks();

  if (currentView === 'dashboard') {
    renderDashboard();
  } else if (currentView === 'planner') {
    renderPlanner();
  }

  updateStatsAndProgress();
  showToast(`Deleted "${deletedTitle}"`, 'info');
};

// Filter Subject Selection
window.setSubjectFilter = function(subjectName) {
  currentFilter = subjectName;

  document.querySelectorAll('.filter-pill').forEach(btn => {
    if (btn.getAttribute('data-subject') === subjectName) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  renderDashboard();
};

// ========================================================
// ADD TASK FORM INITIALIZATION & SUBMIT
// ========================================================
function initAddTaskForm() {
  const form = document.getElementById('addTaskForm');
  if (!form) return;

  // Set default due date to today
  const dueDateInput = document.getElementById('taskDueDate');
  const dueTimeInput = document.getElementById('taskDueTime');
  
  if (dueDateInput && !dueDateInput.value) {
    dueDateInput.value = getTodayString();
  }
  if (dueTimeInput && !dueTimeInput.value) {
    dueTimeInput.value = '17:00';
  }

  // Priority radio selection buttons
  const priorityOptions = document.querySelectorAll('.priority-option-label');
  priorityOptions.forEach(opt => {
    opt.classList.remove('selected');
    const radio = opt.querySelector('input[type="radio"]');
    if (radio && radio.checked) {
      opt.classList.add('selected');
    }
  });
}

// Add Task Form Submit Handler
function setupAddTaskForm() {
  const form = document.getElementById('addTaskForm');
  if (!form) return;

  // Setup click styling for priority radio buttons
  document.querySelectorAll('.priority-option-label').forEach(label => {
    label.addEventListener('click', () => {
      document.querySelectorAll('.priority-option-label').forEach(l => l.classList.remove('selected'));
      label.classList.add('selected');
      const radio = label.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const titleInput = document.getElementById('taskTitle');
    const subjectInput = document.getElementById('taskSubject');
    const typeInput = document.getElementById('taskType');
    const dueDateInput = document.getElementById('taskDueDate');
    const dueTimeInput = document.getElementById('taskDueTime');
    const notesInput = document.getElementById('taskNotes');
    const selectedPriorityRadio = document.querySelector('input[name="taskPriority"]:checked');

    const title = titleInput.value.trim();
    const subject = subjectInput.value;
    const type = typeInput.value;
    const dueDate = dueDateInput.value;
    const dueTime = dueTimeInput.value;
    const notes = notesInput ? notesInput.value.trim() : '';
    const priority = selectedPriorityRadio ? selectedPriorityRadio.value : 'medium';

    // Validation
    if (!title) {
      alert('Please enter a task title.');
      titleInput.focus();
      return;
    }

    if (!dueDate) {
      alert('Please select a due date.');
      dueDateInput.focus();
      return;
    }

    const newTask = {
      id: 'task-' + Date.now(),
      title,
      subject,
      type,
      dueDate,
      dueTime: dueTime || '17:00',
      priority,
      notes,
      completed: false,
      createdAt: Date.now()
    };

    tasks.push(newTask);
    saveTasks();

    // Reset Form
    form.reset();
    initAddTaskForm();

    // Show success notification & navigate back to dashboard
    showToast('Task Added Successfully!', 'success');
    switchView('dashboard');
  });
}

// ========================================================
// PLANNER / CALENDAR IMPLEMENTATION
// ========================================================
function renderPlanner() {
  const calendarGridEl = document.getElementById('calendarGrid');
  const currentMonthLabelEl = document.getElementById('currentMonthLabel');
  const dayDetailsTitleEl = document.getElementById('dayDetailsTitle');
  const dayTasksContainerEl = document.getElementById('dayTasksContainer');

  if (!calendarGridEl || !currentMonthLabelEl) return;

  const year = calendarCurrentDate.getFullYear();
  const month = calendarCurrentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  currentMonthLabelEl.textContent = `${monthNames[month]} ${year}`;

  // Calculate calendar days
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday
  // Convert to Monday-start index: Mon=0, Tue=1, ..., Sun=6
  const startOffset = (firstDayIndex === 0 ? 6 : firstDayIndex - 1);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  calendarGridEl.innerHTML = '';

  const todayStr = getTodayString();

  // 1. Previous Month Filler Days
  for (let i = startOffset - 1; i >= 0; i--) {
    const dayNum = daysInPrevMonth - i;
    const prevMonthIdx = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const dateStr = `${prevYear}-${String(prevMonthIdx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell other-month';
    cell.innerHTML = `<span class="day-number">${dayNum}</span>`;
    calendarGridEl.appendChild(cell);
  }

  // 2. Current Month Days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayTasks = tasks.filter(t => t.dueDate === dateStr);

    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell';
    if (dateStr === todayStr) cell.classList.add('today');
    if (dateStr === selectedPlannerDate) cell.classList.add('selected');
    if (dayTasks.length > 0) cell.classList.add('has-tasks');

    let dotsHTML = '';
    if (dayTasks.length > 0) {
      dotsHTML = `<div class="day-tasks-indicator">` +
        dayTasks.slice(0, 3).map(t => `<span class="task-dot ${t.priority || 'medium'}"></span>`).join('') +
        `</div>`;
    }

    cell.innerHTML = `
      <span class="day-number">${d}</span>
      ${dotsHTML}
    `;

    cell.addEventListener('click', () => {
      selectedPlannerDate = dateStr;
      renderPlanner();
    });

    calendarGridEl.appendChild(cell);
  }

  // 3. Next Month Filler Days to complete 35 or 42 grid cells
  const totalCellsSoFar = startOffset + daysInMonth;
  const targetCells = totalCellsSoFar > 35 ? 42 : 35;
  const nextMonthDays = targetCells - totalCellsSoFar;

  for (let n = 1; n <= nextMonthDays; n++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell other-month';
    cell.innerHTML = `<span class="day-number">${n}</span>`;
    calendarGridEl.appendChild(cell);
  }

  // Render Selected Day Tasks in side panel
  renderSelectedDayTasks();
}

function renderSelectedDayTasks() {
  const dayDetailsTitleEl = document.getElementById('dayDetailsTitle');
  const dayTasksContainerEl = document.getElementById('dayTasksContainer');

  if (!dayDetailsTitleEl || !dayTasksContainerEl) return;

  const dateFormatted = formatDateDisplay(selectedPlannerDate, '');
  dayDetailsTitleEl.textContent = `Tasks for ${dateFormatted}`;

  const dayTasks = tasks.filter(t => t.dueDate === selectedPlannerDate);

  if (dayTasks.length === 0) {
    dayTasksContainerEl.innerHTML = `
      <div class="empty-state-box" style="padding: 1.5rem 1rem;">
        <div class="empty-state-emoji" style="font-size: 1.6rem;">📝</div>
        <div class="empty-state-title" style="font-size: 0.95rem;">No tasks scheduled</div>
        <div class="empty-state-desc" style="font-size: 0.82rem; margin-bottom: 0.8rem;">Nothing due on this date.</div>
      </div>
    `;
  } else {
    dayTasksContainerEl.innerHTML = dayTasks.map(createTaskCardHTML).join('');
  }
}

// Reset Demo Data Helper
window.resetDemoData = function() {
  if (confirm('Reset study tasks back to the default example tasks?')) {
    localStorage.removeItem(STORAGE_KEY);
    tasks = getInitialTasks();
    saveTasks();
    renderDashboard();
    renderPlanner();
    showToast('Reset to demo study tasks', 'info');
  }
};

// Global Initialization
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();

  // Header dynamic greeting
  const hour = new Date().getHours();
  let greetingTime = 'Morning';
  if (hour >= 12 && hour < 17) greetingTime = 'Afternoon';
  else if (hour >= 17) greetingTime = 'Evening';

  const greetingEl = document.getElementById('heroGreetingTitle');
  if (greetingEl) {
    greetingEl.textContent = `Good ${greetingTime}, ${USER_NAME} 👋`;
  }

  // Current Date display in hero
  const todayDateBadge = document.getElementById('heroDateBadge');
  if (todayDateBadge) {
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    todayDateBadge.innerHTML = `📅 ${new Date().toLocaleDateString('en-US', options)}`;
  }

  // Nav Links click handlers
  document.querySelectorAll('[data-nav-target]').forEach(elem => {
    elem.addEventListener('click', (e) => {
      e.preventDefault();
      const targetView = elem.getAttribute('data-nav-target');
      if (targetView) switchView(targetView);
    });
  });

  // Mobile Menu Toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileNavDrawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      mobileDrawer.classList.toggle('open');
    });
  }

  // Planner navigation buttons
  const prevMonthBtn = document.getElementById('btnPrevMonth');
  const nextMonthBtn = document.getElementById('btnNextMonth');
  const todayMonthBtn = document.getElementById('btnTodayMonth');

  if (prevMonthBtn) {
    prevMonthBtn.addEventListener('click', () => {
      calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() - 1);
      renderPlanner();
    });
  }

  if (nextMonthBtn) {
    nextMonthBtn.addEventListener('click', () => {
      calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() + 1);
      renderPlanner();
    });
  }

  if (todayMonthBtn) {
    todayMonthBtn.addEventListener('click', () => {
      calendarCurrentDate = new Date();
      selectedPlannerDate = getTodayString();
      renderPlanner();
    });
  }

  // Setup Add Task Form
  setupAddTaskForm();

  // Initial render
  renderDashboard();
});
