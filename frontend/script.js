// ==================== API Client ====================

const API_BASE = '/';

const api = {
    async request(endpoint, options = {}) {
        const url = `${API_BASE}${endpoint}`;
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        });
        if (!response.ok) {
            throw new Error(`API error: ${response.statusText}`);
        }
        return await response.json();
    },

    // Habits
    habits: {
        getAll: () => api.request('habits'),
        get: (id) => api.request(`habits/${id}`),
        create: (data) => api.request('habits', { method: 'POST', body: JSON.stringify(data) }),
        update: (id, data) => api.request(`habits/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (id) => api.request(`habits/${id}`, { method: 'DELETE' }),
    },

    // Habit Logs
    logs: {
        get: (habitId, days = 30) => api.request(`habits/${habitId}/logs?days=${days}`),
        create: (habitId, data) => api.request(`habits/${habitId}/logs`, { method: 'POST', body: JSON.stringify(data) }),
        update: (logId, data) => api.request(`logs/${logId}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (logId) => api.request(`logs/${logId}`, { method: 'DELETE' }),
    },

    // Categories
    categories: {
        getAll: () => api.request('categories'),
        create: (data) => api.request('categories', { method: 'POST', body: JSON.stringify(data) }),
        delete: (id) => api.request(`categories/${id}`, { method: 'DELETE' }),
    },

    // Reminders
    reminders: {
        getAll: (habitId) => api.request(`habits/${habitId}/reminders`),
        create: (habitId, data) => api.request(`habits/${habitId}/reminders`, { method: 'POST', body: JSON.stringify(data) }),
        update: (reminderId, data) => api.request(`reminders/${reminderId}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (reminderId) => api.request(`reminders/${reminderId}`, { method: 'DELETE' }),
    },

    // Statistics
    stats: {
        getAll: () => api.request('stats'),
    },
};

// ==================== UI Manager ====================

const ui = {
    currentView: 'dashboard',
    habits: [],
    categories: [],
    stats: [],

    init() {
        this.setupEventListeners();
        this.loadInitialData();
    },

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.target.dataset.view;
                this.switchView(view);
            });
        });

        // Add Habit Form
        document.getElementById('add-habit-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createHabit();
        });

        document.getElementById('cancel-add-habit').addEventListener('click', () => {
            this.switchView('dashboard');
        });

        // Edit Habit Form
        document.getElementById('edit-habit-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateHabit();
        });

        // Modal Close Buttons
        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.closeModal(modal);
            });
        });

        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.closeModal(modal);
            });
        });

        // View Links
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('view-link')) {
                const view = e.target.dataset.view;
                if (view) {
                    this.switchView(view);
                }
            }
        });
    },

    async loadInitialData() {
        try {
            this.habits = await api.habits.getAll();
            this.categories = await api.categories.getAll();
            this.stats = await api.stats.getAll();
            this.updateCategoryFilter();
            this.switchView('dashboard');
        } catch (error) {
            console.error('Error loading data:', error);
            this.showNotification('Error loading data', 'error');
        }
    },

    switchView(viewName) {
        // Update active nav button
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const activeBtn = document.querySelector(`[data-view="${viewName}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }

        // Update view
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        const viewElement = document.getElementById(viewName);
        if (viewElement) {
            viewElement.classList.add('active');
        }

        this.currentView = viewName;

        // Load view-specific data
        if (viewName === 'dashboard') {
            this.renderDashboard();
        } else if (viewName === 'habits') {
            this.renderHabits();
        } else if (viewName === 'statistics') {
            this.renderStatistics();
        }
    },

    async createHabit() {
        try {
            const name = document.getElementById('habit-name').value;
            const description = document.getElementById('habit-description').value;
            const goal = parseInt(document.getElementById('habit-goal').value);
            const color = document.getElementById('habit-color').value;

            const habitData = { name, description, goal, color, is_active: true };
            const newHabit = await api.habits.create(habitData);

            this.habits.push(newHabit);
            document.getElementById('add-habit-form').reset();
            this.showNotification(`Habit "${name}" created successfully!`, 'success');
            this.switchView('dashboard');
        } catch (error) {
            console.error('Error creating habit:', error);
            this.showNotification('Error creating habit', 'error');
        }
    },

    async updateHabit() {
        try {
            const habitId = parseInt(document.getElementById('edit-habit-id').value);
            const name = document.getElementById('edit-habit-name').value;
            const description = document.getElementById('edit-habit-description').value;
            const goal = parseInt(document.getElementById('edit-habit-goal').value);
            const color = document.getElementById('edit-habit-color').value;

            const updates = { name, description, goal, color };
            const updated = await api.habits.update(habitId, updates);

            const index = this.habits.findIndex(h => h.id === habitId);
            if (index !== -1) {
                this.habits[index] = updated;
            }

            this.closeModal(document.getElementById('edit-habit-modal'));
            this.showNotification('Habit updated successfully!', 'success');
            this.renderHabits();
        } catch (error) {
            console.error('Error updating habit:', error);
            this.showNotification('Error updating habit', 'error');
        }
    },

    async deleteHabit(habitId) {
        if (!confirm('Are you sure you want to delete this habit?')) return;

        try {
            await api.habits.delete(habitId);
            this.habits = this.habits.filter(h => h.id !== habitId);
            this.showNotification('Habit deleted successfully!', 'success');
            this.renderHabits();
            this.renderDashboard();
        } catch (error) {
            console.error('Error deleting habit:', error);
            this.showNotification('Error deleting habit', 'error');
        }
    },

    async logHabitCompletion(habitId) {
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            const logData = {
                date: today.toISOString(),
                completed: true,
                notes: '',
            };

            await api.logs.create(habitId, logData);
            this.showNotification('Habit logged for today!', 'success');
            this.loadInitialData();
        } catch (error) {
            console.error('Error logging habit:', error);
            this.showNotification('Error logging habit', 'error');
        }
    },

    editHabit(habitId) {
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;

        document.getElementById('edit-habit-id').value = habit.id;
        document.getElementById('edit-habit-name').value = habit.name;
        document.getElementById('edit-habit-description').value = habit.description || '';
        document.getElementById('edit-habit-goal').value = habit.goal;
        document.getElementById('edit-habit-color').value = habit.color;

        this.showModal(document.getElementById('edit-habit-modal'));
    },

    updateCategoryFilter() {
        const container = document.getElementById('categories-container');
        container.innerHTML = '';

        this.categories.forEach(category => {
            const label = document.createElement('label');
            label.className = 'checkbox-item';
            label.innerHTML = `
                <input type="checkbox" value="${category.id}" class="category-checkbox">
                <span>${category.name}</span>
            `;
            container.appendChild(label);
        });
    },

    renderDashboard() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let completedToday = 0;
        const todayHabits = this.habits.filter(habit => {
            const log = habit.logs && habit.logs.find(log => {
                const logDate = new Date(log.date);
                logDate.setHours(0, 0, 0, 0);
                return logDate.getTime() === today.getTime();
            });
            if (log && log.completed) completedToday++;
            return habit.is_active;
        });

        const completionRate = todayHabits.length > 0 
            ? Math.round((completedToday / todayHabits.length) * 100)
            : 0;

        // Update stats
        document.querySelector('#today-stats .stat:first-child .stat-value').textContent = completedToday;
        document.querySelector('#today-stats .stat:last-child .stat-value').textContent = completionRate + '%';

        // Render today's habits
        const todayHabitsContainer = document.getElementById('today-habits');
        if (todayHabits.length === 0) {
            todayHabitsContainer.innerHTML = '<p class="empty-state">No habits yet. Create one to get started!</p>';
        } else {
            todayHabitsContainer.innerHTML = todayHabits.map(habit => {
                const log = habit.logs?.find(log => {
                    const logDate = new Date(log.date);
                    logDate.setHours(0, 0, 0, 0);
                    return logDate.getTime() === today.getTime();
                });
                const isCompleted = log && log.completed;

                return `
                    <div class="habit-card ${isCompleted ? 'completed' : ''}" style="border-left-color: ${habit.color}">
                        <h3>${habit.name}</h3>
                        <button 
                            class="log-today-btn ${isCompleted ? 'completed' : ''}"
                            onclick="ui.logHabitCompletion(${habit.id})"
                        >
                            ${isCompleted ? '✓ Completed' : 'Log Today'}
                        </button>
                    </div>
                `;
            }).join('');
        }

        // Render best streaks
        const streaksContainer = document.getElementById('best-streaks');
        const streaks = this.stats
            .sort((a, b) => b.current_streak - a.current_streak)
            .slice(0, 5);

        if (streaks.length === 0) {
            streaksContainer.innerHTML = '<p class="empty-state">No streaks yet</p>';
        } else {
            streaksContainer.innerHTML = streaks.map(stat => `
                <div class="streak-item">
                    <div class="summary-item-name">${stat.habit_name}</div>
                    <div class="summary-item-stats">
                        <span>🔥 Current: ${stat.current_streak} days</span>
                        <span>⭐ Best: ${stat.longest_streak} days</span>
                    </div>
                </div>
            `).join('');
        }

        // Render upcoming reminders
        const remindersContainer = document.getElementById('upcoming-reminders');
        const allReminders = this.habits.flatMap(habit => 
            (habit.reminders || []).map(reminder => ({...reminder, habitName: habit.name}))
        ).filter(r => r.enabled);

        if (allReminders.length === 0) {
            remindersContainer.innerHTML = '<p class="empty-state">No reminders set</p>';
        } else {
            remindersContainer.innerHTML = allReminders.map(reminder => `
                <div class="reminder-item">
                    <div class="summary-item-name">${reminder.habitName}</div>
                    <div class="summary-item-stats">⏰ ${reminder.time}</div>
                </div>
            `).join('');
        }
    },

    renderHabits() {
        const container = document.getElementById('habits-list');
        const activeHabits = this.habits.filter(h => h.is_active);

        if (activeHabits.length === 0) {
            container.innerHTML = '<p class="empty-state">No active habits. <a href="#" class="view-link" data-view="add-habit">Create one now</a></p>';
            return;
        }

        container.innerHTML = activeHabits.map(habit => {
            const stat = this.stats.find(s => s.habit_id === habit.id);
            const currentStreak = stat?.current_streak || 0;
            const completionRate = stat?.completion_rate || 0;

            return `
                <div class="habit-card" style="border-left-color: ${habit.color}">
                    <h3>${habit.name}</h3>
                    <p class="habit-description">${habit.description || 'No description'}</p>
                    
                    <div class="habit-meta">
                        <span class="streak">🔥 ${currentStreak} day streak</span>
                        <span class="completion-rate">${completionRate.toFixed(0)}% done</span>
                    </div>

                    <button class="log-today-btn" onclick="ui.logHabitCompletion(${habit.id})">Log Today</button>

                    <div class="habit-actions">
                        <button class="habit-action-btn" onclick="ui.editHabit(${habit.id})">Edit</button>
                        <button class="habit-action-btn" onclick="ui.viewHabitDetails(${habit.id})">Details</button>
                        <button class="habit-action-btn delete" onclick="ui.deleteHabit(${habit.id})">Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    },

    viewHabitDetails(habitId) {
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;

        const stat = this.stats.find(s => s.habit_id === habitId);
        const detailsContent = document.getElementById('habit-details-content');

        detailsContent.innerHTML = `
            <div class="habit-details">
                <p><strong>Name:</strong> ${habit.name}</p>
                <p><strong>Description:</strong> ${habit.description || 'N/A'}</p>
                <p><strong>Goal:</strong> ${habit.goal} days/week</p>
                <p><strong>Current Streak:</strong> 🔥 ${stat?.current_streak || 0} days</p>
                <p><strong>Longest Streak:</strong> ⭐ ${stat?.longest_streak || 0} days</p>
                <p><strong>Total Completed:</strong> ${stat?.total_completed || 0}</p>
                <p><strong>Completion Rate:</strong> ${stat?.completion_rate.toFixed(1) || 0}%</p>
                <p><strong>Created:</strong> ${new Date(habit.created_at).toLocaleDateString()}</p>
            </div>
        `;

        document.getElementById('habit-details-name').textContent = habit.name;
        this.showModal(document.getElementById('habit-details-modal'));
    },

    renderStatistics() {
        const statsContainer = document.getElementById('habit-summary');
        
        if (this.stats.length === 0) {
            statsContainer.innerHTML = '<p class="empty-state">No data yet</p>';
            this.renderCharts([]);
            return;
        }

        statsContainer.innerHTML = this.stats.map(stat => `
            <div class="summary-item">
                <div class="summary-item-name">${stat.habit_name}</div>
                <div class="summary-item-stats">
                    <span>✅ ${stat.total_completed}/${stat.total_logs}</span>
                    <span>🔥 ${stat.current_streak} days</span>
                    <span>📊 ${stat.completion_rate.toFixed(1)}%</span>
                </div>
            </div>
        `).join('');

        this.renderCharts(this.stats);
    },

    renderCharts(stats) {
        // Destroy existing charts if they exist
        if (window.completionChartInstance) {
            window.completionChartInstance.destroy();
        }
        if (window.progressChartInstance) {
            window.progressChartInstance.destroy();
        }

        if (stats.length === 0) return;

        // Completion Rate Chart
        const completionCtx = document.getElementById('completionChart');
        if (completionCtx) {
            const completionData = stats.map(s => s.completion_rate);
            const habitNames = stats.map(s => s.habit_name);
            const colors = stats.map((_, i) => {
                const hue = (i * 360) / stats.length;
                return `hsl(${hue}, 70%, 60%)`;
            });

            window.completionChartInstance = new Chart(completionCtx, {
                type: 'doughnut',
                data: {
                    labels: habitNames,
                    datasets: [{
                        data: completionData,
                        backgroundColor: colors,
                        borderColor: '#fff',
                        borderWidth: 2,
                    }],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                        },
                    },
                },
            });
        }

        // Progress Chart
        const progressCtx = document.getElementById('progressChart');
        if (progressCtx) {
            const streakData = stats.map(s => s.current_streak);
            const habitNames = stats.map(s => s.habit_name);

            window.progressChartInstance = new Chart(progressCtx, {
                type: 'bar',
                data: {
                    labels: habitNames,
                    datasets: [{
                        label: 'Current Streak (days)',
                        data: streakData,
                        backgroundColor: '#3498db',
                        borderColor: '#2980b9',
                        borderWidth: 1,
                    }],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    indexAxis: 'y',
                    scales: {
                        x: {
                            beginAtZero: true,
                        },
                    },
                    plugins: {
                        legend: {
                            display: false,
                        },
                    },
                },
            });
        }
    },

    showModal(modal) {
        modal.classList.add('show');
    },

    closeModal(modal) {
        modal.classList.remove('show');
    },

    showNotification(message, type = 'info') {
        // Simple notification - you can enhance this later with toast notifications
        console.log(`[${type.toUpperCase()}] ${message}`);
        alert(message);
    },
};

// ==================== Initialize ====================

document.addEventListener('DOMContentLoaded', () => {
    ui.init();
});
