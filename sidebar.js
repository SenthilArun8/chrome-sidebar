// DOM Elements
const addTaskToggle = document.getElementById('addTaskToggle');
const formContainer = document.getElementById('formContainer');
const addTaskForm = document.getElementById('addTaskForm');
const cancelFormBtn = document.getElementById('cancelFormBtn');
const tasksList = document.getElementById('tasksList');
const emptyState = document.getElementById('emptyState');
const pendingCountBadge = document.getElementById('pendingCount');
const pendingTasksIndicator = document.getElementById('pendingTasksIndicator');
const rescheduleBtn = document.getElementById('rescheduleBtn');

// Navigation
const navHome = document.getElementById('navHome');
const navTimer = document.getElementById('navTimer');
const navClasses = document.getElementById('navClasses');
const homeView = document.getElementById('homeView');
const timerView = document.getElementById('timerView');
const classesView = document.getElementById('classesView');
const notesView = document.getElementById('notesView');

// Timer Elements
const timerH = document.getElementById('timerH');
const timerM = document.getElementById('timerM');
const timerS = document.getElementById('timerS');
const inputH = document.getElementById('inputH');
const inputM = document.getElementById('inputM');
const inputS = document.getElementById('inputS');
const startTimerBtn = document.getElementById('startTimerBtn');
const resetTimerBtn = document.getElementById('resetTimerBtn');

// Modal Elements
const confirmModal = document.getElementById('confirmModal');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

// Storage Abstraction
const StorageService = {
  get: (key, callback) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get([key], callback);
    } else {
      const data = localStorage.getItem(key);
      callback({ [key]: data ? JSON.parse(data) : null });
    }
  },
  set: (data, callback) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set(data, callback);
    } else {
      Object.keys(data).forEach(k => {
        localStorage.setItem(k, JSON.stringify(data[k]));
      });
      if (callback) callback();
    }
  }
};

// State
let tasks = [];
let notes = [];
let activeNoteId = null;
let dragStartIndex;
let pendingDeleteTaskId = null;
let showAllPending = false;
let timerInterval = null;
let timerTotalSeconds = 0;

// Custom Component Logic
function setupCustomComponents() {
  setupCustomSelect('categorySelect', 'taskCategory');
  setupCustomDatePicker('datePicker', 'taskDueDate');
}

function setupCustomSelect(containerId, inputId) {
  const container = document.getElementById(containerId);
  const input = document.getElementById(inputId);
  const trigger = container.querySelector('.select-trigger');
  const optionsContainer = container.querySelector('.select-options');
  const options = container.querySelectorAll('.option');
  const selectedText = container.querySelector('.selected-text');

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    closeAllDropdowns(container);
    optionsContainer.classList.toggle('hidden');
    trigger.classList.toggle('active');
  });

  options.forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      const value = opt.dataset.value;
      const text = opt.textContent;
      input.value = value;
      selectedText.textContent = text;
      options.forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      optionsContainer.classList.add('hidden');
      trigger.classList.remove('active');
    });
  });
}

let calendarDate = new Date();
let selectedDate = new Date();

function setupCustomDatePicker(containerId, inputId) {
  const container = document.getElementById(containerId);
  const input = document.getElementById(inputId);
  const trigger = container.querySelector('.date-trigger');
  const dropdown = container.querySelector('.calendar-dropdown');
  const selectedText = container.querySelector('.selected-date');
  const prevBtn = container.querySelector('.prev-month');
  const nextBtn = container.querySelector('.next-month');
  const currentMonthEl = container.querySelector('.current-month');
  const grid = container.querySelector('.calendar-grid');

  const todayStr = selectedDate.toISOString().split('T')[0];
  input.value = todayStr;
  selectedText.textContent = "Today";

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    closeAllDropdowns(container);
    dropdown.classList.toggle('hidden');
    if (!dropdown.classList.contains('hidden')) {
      renderCalendar(grid, currentMonthEl, input);
    }
  });

  prevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar(grid, currentMonthEl, input);
  });

  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar(grid, currentMonthEl, input);
  });
}

