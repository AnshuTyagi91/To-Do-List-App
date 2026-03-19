// script.js
class TodoApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('protodo-tasks')) || [];
        this.currentFilter = 'all';
        this.editIndex = -1;
        this.init();
    }

    init() {
        this.bindEvents();
        this.render();
        this.updateStats();
    }

    bindEvents() {
        // Input events
        const taskInput = document.getElementById('taskInput');
        const addBtn = document.getElementById('addBtn');

        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        addBtn.addEventListener('click', () => this.addTask());

        // Filter events
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        // Bulk actions
        document.getElementById('clearCompleted').addEventListener('click', () => this.clearCompleted());
        document.getElementById('deleteAll').addEventListener('click', () => this.deleteAll());

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', this.toggleTheme);

        // Modal events
        document.getElementById('saveEdit').addEventListener('click', () => this.saveEdit());
        document.getElementById('cancelEdit').addEventListener('click', () => this.closeModal());
        document.querySelector('.close-modal').addEventListener('click', () => this.closeModal());

        // Prevent modal close on input click
        document.getElementById('editInput').addEventListener('click', (e) => e.stopPropagation());
    }

    addTask() {
        const input = document.getElementById('taskInput');
        const text = input.value.trim();

        if (!text) {
            input.classList.add('bounce');
            setTimeout(() => input.classList.remove('bounce'), 600);
            return;
        }

        const task = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        input.value = '';
        this.save();
        this.render();
        this.updateStats();

        // Add bounce animation to new task
        setTimeout(() => {
            const firstTask = document.querySelector('.task-item');
            if (firstTask) firstTask.classList.add('bounce');
        }, 100);
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.save();
            this.render();
            this.updateStats();
        }
    }

    editTask(id) {
        this.editIndex = this.tasks.findIndex(t => t.id === id);
        if (this.editIndex !== -1) {
            const modal = document.getElementById('editModal');
            const editInput = document.getElementById('editInput');
            editInput.value = this.tasks[this.editIndex].text;
            modal.classList.add('active');
            editInput.focus();
        }
    }

    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.save();
            this.render();
            this.updateStats();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        this.render();
    }

    clearCompleted() {
        if (confirm('Delete all completed tasks?')) {
            this.tasks = this.tasks.filter(t => !t.completed);
            this.save();
            this.render();
            this.updateStats();
        }
    }

    deleteAll() {
        if (confirm('Delete ALL tasks? This action cannot be undone!')) {
            this.tasks = [];
            this.save();
            this.render();
            this.updateStats();
        }
    }

    saveEdit() {
        const editInput = document.getElementById('editInput');
        const newText = editInput.value.trim();

        if (!newText) return;

        if (this.editIndex !== -1) {
            this.tasks[this.editIndex].text = newText;
            this.save();
            this.render();
            this.closeModal();
        }
    }

    closeModal() {
        document.getElementById('editModal').classList.remove('active');
        this.editIndex = -1;
    }

    toggleTheme() {
        const body = document.body;
        const icon = document.getElementById('themeToggle').querySelector('i');
        const isDark = body.getAttribute('data-theme') === 'dark';

        if (isDark) {
            body.removeAttribute('data-theme');
            icon.className = 'fas fa-moon';
            localStorage.setItem('theme', 'light');
        } else {
            body.setAttribute('data-theme', 'dark');
            icon.className = 'fas fa-sun';
            localStorage.setItem('theme', 'dark');
        }
    }

    save() {
        localStorage.setItem('protodo-tasks', JSON.stringify(this.tasks));
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'pending': return this.tasks.filter(t => !t.completed);
            case 'completed': return this.tasks.filter(t => t.completed);
            default: return this.tasks;
        }
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
    }

    render() {
        const tasksList = document.getElementById('tasksList');
        const emptyState = document.getElementById('emptyState');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            tasksList.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        tasksList.style.display = 'block';
        emptyState.style.display = 'none';

        tasksList.innerHTML = filteredTasks.map(task => `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <div class="task-content" onclick="app.toggleTask(${task.id})">
                    <div class="task-checkbox ${task.completed ? 'checked' : ''}"></div>
                    <span class="task-text">${this.escapeHtml(task.text)}</span>
                </div>
                <div class="task-actions">
                    <button class="action-btn edit-btn" onclick="app.editTask(${task.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" onclick="app.deleteTask(${task.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </li>
        `).join('');

        // Re-bind modal backdrop click
        document.getElementById('editModal').onclick = (e) => {
            if (e.target === e.currentTarget) this.closeModal();
        };
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TodoApp();

    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        document.getElementById('themeToggle').querySelector('i').className = 'fas fa-sun';
    }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        app.closeModal();
    }
});
