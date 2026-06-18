import { useEffect, useMemo, useState } from 'react';

const API_BASE_URL = '/api/tasks';

const filterOptions = [
  { label: 'All tasks', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Completed', value: 'completed' },
];

const emptyFormState = {
  title: '',
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [formState, setFormState] = useState(emptyFormState);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTasks = async () => {
      try {
        setIsLoading(true);
        setError('');

        const response = await fetch(API_BASE_URL);
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.message || 'Unable to load tasks.');
        }

        setTasks(Array.isArray(payload.tasks) ? payload.tasks : []);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadTasks();
  }, []);

  const visibleTasks = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch = term.length === 0 || task.title.toLowerCase().includes(term);
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'active' && !task.completed) ||
        (activeFilter === 'completed' && task.completed);

      return matchesSearch && matchesFilter;
    });
  }, [activeFilter, searchTerm, tasks]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = tasks.length - completedCount;

  const createTask = async (event) => {
    event.preventDefault();

    const nextTitle = formState.title.trim();

    if (!nextTitle) {
      setError('Task title cannot be empty.');
      return;
    }

    try {
      setIsSaving(true);
      setError('');

      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: nextTitle }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || 'Unable to create task.');
      }

      setTasks((currentTasks) => [payload.task, ...currentTasks]);
      setFormState(emptyFormState);
    } catch (createError) {
      setError(createError.message);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleTask = async (task) => {
    try {
      setError('');

      const response = await fetch(`${API_BASE_URL}/${task._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed: !task.completed }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || 'Unable to update task.');
      }

      setTasks((currentTasks) =>
        currentTasks.map((item) => (item._id === payload.task._id ? payload.task : item)),
      );
    } catch (toggleError) {
      setError(toggleError.message);
    }
  };

  const startEditing = (task) => {
    setEditingTaskId(task._id);
    setEditingTitle(task.title);
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
    setEditingTitle('');
  };

  const saveTask = async (taskId) => {
    const nextTitle = editingTitle.trim();

    if (!nextTitle) {
      setError('Task title cannot be empty.');
      return;
    }

    try {
      setError('');

      const response = await fetch(`${API_BASE_URL}/${taskId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: nextTitle }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || 'Unable to save changes.');
      }

      setTasks((currentTasks) =>
        currentTasks.map((item) => (item._id === payload.task._id ? payload.task : item)),
      );
      cancelEditing();
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      setError('');

      const response = await fetch(`${API_BASE_URL}/${taskId}`, {
        method: 'DELETE',
      });

      if (!response.ok && response.status !== 204) {
        const payload = await response.json();
        throw new Error(payload.message || 'Unable to delete task.');
      }

      setTasks((currentTasks) => currentTasks.filter((task) => task._id !== taskId));
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  return (
    <main className="shell">
      <div className="backdrop backdrop-one" />
      <div className="backdrop backdrop-two" />

      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">React + Node + MongoDB</p>
          <h1>Task Manager App</h1>
          <p className="hero-text">
            Capture work, track progress, and keep the list clean with a fast full-stack workflow.
          </p>
        </div>

        <div className="stats-grid" aria-label="Task statistics">
          <article>
            <span>Total</span>
            <strong>{tasks.length}</strong>
          </article>
          <article>
            <span>Active</span>
            <strong>{activeCount}</strong>
          </article>
          <article>
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </article>
        </div>
      </section>

      <section className="content-grid">
        <article className="panel panel-form">
          <div className="panel-header">
            <h2>Add task</h2>
            <p>Save a new item directly to MongoDB.</p>
          </div>

          <form className="task-form" onSubmit={createTask}>
            <label className="field-label" htmlFor="task-title">
              Task title
            </label>
            <div className="input-row">
              <input
                id="task-title"
                type="text"
                value={formState.title}
                onChange={(event) => setFormState({ title: event.target.value })}
                placeholder="Write the first task"
                autoComplete="off"
              />
              <button className="primary-button" type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Add task'}
              </button>
            </div>
          </form>

          <div className="toolbar">
            <label className="search-box" htmlFor="task-search">
              <span>Search</span>
              <input
                id="task-search"
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Find a task"
              />
            </label>

            <div className="filter-group" role="tablist" aria-label="Task filters">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={option.value === activeFilter ? 'filter-button active' : 'filter-button'}
                  onClick={() => setActiveFilter(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {error ? <p className="error-banner">{error}</p> : null}
        </article>

        <article className="panel panel-list">
          <div className="panel-header">
            <h2>Tasks</h2>
            <p>{visibleTasks.length} item(s) matched your current view.</p>
          </div>

          {isLoading ? <p className="status-copy">Loading tasks...</p> : null}

          {!isLoading && visibleTasks.length === 0 ? (
            <div className="empty-state">
              <h3>No tasks yet</h3>
              <p>Create your first task to start filling the board.</p>
            </div>
          ) : null}

          <ul className="task-list">
            {visibleTasks.map((task) => {
              const isEditing = editingTaskId === task._id;

              return (
                <li key={task._id} className={task.completed ? 'task-item completed' : 'task-item'}>
                  <label className="task-check">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task)}
                    />
                    <span className="checkmark" />
                  </label>

                  <div className="task-main">
                    {isEditing ? (
                      <input
                        className="edit-input"
                        value={editingTitle}
                        onChange={(event) => setEditingTitle(event.target.value)}
                        autoFocus
                      />
                    ) : (
                      <>
                        <h3>{task.title}</h3>
                        <p>{task.completed ? 'Completed' : 'Active'}</p>
                      </>
                    )}
                  </div>

                  <div className="task-actions">
                    {isEditing ? (
                      <>
                        <button type="button" className="ghost-button" onClick={() => saveTask(task._id)}>
                          Save
                        </button>
                        <button type="button" className="ghost-button" onClick={cancelEditing}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="ghost-button" onClick={() => startEditing(task)}>
                          Edit
                        </button>
                        <button type="button" className="danger-button" onClick={() => deleteTask(task._id)}>
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </article>
      </section>
    </main>
  );
}

export default App;