function renderCalendar(gridEl, titleEl, inputEl) {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  titleEl.textContent = `${monthNames[month]} ${year}`;
  gridEl.innerHTML = '';
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  days.forEach(d => {
    const el = document.createElement('div');
    el.className = 'calendar-day-label';
    el.textContent = d;
    gridEl.appendChild(el);
  });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let i = 0; i < firstDay; i++) {
    const el = document.createElement('div');
    el.className = 'calendar-day empty';
    gridEl.appendChild(el);
  }
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const selectedStr = inputEl.value;

  for (let d = 1; d <= daysInMonth; d++) {
    const el = document.createElement('div');
    el.className = 'calendar-day';
    el.textContent = d;
    const cellDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (cellDateStr === todayStr) el.classList.add('today');
    if (cellDateStr === selectedStr) el.classList.add('selected');
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      inputEl.value = cellDateStr;
      const container = inputEl.closest('.custom-date-picker-container');
      const textSpan = container.querySelector('.selected-date');
      if (cellDateStr === todayStr) {
        textSpan.textContent = "Today";
      } else {
        const dateObj = new Date(year, month, d);
        textSpan.textContent = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
      container.querySelector('.calendar-dropdown').classList.add('hidden');
    });
    gridEl.appendChild(el);
  }
}

function closeAllDropdowns(exceptContainer) {
  document.querySelectorAll('.select-options, .calendar-dropdown').forEach(el => {
    if (!exceptContainer || !exceptContainer.contains(el)) el.classList.add('hidden');
  });
}

document.addEventListener('click', () => closeAllDropdowns(null));

document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  loadNotes();
  setupEventListeners();
  setupCustomComponents();
});

function setupEventListeners() {
  // Navigation
  navHome.addEventListener('click', () => showPage('home'));
  navTimer.addEventListener('click', () => showPage('timer'));
  navClasses.addEventListener('click', () => showPage('classes'));

  const navNotes = document.getElementById('navNotes');
  if (navNotes) navNotes.addEventListener('click', () => showPage('notes'));

  addTaskToggle.addEventListener('click', toggleForm);
  addTaskForm.addEventListener('submit', handleAddTask);
  cancelFormBtn.addEventListener('click', toggleForm);
  pendingTasksIndicator.addEventListener('click', togglePendingView);
  rescheduleBtn.addEventListener('click', handleRescheduleOverdue);
  confirmDeleteBtn.addEventListener('click', confirmDeleteTask);
  cancelDeleteBtn.addEventListener('click', closeDeleteModal);
  confirmModal.addEventListener('click', (e) => {
    if (e.target === confirmModal) closeDeleteModal();
  });

  // Timer Controls
  startTimerBtn.addEventListener('click', toggleTimer);
  resetTimerBtn.addEventListener('click', resetTimer);

  // Classes View Controls
  setupClassesViewListeners();

  // Notes View Controls
  setupNotesViewListeners();
}

// Navigation Logic
function showPage(page) {
  if (page === 'home') {
    homeView.classList.remove('hidden');
    timerView.classList.add('hidden');
    classesView.classList.add('hidden');
    navHome.classList.add('active');
    navTimer.classList.remove('active');
    navClasses.classList.remove('active');
    addTaskToggle.classList.remove('hidden'); // Show add button
  } else if (page === 'timer') {
    homeView.classList.add('hidden');
    timerView.classList.remove('hidden');
    classesView.classList.add('hidden');
    navHome.classList.remove('active');
    navTimer.classList.add('active');
    navClasses.classList.remove('active');
    addTaskToggle.classList.add('hidden'); // Hide add button in timer
  } else if (page === 'classes') {
    homeView.classList.add('hidden');
    timerView.classList.add('hidden');
    classesView.classList.remove('hidden');
    navHome.classList.remove('active');
    navTimer.classList.remove('active');
    navClasses.classList.add('active');
    addTaskToggle.classList.add('hidden'); // Hide add button in classes
  } else if (page === 'notes') {
    homeView.classList.add('hidden');
    timerView.classList.add('hidden');
    classesView.classList.add('hidden');
    notesView.classList.remove('hidden');
    navHome.classList.remove('active');
    navTimer.classList.remove('active');
    navClasses.classList.remove('active');
    if (navNotes) navNotes.classList.add('active');
    addTaskToggle.classList.add('hidden'); // Hide add button in notes
  }
}

