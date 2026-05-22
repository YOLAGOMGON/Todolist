import { useEffect, useMemo, useState } from 'react'
import './App.css'
import './styles/components/card.css'
import { Card, type TaskStatus } from './components/Card'

interface Task {
  id: string
  title: string
  status: TaskStatus
  timeSeconds: number
  startedAt: number | null
}

const STORAGE_KEY = 'task-timer-items'

const formatTime = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function App() {
  const [input, setInput] = useState('')
  const [tasks, setTasks] = useState<Task[]>([])
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const parsed: Task[] = JSON.parse(raw)
      const now = Date.now()
      let inProgressFound = false
      const hydrated = parsed.map((task) => {
        if (task.status === 'inProgress' && task.startedAt && !inProgressFound) {
          inProgressFound = true
          const elapsed = Math.floor((now - task.startedAt) / 1000)
          return {
            ...task,
            timeSeconds: task.timeSeconds + Math.max(elapsed, 0),
            startedAt: now,
          }
        }
        if (task.status === 'inProgress') {
          return { ...task, status: 'pending', startedAt: null }
        }
        return task
      })
      setTasks(hydrated)
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now())
    }, 1000)
    return () => window.clearInterval(interval)
  }, [])

  const totalInProgress = useMemo(
    () => tasks.filter((task) => task.status === 'inProgress').length,
    [tasks],
  )

  const addTask = () => {
    const title = input.trim()
    if (!title) return
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      status: 'pending',
      timeSeconds: 0,
      startedAt: null,
    }
    setTasks((prev) => [...prev, newTask])
    setInput('')
  }

  const handleStart = (id: string) => {
    const now = Date.now()
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === id && task.status === 'pending') {
          return { ...task, status: 'inProgress', startedAt: now }
        }
        if (task.status === 'inProgress' && task.id !== id) {
          return { ...task, status: 'pending', startedAt: null }
        }
        return task
      }),
    )
  }

  const getDisplayTime = (task: Task) => {
    if (task.status !== 'inProgress' || !task.startedAt) {
      return formatTime(task.timeSeconds)
    }
    const elapsed = Math.floor((now - task.startedAt) / 1000)
    return formatTime(task.timeSeconds + Math.max(elapsed, 0))
  }

  const handleFinish = (id: string) => {
    const now = Date.now()
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task
        if (task.status !== 'inProgress') return task
        const elapsed = task.startedAt ? Math.floor((now - task.startedAt) / 1000) : 0
        return {
          ...task,
          status: 'done',
          timeSeconds: task.timeSeconds + Math.max(elapsed, 0),
          startedAt: null,
        }
      }),
    )
  }

  const handleDelete = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>Task Timer</h1>
        <p className="app__subtitle">Organiza tus tareas y mide tu tiempo.</p>
      </header>

      <section className="app__form">
        <input
          className="app__input"
          placeholder="Nombre de la tarea"
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <button className="app__button" onClick={addTask} type="button">
          Crear
        </button>
      </section>

      {tasks.length === 0 ? (
        <p className="app__empty">No hay tareas. ¡Crea una para empezar!</p>
      ) : (
        <section className="app__list">
          {tasks.map((task) => (
            <Card
              key={task.id}
              title={task.title}
              status={task.status}
              time={getDisplayTime(task)}
              onStart={() => handleStart(task.id)}
              onFinish={() => handleFinish(task.id)}
              onDelete={() => handleDelete(task.id)}
            />
          ))}
        </section>
      )}

      {totalInProgress > 1 && (
        <p className="app__warning">Solo una tarea debe estar en progreso a la vez.</p>
      )}
    </div>
  )
}

export default App
