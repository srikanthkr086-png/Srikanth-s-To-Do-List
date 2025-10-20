document.addEventListener('DOMContentLoaded', () => {
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskDatetime = document.getElementById('task-datetime');
    const taskList = document.getElementById('task-list');

    // --- Task Structure ---
    // Task Object: { id: Date.now(), text: 'Task content', datetime: 'YYYY-MM-DDTHH:MM', completed: false }

    // Load tasks from Local Storage
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // Initial render of tasks
    renderTasks();

    // --- Event Listeners ---

    // 1. Add Task
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addTask(taskInput.value.trim(), taskDatetime.value);
        taskInput.value = ''; // Clear input field
        taskDatetime.value = ''; // Clear datetime field
    });

    // 2. Handle Completion, Deletion, and Editing (Delegation)
    taskList.addEventListener('click', (e) => {
        const item = e.target.closest('.task-item');
        if (!item) return;

        const taskId = parseInt(item.dataset.id);

        if (e.target.classList.contains('complete-btn')) {
            // Mark Completed
            toggleComplete(taskId);
        } else if (e.target.classList.contains('delete-btn')) {
            // Delete Task
            deleteTask(taskId);
        } else if (e.target.classList.contains('edit-btn')) {
            // Edit Task
            editTask(taskId, item);
        }
    });

    // --- Core Functions ---

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function renderTasks() {
        taskList.innerHTML = ''; // Clear the current list
        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;

            // Format DateTime for display
            const displayDateTime = task.datetime 
                ? new Date(task.datetime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
                : 'No deadline';

            li.innerHTML = `
                <div class="task-content">
                    <span class="task-text">${task.text}</span>
                    <span class="task-datetime-display">${displayDateTime}</span>
                </div>
                <div class="task-actions">
                    <button class="complete-btn" title="Toggle Complete">
                        <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                    </button>
                    <button class="edit-btn" title="Edit Task">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" title="Delete Task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            taskList.appendChild(li);
        });
    }

    function addTask(text, datetime) {
        if (!text) return; // Prevent adding empty tasks

        const newTask = {
            id: Date.now(), // Use timestamp for unique ID
            text: text,
            datetime: datetime || '',
            completed: false
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks();
    }

    function toggleComplete(id) {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks();
    }

    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }

    function editTask(id, listItem) {
        const task = tasks.find(t => t.id === id);
        if (!task) return;

        // Replace task content with editable inputs
        const originalText = task.text;
        const originalDateTime = task.datetime;
        
        // Find existing text/datetime elements
        const contentDiv = listItem.querySelector('.task-content');
        
        // Create new input elements
        const textInput = document.createElement('input');
        textInput.type = 'text';
        textInput.value = originalText;
        textInput.className = 'edit-text-input';
        
        const datetimeInput = document.createElement('input');
        datetimeInput.type = 'datetime-local';
        datetimeInput.value = originalDateTime;
        datetimeInput.className = 'edit-datetime-input';

        // Create Save button
        const saveBtn = document.createElement('button');
        saveBtn.className = 'save-btn';
        saveBtn.innerHTML = '<i class="fas fa-save"></i>';
        saveBtn.title = 'Save Changes';
        
        // Replace content with inputs and change buttons
        contentDiv.innerHTML = '';
        contentDiv.appendChild(textInput);
        contentDiv.appendChild(datetimeInput);
        
        // Replace existing action buttons with Save button temporarily
        const actionsDiv = listItem.querySelector('.task-actions');
        const originalActions = actionsDiv.innerHTML;
        actionsDiv.innerHTML = '';
        actionsDiv.appendChild(saveBtn);
        
        textInput.focus();

        // Save functionality
        saveBtn.addEventListener('click', () => {
            const newText = textInput.value.trim();
            const newDateTime = datetimeInput.value;

            if (newText) {
                task.text = newText;
                task.datetime = newDateTime;
                saveTasks();
                renderTasks(); // Re-render the list
            } else {
                alert('Task text cannot be empty.');
            }
        });
        
        // Optional: Implement keyboard 'Enter' to save
        textInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                saveBtn.click();
            }
        });
    }
});