// Timer Logic
function toggleTimer() {
  if (timerInterval) {
    // Pause
    clearInterval(timerInterval);
    timerInterval = null;
    startTimerBtn.textContent = "Start";
    startTimerBtn.style.color = "black";
    startTimerBtn.style.background = "white";
  } else {
    // Start
    if (timerTotalSeconds === 0) {
      // Read Inputs
      const h = parseInt(inputH.value) || 0;
      const m = parseInt(inputM.value) || 0;
      const s = parseInt(inputS.value) || 0;
      timerTotalSeconds = (h * 3600) + (m * 60) + s;

      if (timerTotalSeconds <= 0) return;
    }

    startTimerBtn.textContent = "Pause";
    // Optional: style change for active state
    startTimerBtn.style.background = "var(--accent-blue)";
    startTimerBtn.style.color = "white";

    timerInterval = setInterval(() => {
      timerTotalSeconds--;
      updateTimerDisplay();
      if (timerTotalSeconds <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        startTimerBtn.textContent = "Start";
        // Play sound?
      }
    }, 1000);
    updateTimerDisplay(); // Immediate update
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerTotalSeconds = 0;
  updateTimerDisplay();
  startTimerBtn.textContent = "Start";
  startTimerBtn.style.color = "black";
  startTimerBtn.style.background = "white";

  // Clear inputs?
  inputH.value = '';
  inputM.value = '';
  inputS.value = '';
}

function updateTimerDisplay() {
  const h = Math.floor(timerTotalSeconds / 3600);
  const m = Math.floor((timerTotalSeconds % 3600) / 60);
  const s = timerTotalSeconds % 60;

  timerH.textContent = String(h).padStart(2, '0');
  timerM.textContent = String(m).padStart(2, '0');
  timerS.textContent = String(s).padStart(2, '0');
}

// ... (Existing Task Functions: toggleForm, loadTasks, saveTasks, handleAddTask, togglePendingView, etc.)
// Re-paste them to ensure file integrity or assume existing structure if partial update.
// For safety, I'll include the essential modifications to `setupEventListeners` and navigation above.
// The rest of the functions should remain as they were in the previous step.

function togglePendingView() {
  showAllPending = !showAllPending;
  pendingTasksIndicator.classList.toggle('active', showAllPending);
  renderTasks();
}

function toggleForm() {
  formContainer.classList.toggle('hidden');
  if (!formContainer.classList.contains('hidden')) {
    document.getElementById('taskTitle').focus();
    addTaskToggle.style.transform = 'rotate(45deg)';
  } else {
    addTaskToggle.style.transform = 'rotate(0deg)';

    // Reset edit mode if closing the form
    if (addTaskForm.dataset.editingId) {
      delete addTaskForm.dataset.editingId;
      const submitBtn = addTaskForm.querySelector('.btn-submit');
      submitBtn.textContent = 'Add Task';
    }
  }
}

function loadTasks() {
  StorageService.get('tasks', (result) => {
    if (result.tasks) {
      tasks = result.tasks;
    }
    renderTasks();
  });
}

function saveTasks() {
  StorageService.set({ tasks: tasks }, () => {
    updateStats();
  });
}

function handleAddTask(e) {
  e.preventDefault();
  const title = document.getElementById('taskTitle').value.trim();
  const category = document.getElementById('taskCategory').value;
  const dueDate = document.getElementById('taskDueDate').value;
  if (!title || !category || !dueDate) return;

  const editingId = addTaskForm.dataset.editingId;

  if (editingId) {
    // Update existing task
    const task = tasks.find(t => t.id === parseInt(editingId));
    if (task) {
      task.title = title;
      task.category = category;
      task.dueDate = dueDate;
    }
    delete addTaskForm.dataset.editingId;

    // Reset button text
    const submitBtn = addTaskForm.querySelector('.btn-submit');
    submitBtn.textContent = 'Add Task';
  } else {
    // Create new task
    const newTask = { id: Date.now(), title, category, dueDate, completed: false, createdAt: Date.now() };
    tasks.unshift(newTask);
  }

  saveTasks();
  toggleForm();
  renderTasks();

  // Reset form
  document.getElementById('taskTitle').value = '';
  const todayStr = new Date().toISOString().split('T')[0];
  document.getElementById('taskDueDate').value = todayStr;
  document.querySelector('.selected-date').textContent = 'Today';
  selectedDate = new Date();
  calendarDate = new Date();
}

function handleRescheduleOverdue() {
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  let changed = false;
  tasks.forEach(task => {
    if (!task.completed && task.dueDate < today) {
      task.dueDate = tomorrowStr;
      changed = true;
    }
  });
  if (changed) {
    saveTasks();
    renderTasks();
  }
}

function initiateDeleteTask(taskId) {
  pendingDeleteTaskId = taskId;
  confirmModal.classList.remove('hidden');
}

function confirmDeleteTask() {
  if (pendingDeleteTaskId) {
    tasks = tasks.filter(task => task.id !== pendingDeleteTaskId);
    saveTasks();
    renderTasks();
  }
  closeDeleteModal();
}

function closeDeleteModal() {
  confirmModal.classList.add('hidden');
  pendingDeleteTaskId = null;
}

function openEditTask(taskId) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

  // Pre-fill the form with existing task data
  document.getElementById('taskTitle').value = task.title;
  document.getElementById('taskCategory').value = task.category;
  document.getElementById('taskDueDate').value = task.dueDate;

  // Update the custom select display
  const categorySelect = document.getElementById('categorySelect');
  const selectedText = categorySelect.querySelector('.selected-text');
  selectedText.textContent = task.category;

  // Update options selection
  categorySelect.querySelectorAll('.option').forEach(opt => {
    opt.classList.remove('selected');
    if (opt.dataset.value === task.category) {
      opt.classList.add('selected');
    }
  });

  // Update date picker display
  const dateContainer = document.getElementById('datePicker');
  const dateText = dateContainer.querySelector('.selected-date');
  const todayStr = new Date().toISOString().split('T')[0];
  if (task.dueDate === todayStr) {
    dateText.textContent = 'Today';
  } else {
    const dateObj = new Date(task.dueDate);
    dateText.textContent = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // Show the form
  formContainer.classList.remove('hidden');
  addTaskToggle.style.transform = 'rotate(45deg)';

  // Store the task ID being edited
  addTaskForm.dataset.editingId = taskId;

  // Change button text
  const submitBtn = addTaskForm.querySelector('.btn-submit');
  submitBtn.textContent = 'Update Task';
}

function toggleTaskCompletion(taskId) {
  const task = tasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}

function handleDragStart(e) {
  dragStartIndex = +this.closest('.task-card').dataset.index;
  this.closest('.task-card').classList.add('dragging');
}

function handleDragEnd(e) {
  this.closest('.task-card').classList.remove('dragging');
  document.querySelectorAll('.task-card').forEach(card => card.classList.remove('drag-over'));
}

function handleDragOver(e) {
  e.preventDefault();
}

function handleDrop(e) {
  e.preventDefault();
  const sourceId = parseInt(document.querySelector('.dragging').dataset.id);
  const targetId = parseInt(this.closest('.task-card').dataset.id);
  reorderTasks(sourceId, targetId);
}

function reorderTasks(sourceId, targetId) {
  const sourceIndex = tasks.findIndex(t => t.id === sourceId);
  const targetIndex = tasks.findIndex(t => t.id === targetId);
  if (sourceIndex > -1 && targetIndex > -1) {
    const [movedTask] = tasks.splice(sourceIndex, 1);
    tasks.splice(targetIndex, 0, movedTask);
    saveTasks();
    renderTasks();
  }
}

function renderTasks() {
  const activeTasks = tasks.filter(task => !task.completed);
  if (activeTasks.length === 0) {
    tasksList.innerHTML = '';
    emptyState.classList.remove('hidden');
    rescheduleBtn.classList.add('hidden');
    updateStats();
    return;
  }
  emptyState.classList.add('hidden');
  if (showAllPending) {
    tasksList.innerHTML = `<h3 class="section-divider">All Pending Tasks</h3>` +
      activeTasks.map((task, i) => createTaskCard(task, i)).join('');
    attachTaskListeners();
    updateStats();
    return;
  }
  const todayStr = new Date().toISOString().split('T')[0];
  const activeOverdueTasks = activeTasks.filter(t => t.dueDate < todayStr);
  const todayTasks = activeTasks.filter(t => t.dueDate === todayStr);
  const futureTasks = activeTasks.filter(t => t.dueDate > todayStr);

  if (activeOverdueTasks.length > 0) {
    rescheduleBtn.classList.remove('hidden');
    rescheduleBtn.classList.add('active');
  } else {
    rescheduleBtn.classList.add('hidden');
    rescheduleBtn.classList.remove('active');
  }
  let html = '';
  const currentZoneTasks = [...activeOverdueTasks, ...todayTasks];
  if (currentZoneTasks.length > 0) {
    html += `<h3 class="section-divider">Today</h3>`;
    html += currentZoneTasks.map(task => createTaskCard(task, tasks.indexOf(task), todayStr)).join('');
  }
  if (futureTasks.length > 0) {
    html += `
      <div class="content-divider-container">
        <div class="halo-light"></div>
        <div class="content-divider"></div>
      </div>
    `;
    html += `<h3 class="section-divider">Upcoming</h3>`;
    html += `<div class="future-tasks-container">`;
    html += futureTasks.map(task => createTaskCard(task, tasks.indexOf(task), todayStr)).join('');
    html += `</div>`;
  }
  tasksList.innerHTML = html;
  attachTaskListeners();
  updateStats();
}

function createTaskCard(task, globalIndex, todayStr) {
  const isOverdue = task.dueDate < (todayStr || new Date().toISOString().split('T')[0]);
  const overdueClass = isOverdue ? 'overdue' : '';
  const dateLabel = isOverdue ? 'Overdue' : formatDueDate(task.dueDate);
  return `
    <div class="task-card ${overdueClass}" draggable="true" data-index="${globalIndex}" data-id="${task.id}">
      <div class="task-checkbox-container">
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
      </div>
      <div class="task-content">
        <div class="task-title" title="${escapeHtml(task.title)}">${escapeHtml(task.title)}</div>
        <div class="task-meta">
          <span class="category-tag">${escapeHtml(task.category)}</span>
          <span class="date-tag">· ${dateLabel}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="edit-btn" aria-label="Edit">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
        </button>
        <button class="delete-btn" aria-label="Delete">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>
      </div>
    </div>
  `;
}

function attachTaskListeners() {
  document.querySelectorAll('.task-card').forEach(card => {
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragover', handleDragOver);
    card.addEventListener('drop', handleDrop);
    card.addEventListener('dragend', handleDragEnd);
    const id = parseInt(card.dataset.id);

    card.querySelector('.edit-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      openEditTask(id);
    });

    card.querySelector('.delete-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      initiateDeleteTask(id);
    });

    card.querySelector('.task-checkbox').addEventListener('change', (e) => {
      e.stopPropagation();
      toggleTaskCompletion(id);
    });
  });
}

