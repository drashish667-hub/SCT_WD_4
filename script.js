class TodoApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.setupElements();
        this.attachEventListeners();
        this.render();
    }

    setupElements() {
        this.taskForm = document.getElementById('taskForm');
        this.taskInput = document.getElementById('taskInput');
        this.dueDateInput = document.getElementById('dueDateInput');
        this.dueTimeInput = document.getElementById('dueTimeInput');

        this.todayTasks = document.getElementById('todayTasks');
        this.upcomingTasks = document.getElementById('upcomingTasks');
        this.completedTasks = document.getElementById('completedTasks');
        this.noDueTasks = document.getElementById('noDueTasks');

        this.todayCount = document.getElementById('todayCount');
        this.upcomingCount = document.getElementById('upcomingCount');
        this.completedCount = document.getElementById('completedCount');
        this.noDueCount = document.getElementById('noDueCount');

        this.totalTasks = document.getElementById('totalTasks');
        this.completionRate = document.getElementById('completionRate');

        this.clearCompletedBtn = document.getElementById('clearCompletedBtn');
        this.exportBtn = document.getElementById('exportBtn');

        this.editModal = document.getElementById('editModal');
        this.editForm = document.getElementById('editForm');
        this.editTaskId = document.getElementById('editTaskId');
        this.editTaskInput = document.getElementById('editTaskInput');
        this.editDueDateInput = document.getElementById('editDueDateInput');
        this.editDueTimeInput = document.getElementById('editDueTimeInput');
        this.closeModalBtn = document.getElementById('closeModalBtn');
        this.cancelEditBtn = document.getElementById('cancelEditBtn');
    }

    attachEventListeners() {
        this.taskForm.addEventListener('submit', (e) => this.addTask(e));
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        this.exportBtn.addEventListener('click', () => this.exportTasks());
        this.closeModalBtn.addEventListener('click', () => this.closeModal());
        this.cancelEditBtn.addEventListener('click', () => this.closeModal());
        this.editForm.addEventListener('submit', (e) => this.updateTask(e));
    }

    addTask(e) {
        e.preventDefault();

        const taskText = this.taskInput.value.trim();
        const dueDate = this.dueDateInput.value;
        const dueTime = this.dueTimeInput.value;

        if (!taskText) return;

        const task = {
            id: Date.now(),
            text: taskText,
            completed: false,
            dueDate: dueDate || null,
            dueTime: dueTime || null,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.render();

        this.taskInput.value = '';
        this.dueDateInput.value = '';
        this.dueTimeInput.value = '';
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.render();
    }

    openEditModal(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        this.editTaskId.value = id;
        this.editTaskInput.value = task.text;
        this.editDueDateInput.value = task.dueDate || '';
        this.editDueTimeInput.value = task.dueTime || '';

        this.editModal.classList.add('active');
    }

    closeModal() {
        this.editModal.classList.remove('active');
    }

    updateTask(e) {
        e.preventDefault();

        const id = parseInt(this.editTaskId.value);
        const task = this.tasks.find(t => t.id === id);

        if (task) {
            task.text = this.editTaskInput.value.trim();
            task.dueDate = this.editDueDateInput.value;
            task.dueTime = this.editDueTimeInput.value;

            this.saveTasks();
            this.render();
            this.closeModal();
        }
    }

    clearCompleted() {
        this.tasks = this.tasks.filter(t => !t.completed);
        this.saveTasks();
        this.render();
    }

    exportTasks() {
        const csv = this.tasks.map(t => 
            `"${t.text}","${t.dueDate || 'No date'}","${t.dueTime || 'No time'}","${t.completed ? 'Done' : 'Pending'}"`
        ).join('\n');

        const header = '"Task","Due Date","Due Time","Status"\n';
        const fullCsv = header + csv;

        const blob = new Blob([fullCsv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tasks-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    }

    categorizeTask(task) {
        if (task.completed) return 'completed';

        if (!task.dueDate) return 'nodue';

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const dueDate = new Date(task.dueDate);
        dueDate.setHours(0, 0, 0, 0);

        if (dueDate.getTime() === today.getTime()) return 'today';
        if (dueDate.getTime() > today.getTime()) return 'upcoming';

        return 'today';
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => this.toggleTask(task.id));

        const taskText = document.createElement('span');
        taskText.className = 'task-text';
        taskText.textContent = task.text;
        taskText.addEventListener('dblclick', () => this.openEditModal(task.id));

        const metaDiv = document.createElement('div');
        metaDiv.className = 'task-meta';

        if (task.dueDate) {
            const dateObj = new Date(task.dueDate);
            const formattedDate = dateObj.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            });
            
            const timeSpan = document.createElement('span');
            timeSpan.className = 'task-time';
            timeSpan.textContent = task.dueTime ? `${formattedDate} ${task.dueTime}` : formattedDate;
            metaDiv.appendChild(timeSpan);
        }

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'task-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'task-btn';
        editBtn.textContent = '✏️';
        editBtn.addEventListener('click', () => this.openEditModal(task.id));

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-btn';
        deleteBtn.textContent = '🗑️';
        deleteBtn.addEventListener('click', () => this.deleteTask(task.id));

        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(taskText);
        li.appendChild(metaDiv);
        li.appendChild(actionsDiv);

        return li;
    }

    render() {
        this.todayTasks.innerHTML = '';
        this.upcomingTasks.innerHTML = '';
        this.completedTasks.innerHTML = '';
        this.noDueTasks.innerHTML = '';

        const categorized = {
            today: [],
            upcoming: [],
            completed: [],
            nodue: []
        };

        this.tasks.forEach(task => {
            const category = this.categorizeTask(task);
            categorized[category].push(task);
        });

        const renderCategory = (container, tasks) => {
            if (tasks.length === 0) {
                container.innerHTML = '<li class="empty-message">No tasks yet</li>';
            } else {
                tasks.forEach(task => {
                    container.appendChild(this.createTaskElement(task));
                });
            }
        };

        renderCategory(this.todayTasks, categorized.today);
        renderCategory(this.upcomingTasks, categorized.upcoming);
        renderCategory(this.completedTasks, categorized.completed);
        renderCategory(this.noDueTasks, categorized.nodue);

        this.todayCount.textContent = categorized.today.length;
        this.upcomingCount.textContent = categorized.upcoming.length;
        this.completedCount.textContent = categorized.completed.length;
        this.noDueCount.textContent = categorized.nodue.length;

        this.totalTasks.textContent = this.tasks.length;

        const completedCount = this.tasks.filter(t => t.completed).length;
        const rate = this.tasks.length > 0 ? Math.round((completedCount / this.tasks.length) * 100) : 0;
        this.completionRate.textContent = rate + '%';
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    loadTasks() {
        const saved = localStorage.getItem('tasks');
        return saved ? JSON.parse(saved) : [];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
