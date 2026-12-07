import { useEffect, useMemo, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'focus-tasks'
const FILTERS = [
  { id: 'open', label: 'Open' },
  { id: 'done', label: 'Done' },
  { id: 'all', label: 'All' },
]

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [draft, setDraft] = useState('')
  const [filter, setFilter] = useState('open')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  const visibleTasks = useMemo(() => {
    if (filter === 'done') return tasks.filter((task) => task.done)
    if (filter === 'open') return tasks.filter((task) => !task.done)
    return tasks
  }, [filter, tasks])

  const openCount = tasks.filter((task) => !task.done).length

  function addTask(event) {
    event.preventDefault()
    const title = draft.trim()
    if (!title) return

    setTasks((current) => [
      { id: crypto.randomUUID(), title, done: false },
      ...current,
    ])
    setDraft('')
    setFilter('open')
  }

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    )
  }

  function removeTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  function clearDone() {
    setTasks((current) => current.filter((task) => !task.done))
  }

  return (
    <main className="app">
      <header className="masthead">
        <p className="eyebrow">Today</p>
        <h1>Focus</h1>
        <p className="lede">
          {openCount === 0
            ? 'Nothing waiting. Add the next thing you want to finish.'
            : `${openCount} ${openCount === 1 ? 'task' : 'tasks'} still open.`}
        </p>
      </header>

      <form className="composer" onSubmit={addTask}>
        <label className="sr-only" htmlFor="task-title">
          New task
        </label>
        <input
          id="task-title"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Write a task and press enter"
          autoComplete="off"
        />
        <button type="submit">Add</button>
      </form>

      <div className="toolbar">
        <div className="filters" role="tablist" aria-label="Filter tasks">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              className={filter === item.id ? 'active' : ''}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="text-button"
          onClick={clearDone}
          disabled={!tasks.some((task) => task.done)}
        >
          Clear done
        </button>
      </div>

      {visibleTasks.length === 0 ? (
        <p className="empty">
          {filter === 'done' ? 'No finished tasks yet.' : 'This list is clear.'}
        </p>
      ) : (
        <ul className="tasks">
          {visibleTasks.map((task) => (
            <li key={task.id} className={task.done ? 'done' : ''}>
              <label>
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => toggleTask(task.id)}
                />
                <span>{task.title}</span>
              </label>
              <button
                type="button"
                className="remove"
                aria-label={`Remove ${task.title}`}
                onClick={() => removeTask(task.id)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