function updateStats() {
  const pending = tasks.filter(t => !t.completed).length;
  // Make sure we update the badge which moved to inside the pendingTasksButton?
  // No, we kept the structure similar but added a wrapper.
  // Actually, I moved the badge inside the pendingTasks button.
  // So pendingCountBadge reference needs to be correct.
  // It is const pendingCountBadge = document.getElementById('pendingCount');
  // It should work.
  pendingCountBadge.textContent = pending > 99 ? '99+' : pending;
  if (pending === 0) {
    pendingCountBadge.style.opacity = '0';
  } else {
    pendingCountBadge.style.opacity = '1';
  }
}

function formatDueDate(dueDate) {
  const date = new Date(dueDate);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ====================================================================
// CLASSES VIEW FUNCTIONALITY
// ====================================================================

function setupClassesViewListeners() {
  const toggleAgentBtn = document.getElementById('toggleAgentBtn');
  const syncCalendarBtn = document.getElementById('syncCalendarBtn');
  const saveSettingsBtn = document.getElementById('saveSettingsBtn');
  const testLocationBtn = document.getElementById('testLocationBtn');
  const manualCheckBtn = document.getElementById('manualCheckBtn');
  const toggleMockModeBtn = document.getElementById('toggleMockModeBtn');
  const mockScenarioSelect = document.getElementById('mockScenarioSelect');

  if (toggleAgentBtn) {
    toggleAgentBtn.addEventListener('click', toggleAgent);
  }
  if (syncCalendarBtn) {
    syncCalendarBtn.addEventListener('click', syncCalendar);
  }
  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener('click', saveAgentSettings);
  }
  if (testLocationBtn) {
    testLocationBtn.addEventListener('click', testLocation);
  }
  if (manualCheckBtn) {
    manualCheckBtn.addEventListener('click', manualClassCheck);
  }
  if (toggleMockModeBtn) {
    toggleMockModeBtn.addEventListener('click', toggleMockMode);
  }
  if (mockScenarioSelect) {
    mockScenarioSelect.addEventListener('change', changeMockScenario);
  }

  // Initialize agent when page loads
  initializeAgent();
}

