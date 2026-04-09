const { useEffect, useState } = React;
const e = React.createElement;

const API_BASE_URL = window.__TASK_API_URL__ || '';
const STORAGE_KEY = 'task-manager.tasks';

function loadStoredTasks() {
  try {
    const rawTasks = localStorage.getItem(STORAGE_KEY);
    return rawTasks ? JSON.parse(rawTasks) : [];
  } catch {
    return [];
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new Error(data?.message || 'Request failed.');
  }

  return data;
}

function TaskFilter({ value, onChange }) {
  const filters = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
  ];

  return e(
    'div',
    { className: 'task-filter', role: 'tablist', 'aria-label': 'Task filter' },
    filters.map((filter) =>
      e(
        'button',
        {
          key: filter.key,
          type: 'button',
          className: value === filter.key ? 'filter-button active' : 'filter-button',
          onClick: () => onChange(filter.key),
        },
        filter.label
      )
    )
  );
}

function TaskForm({ onSubmit, editingTask, onCancel, resetToken }) {
  const [title, setTitle] = useState('');

  useEffect(() => {
    setTitle(editingTask?.title || '');
  }, [editingTask, resetToken]);

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(title);
  }

  return e(
    'form',
    { className: 'task-form', onSubmit: handleSubmit },
    e(
      'label',
      { className: 'field-label', htmlFor: 'task-title' },
      editingTask ? 'Edit task' : 'New task'
    ),
    e(
      'div',
      { className: 'task-form-row' },
      e('input', {
        id: 'task-title',
        type: 'text',
        value: title,
        onChange: (event) => setTitle(event.target.value),
        placeholder: 'Enter a task title',
        'aria-label': 'Task title',
      }),
      e('button', { type: 'submit' }, editingTask ? 'Update' : 'Add Task'),
      editingTask
        ? e(
            'button',
            { type: 'button', className: 'secondary-button', onClick: onCancel },
            'Cancel'
          )
        : null
    )
  );
}

function TaskItem({ task, onToggleComplete, onEdit, onDelete }) {
  const createdAt = new Date(task.createdAt).toLocaleString();

  return e(
    'li',
    { className: task.completed ? 'task-item completed' : 'task-item' },
    e(
      'div',
      { className: 'task-main' },
      e(
        'label',
        { className: 'task-checkbox' },
        e('input', {
          type: 'checkbox',
          checked: task.completed,
          onChange: () => onToggleComplete(task),
        }),
        e('span', { className: 'task-title' }, task.title)
      ),
      e('p', { className: 'task-meta' }, `Created ${createdAt}`)
    ),
    e(
      'div',
      { className: 'task-actions' },
      e(
        'button',
        { type: 'button', className: 'secondary-button', onClick: () => onEdit(task) },
        'Edit'
      ),
      e(
        'button',
        { type: 'button', className: 'danger-button', onClick: () => onDelete(task.id) },
        'Delete'
      )
    )
  );
}

function TaskList({ tasks, hasTasks, onToggleComplete, onEdit, onDelete }) {
  if (tasks.length === 0) {
    return e(
      'p',
      { className: 'empty-state' },
      hasTasks ? 'No tasks match the current filter.' : 'No tasks yet. Add your first task above.'
    );
  }

  return e(
    'ul',
    { className: 'task-list' },
    tasks.map((task) =>
      e(TaskItem, {
        key: task.id,
        task,
        onToggleComplete,
        onEdit,
        onDelete,
      })
    )
  );
}

function App() {
  const [tasks, setTasks] = useState(() => loadStoredTasks());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingTask, setEditingTask] = useState(null);
  const [formResetToken, setFormResetToken] = useState(0);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const storedTasks = loadStoredTasks();
    let isMounted = true;

    async function fetchTasks() {
      try {
        const response = await request('/tasks');
        const serverTasks = Array.isArray(response.data) ? response.data : [];

        if (!isMounted) {
          return;
        }

        if (serverTasks.length > 0) {
          setTasks(serverTasks);
        } else if (storedTasks.length > 0) {
          setTasks(storedTasks);
        }

        setError('');
      } catch (apiError) {
        if (!isMounted) {
          return;
        }

        if (storedTasks.length === 0) {
          setError(apiError.message || 'Failed to load tasks.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchTasks();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSaveTask(title) {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError('Task title is required.');
      return;
    }

    setError('');

    try {
      if (editingTask) {
        const taskId = editingTask.id;
        const response = await request(`/tasks/${taskId}`, {
          method: 'PATCH',
          body: JSON.stringify({ title: trimmedTitle }),
        });

        setTasks((currentTasks) =>
          currentTasks.map((task) => (task.id === taskId ? response.data : task))
        );
        setEditingTask(null);
        setFormResetToken((currentValue) => currentValue + 1);
      } else {
        const response = await request('/tasks', {
          method: 'POST',
          body: JSON.stringify({ title: trimmedTitle }),
        });

        setTasks((currentTasks) => [response.data, ...currentTasks]);
        setFormResetToken((currentValue) => currentValue + 1);
      }
    } catch (apiError) {
      setError(apiError.message || 'Unable to save task.');
    }
  }

  async function handleToggleComplete(task) {
    setError('');

    try {
      const response = await request(`/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !task.completed }),
      });

      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === task.id ? response.data : currentTask
        )
      );
    } catch (apiError) {
      setError(apiError.message || 'Unable to update task.');
    }
  }

  async function handleDeleteTask(taskId) {
    const shouldDelete = window.confirm('Delete this task?');

    if (!shouldDelete) {
      return;
    }

    setError('');

    try {
      await request(`/tasks/${taskId}`, {
        method: 'DELETE',
      });
      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));

      if (editingTask?.id === taskId) {
        setEditingTask(null);
      }
    } catch (apiError) {
      setError(apiError.message || 'Unable to delete task.');
    }
  }

  function handleEditTask(task) {
    setEditingTask(task);
    setError('');
  }

  function handleCancelEdit() {
    setEditingTask(null);
    setFormResetToken((currentValue) => currentValue + 1);
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') {
      return !task.completed;
    }

    if (filter === 'completed') {
      return task.completed;
    }

    return true;
  });

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;

  return e(
    'main',
    { className: 'app-shell' },
    e(
      'section',
      { className: 'app-card' },
      e(
        'header',
        { className: 'app-header' },
        e(
          'div',
          null,
          e('p', { className: 'eyebrow' }, 'Task Manager'),
          e('h1', null, 'Keep track of your day')
        ),
        e(
          'div',
          { className: 'stats' },
          e('span', null, `${totalTasks} total`),
          e('span', null, `${completedTasks} done`)
        )
      ),
      e(TaskForm, {
        onSubmit: handleSaveTask,
        editingTask,
        onCancel: handleCancelEdit,
        resetToken: formResetToken,
      }),
      e(TaskFilter, {
        value: filter,
        onChange: setFilter,
      }),
      error ? e('p', { className: 'error-banner' }, error) : null,
      loading && tasks.length === 0
        ? e('p', { className: 'loading-state' }, 'Loading tasks...')
        : e(TaskList, {
            tasks: filteredTasks,
            hasTasks: totalTasks > 0,
            onToggleComplete: handleToggleComplete,
            onEdit: handleEditTask,
            onDelete: handleDeleteTask,
          })
    )
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  e(React.StrictMode, null, e(App))
);
