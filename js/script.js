let tasks = JSON.parse(localStorage.getItem('tasks')) || []; 
let currentPriority = 'Medium';
let currentFilter = 'all';

const taskInput = document.getElementById('taskInput');
const btnAddTask = document.getElementById('btn-task');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const priorityBtn = document.getElementById('priorityBtn');
const searchInput = document.getElementById('search-task');
const statsDisplay = document.getElementById('statsDisplay');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');

document.addEventListener('DOMContentLoaded', () => {
    renderTasks();
});

document.querySelectorAll('#priorityList .dropdown-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        currentPriority = e.target.getAttribute('data-value');
        priorityBtn.textContent = `${currentPriority}`;
    });
});

function addTask() {
    const text = taskInput.value.trim();
    if (text === '') return alert('Please enter a task!');

    const newTask = {
        id: Date.now(),
        text: text,
        priority: currentPriority,
        completed: false, 
        createdAt: new Date().toLocaleString()
    };

    tasks.unshift(newTask); 
    saveAndRender();
    taskInput.value = ''; 
}

btnAddTask.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

function renderTasks() {
    taskList.innerHTML = '';
    const searchText = searchInput.value.toLowerCase(); 

    const filteredTasks = tasks.filter(task => {
        const matchesFilter = (currentFilter === 'all') || (currentFilter === 'active' && !task.completed) ||  (currentFilter === 'completed' && task.completed);
        const matchesSearch = task.text.toLowerCase().includes(searchText);
        return matchesFilter && matchesSearch;
    });

    if (filteredTasks.length === 0) {
        emptyState.classList.remove('d-none');
    } else {
        emptyState.classList.add('d-none');
    }

    filteredTasks.forEach(task => {
        let badgeColor = 'bg-secondary';
        if (task.priority === 'High') badgeColor = 'bg-danger';
        else if (task.priority === 'Medium') badgeColor = 'bg-warning text-dark';
        else badgeColor = 'bg-success';

        const li = document.createElement('li');
        li.className = `list-group-item d-flex align-items-center justify-content-between p-3 border-secondary border-opacity-25 text-white task-item mb-2 rounded-3 ${task.completed ? 'task-completed' : ''}`;
        li.dataset.id = task.id;

        li.innerHTML = `
            <div class="d-flex align-items-center flex-grow-1">
                <input class="form-check-input mt-0 me-3 btn-toggle" type="checkbox" ${task.completed ? 'checked' : ''}>
                <div class="d-flex flex-column">
                    <span class="task-text fs-5">${escapeHtml(task.text)}</span>
                    <small class="text-secondary" style="font-size: 0.75rem;">
                        <span class="badge ${badgeColor} me-1">${task.priority}</span>
                        ${task.createdAt}
                    </small>
                </div>
            </div>
            <div class="d-flex gap-2">
                <button class="btn btn-outline-light btn-sm btn-edit border-0 opacity-50"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-outline-danger btn-sm btn-delete border-0 opacity-50"><i class="bi bi-trash"></i></button>
            </div>
        `;
        taskList.appendChild(li);
    });

    updateStats();
}

taskList.addEventListener('click', (e) => {
    const item = e.target.closest('li');
    if (!item) return;
    const id = parseInt(item.dataset.id);

    if (e.target.closest('.btn-delete')) {
        if (confirm('Delete this task?')) {
            tasks = tasks.filter(t => t.id !== id);
            saveAndRender();
        }
    }
    else if (e.target.closest('.btn-edit')) {
        const task = tasks.find(t => t.id === id);
        const newText = prompt("Edit task:", task.text);
        if (newText && newText.trim()) {
            task.text = newText.trim();
            saveAndRender();
        }
    }
    else if (e.target.classList.contains('btn-toggle')) {
        const task = tasks.find(t => t.id === id);
        task.completed = !task.completed;
        saveAndRender();
    }
});

document.querySelectorAll('input[name="filterBtn"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        currentFilter = e.target.value;
        renderTasks();
    });
});

searchInput.addEventListener('input', renderTasks);

clearCompletedBtn.addEventListener('click', () => {
    if (confirm('Remove all completed tasks?')) {
        tasks = tasks.filter(t => !t.completed);
        saveAndRender();
    }
});

function saveAndRender() {
    localStorage.setItem('tasks', JSON.stringify(tasks)); 
    renderTasks();
}

function updateStats() {
    const total = tasks.length;
    const active = tasks.filter(t => !t.completed).length;
    statsDisplay.textContent = `${total} total : ${active} active`;
    
    const completedCount = total - active;
    clearCompletedBtn.style.display = completedCount > 0 ? 'block' : 'none';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}