async function initializeAgent() {
  try {
    console.log('Initializing Class Navigation Agent...');

    // Check if API_CONFIG is loaded
    if (typeof API_CONFIG === 'undefined') {
      showTestResult('Error: API configuration not loaded. Please check config/api-config.js', 'error');
      return;
    }

    // Initialize the agent with config
    await window.ClassNavigationAgent.initialize(API_CONFIG);

    updateAgentStatus();
    console.log('Agent initialized successfully');
  } catch (error) {
    console.error('Error initializing agent:', error);
    showTestResult('Error initializing agent: ' + error.message, 'error');
  }
}

async function toggleAgent() {
  const btn = document.getElementById('toggleAgentBtn');
  const statusText = document.getElementById('agentStatusText');
  const statusIndicator = document.getElementById('agentStatusIndicator');

  try {
    if (window.ClassNavigationAgent.isRunning) {
      window.ClassNavigationAgent.stop();
      btn.textContent = 'Start';
      statusIndicator.textContent = 'Stopped';
      statusIndicator.style.color = '#888';
    } else {
      await window.ClassNavigationAgent.start();
      btn.textContent = 'Stop';
      statusIndicator.textContent = 'Running';
      statusIndicator.style.color = '#4CAF50';

      // Load classes immediately
      await syncCalendar();
    }
  } catch (error) {
    console.error('Error toggling agent:', error);
    showTestResult('Error: ' + error.message, 'error');
  }
}

async function syncCalendar() {
  const classesList = document.getElementById('classesList');

  try {
    classesList.innerHTML = '<p>Loading classes...</p>';

    // Fetch upcoming events
    const events = await window.CalendarService.fetchUpcomingEvents(
      API_CONFIG.LOOKAHEAD_HOURS || 12
    );

    console.log('Fetched events:', events);
    console.log('Number of events:', events.length);

    if (events.length === 0) {
      classesList.innerHTML = `
        <div class="empty-state-classes">
          <p>No upcoming classes found</p>
          <p style="font-size: 12px; color: #888;">Make sure your calendar has events with locations</p>
          <p style="font-size: 12px; color: #888;">Looking ${API_CONFIG.LOOKAHEAD_HOURS} hours ahead</p>
        </div>
      `;
      return;
    }

    // Render classes
    renderClasses(events);

  } catch (error) {
    console.error('Error syncing calendar:', error);
    classesList.innerHTML = `
      <div class="empty-state-classes">
        <p>Error loading classes</p>
        <p style="font-size: 12px; color: #f44336;">${error.message}</p>
        <button id="syncCalendarRetryBtn" class="btn-submit">Retry</button>
      </div>
    `;

    // Re-attach event listener to the retry button
    const retryBtn = document.getElementById('syncCalendarRetryBtn');
    if (retryBtn) {
      retryBtn.addEventListener('click', syncCalendar);
    }
  }
}

function renderClasses(events) {
  const classesList = document.getElementById('classesList');

  const html = events.map(event => {
    const startTime = new Date(event.startTime);
    const now = new Date();
    const minutesUntil = Math.floor((startTime - now) / 60000);

    // Format relative time text
    let relativeTime = '';
    if (minutesUntil < 0) relativeTime = 'In progress';
    else if (minutesUntil === 0) relativeTime = 'Starting now';
    else if (minutesUntil < 60) relativeTime = `In ${minutesUntil} min`;
    else relativeTime = `In ${Math.floor(minutesUntil / 60)}h ${minutesUntil % 60}m`;

    return `
      <div class="class-card">
        <div class="class-info-left">
          <div class="class-title">${escapeHtml(event.title)}</div>
          <div class="class-location">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            ${escapeHtml(event.location)}
          </div>
        </div>
        <div class="class-info-right">
          <div class="class-time-big">${formatClassTime(startTime)}</div>
          <div class="class-time-relative">${relativeTime}</div>
        </div>
      </div>
    `;
  }).join('');

  classesList.innerHTML = html;
}

function formatClassTime(date) {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

async function saveAgentSettings() {
  const bufferTime = parseInt(document.getElementById('bufferTimeInput').value);
  const checkInterval = parseInt(document.getElementById('checkIntervalInput').value);

  // Update config
  API_CONFIG.DEFAULT_BUFFER_TIME = bufferTime;
  API_CONFIG.CHECK_INTERVAL_MINUTES = checkInterval;

  // Save to storage
  chrome.storage.local.set({
    agentSettings: {
      bufferTime,
      checkInterval
    }
  }, () => {
    showTestResult('Settings saved successfully!', 'success');

    // Restart agent if running
    if (window.ClassNavigationAgent.isRunning) {
      window.ClassNavigationAgent.stop();
      setTimeout(() => {
        window.ClassNavigationAgent.start();
      }, 500);
    }
  });
}

function toggleMockMode() {
  const btn = document.getElementById('toggleMockModeBtn');
  const mockModeText = document.getElementById('mockModeText');
  const mockScenarioContainer = document.getElementById('mockScenarioContainer');
  const mockStatus = document.getElementById('mockStatus');

  const isCurrentlyEnabled = btn.getAttribute('data-enabled') === 'true';
  const newState = !isCurrentlyEnabled;

  // Update button state
  btn.setAttribute('data-enabled', newState);
  mockModeText.textContent = newState ? 'On' : 'Off';

  // Show/hide scenario selector
  if (newState) {
    mockScenarioContainer.classList.remove('hidden');
    mockStatus.classList.remove('hidden');
  } else {
    mockScenarioContainer.classList.add('hidden');
    mockStatus.classList.add('hidden');
  }

  // Enable/disable mock mode in CalendarService
  if (window.CalendarService) {
    window.CalendarService.setMockMode(newState);

    // Automatically refresh calendar view when toggling
    syncCalendar();

    showTestResult(
      `Mock mode ${newState ? 'enabled' : 'disabled'}. ${newState ? 'Using test data.' : 'Using real calendar.'}`,
      'success'
    );
  } else {
    console.error('CalendarService not available');
  }
}

function changeMockScenario() {
  const select = document.getElementById('mockScenarioSelect');
  const scenario = select.value;

  if (window.MockDataService) {
    window.MockDataService.setScenario(scenario);

    // Refresh calendar view to show new scenario
    syncCalendar();

    const scenarios = window.MockDataService.getAvailableScenarios();
    const scenarioName = scenarios[scenario] || scenario;
    showTestResult(`Switched to scenario: ${scenarioName}`, 'success');
  } else {
    console.error('MockDataService not available');
  }
}

async function testLocation() {
  const testResults = document.getElementById('testResults');
  testResults.innerHTML = '<p>Getting your location...</p>';

  try {
    const location = await window.LocationService.getCurrentLocation(true);

    testResults.innerHTML = `
      <div style="background: rgba(76, 175, 80, 0.1); padding: 12px; border-radius: 8px; margin-top: 12px;">
        <p style="color: #4CAF50; font-weight: bold;">Location Found!</p>
        <p style="font-size: 12px;">Latitude: ${location.lat.toFixed(6)}</p>
        <p style="font-size: 12px;">Longitude: ${location.lng.toFixed(6)}</p>
        <p style="font-size: 12px;">Accuracy: ${Math.round(location.accuracy)}m</p>
      </div>
    `;
  } catch (error) {
    testResults.innerHTML = `
      <div style="background: rgba(244, 67, 54, 0.1); padding: 12px; border-radius: 8px; margin-top: 12px;">
        <p style="color: #f44336; font-weight: bold;">Error:</p>
        <p style="font-size: 12px;">${error.message}</p>
      </div>
    `;
  }
}

async function manualClassCheck() {
  showTestResult('Running manual check...', 'info');

  try {
    await window.ClassNavigationAgent.manualCheck();
    showTestResult('Check completed! See console for details.', 'success');
  } catch (error) {
    showTestResult('Error: ' + error.message, 'error');
  }
}

function showTestResult(message, type = 'info') {
  const testResults = document.getElementById('testResults');

  const colors = {
    success: '#4CAF50',
    error: '#f44336',
    info: '#2196F3'
  };

  testResults.innerHTML = `
    <div style="background: rgba(${type === 'success' ? '76, 175, 80' : type === 'error' ? '244, 67, 54' : '33, 150, 243'}, 0.1);
                padding: 12px; border-radius: 8px; margin-top: 12px;">
      <p style="color: ${colors[type]}; font-size: 13px;">${escapeHtml(message)}</p>
    </div>
  `;
}

function updateAgentStatus() {
  const status = window.ClassNavigationAgent.getStatus();
  const statusIndicator = document.getElementById('agentStatusIndicator');
  const nextCheckTime = document.getElementById('nextCheckTime');

  if (status.isRunning) {
    statusIndicator.textContent = 'Running';
    statusIndicator.style.color = '#4CAF50';
    nextCheckTime.textContent = `Every ${status.config.checkInterval} min`;
  } else {
    statusIndicator.textContent = 'Stopped';
    statusIndicator.style.color = '#888';
    nextCheckTime.textContent = '-';
  }
}
// ====================================================================
// NOTES VIEW FUNCTIONALITY
// ====================================================================

function setupNotesViewListeners() {
  const addNoteBtn = document.getElementById('addNoteBtn');
  const backToNotesBtn = document.getElementById('backToNotesBtn');
  const noteInput = document.getElementById('noteInput');

  if (addNoteBtn) {
    addNoteBtn.addEventListener('click', () => openNoteEditor(null));
  }

  if (backToNotesBtn) {
    backToNotesBtn.addEventListener('click', () => {
      saveCurrentNote();
      showNotesList();
    });
  }

  if (noteInput) {
    // Auto-save on input
    noteInput.addEventListener('input', debounce(() => {
      saveCurrentNote();
    }, 500));
  }
}

function loadNotes() {
  StorageService.get('notes', (result) => {
    if (result.notes) {
      notes = result.notes;
    }
    renderNotes();
  });
}

function saveNotes() {
  StorageService.set({ notes: notes }, () => {
    // console.log('Notes saved');
  });
}

function renderNotes() {
  const notesList = document.getElementById('notesList');
  const emptyStateNotes = document.getElementById('emptyStateNotes');

  if (!notesList) return;

  if (notes.length === 0) {
    notesList.innerHTML = '';
    if (emptyStateNotes) emptyStateNotes.classList.remove('hidden');
    return;
  }

  if (emptyStateNotes) emptyStateNotes.classList.add('hidden');

  notesList.innerHTML = notes.map(note => {
    // First line is title
    const lines = note.content.split('\n');
    const title = lines[0] || 'Untitled Note';
    const preview = lines.slice(1).join(' ').substring(0, 50) + (lines.slice(1).join(' ').length > 50 ? '...' : '');
    const dateStr = new Date(note.modifiedAt).toLocaleDateString();

    return `
      <div class="note-card" data-id="${note.id}">
        <div class="note-content-wrapper">
          <div class="note-title">${escapeHtml(title)}</div>
          <div class="note-preview">${escapeHtml(preview)}</div>
          <div class="note-date">${dateStr}</div>
        </div>
        <button class="delete-note-btn" aria-label="Delete Note">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>
      </div>
    `;
  }).join('');

  // Attach listeners
  document.querySelectorAll('.note-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = parseInt(card.dataset.id);
      openNoteEditor(id);
    });

    const deleteBtn = card.querySelector('.delete-note-btn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = parseInt(card.dataset.id);
        deleteNote(id);
      });
    }
  });
}

function openNoteEditor(noteId) {
  const notesListContainer = document.getElementById('notesListContainer');
  const noteEditorContainer = document.getElementById('noteEditorContainer');
  const noteInput = document.getElementById('noteInput');

  notesListContainer.classList.add('hidden');
  noteEditorContainer.classList.remove('hidden');

  if (noteId) {
    // Edit existing
    activeNoteId = noteId;
    const note = notes.find(n => n.id === noteId);
    noteInput.value = note ? note.content : '';
  } else {
    // New note
    activeNoteId = Date.now();
    noteInput.value = '';
    // Create placeholder note immediately so we have an ID
    const newNote = {
      id: activeNoteId,
      content: '',
      createdAt: Date.now(),
      modifiedAt: Date.now()
    };
    notes.unshift(newNote); // Add to top
  }

  noteInput.focus();
}

function saveCurrentNote() {
  if (!activeNoteId) return;

  const noteInput = document.getElementById('noteInput');
  const content = noteInput.value.trim();

  const noteIndex = notes.findIndex(n => n.id === activeNoteId);
  if (noteIndex !== -1) {
    if (content === '') {
      // Optional: Remove empty notes if user leaves them empty? 
      // For now, let's keep them or maybe remove only on "back" if empty.
    }
    notes[noteIndex].content = content;
    notes[noteIndex].modifiedAt = Date.now();
    saveNotes();
  }
}

function showNotesList() {
  const notesListContainer = document.getElementById('notesListContainer');
  const noteEditorContainer = document.getElementById('noteEditorContainer');

  // Clean up empty notes on exit
  if (activeNoteId) {
    const note = notes.find(n => n.id === activeNoteId);
    if (note && !note.content.trim()) {
      notes = notes.filter(n => n.id !== activeNoteId);
      saveNotes();
    }
  }

  activeNoteId = null;
  noteEditorContainer.classList.add('hidden');
  notesListContainer.classList.remove('hidden');
  renderNotes();
}

function deleteNote(noteId) {
  if (confirm('Are you sure you want to delete this note?')) {
    notes = notes.filter(n => n.id !== noteId);
    saveNotes();
    renderNotes();
  }
}

// Utility for debouncing save
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), wait);
  };
}
