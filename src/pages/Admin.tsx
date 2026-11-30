import { useEffect, useState } from 'react'
import TaskForm from '../components/TaskForm'
import { useTaskContext } from '../context/useTaskContext'
import { editTask, getAllTasks, removeTask } from '../services/taskService'
import type { Task, TaskInput } from '../types'

function Admin() {
  const { reloadTasks } = useTaskContext()
  const [tasks, setTasks] = useState<Task[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadTasks() {
    setLoading(true)
    setError('')
    try { setTasks(await getAllTasks()) }
    catch { setError('Unable to load all tasks.') }
    finally { setLoading(false) }
  }

  useEffect(() => { void loadTasks() }, [])

  async function saveTask(taskId: string, changes: TaskInput) {
    const saved = await editTask(taskId, changes)
    setTasks((current) => current.map((task) => task.id === taskId ? saved : task))
    setEditing(null)
    await reloadTasks()
  }

  async function deleteTask(taskId: string) {
    setError('')
    try { await removeTask(taskId); setTasks((current) => current.filter((task) => task.id !== taskId)); await reloadTasks() }
    catch { setError('Unable to delete the task.') }
  }

  return <section>
    <div className="page-heading"><h1>All user tasks</h1><p>Administrator task management</p></div>
    {error && <div role="alert"><p>{error}</p><button type="button" onClick={loadTasks}>Retry</button></div>}
    {loading ? <p>Loading tasks...</p> : tasks.length === 0 ? <p>No tasks to show.</p> :
      <div className="task-list">{tasks.map((task) => <article className="task-card" key={task.id}>
        <h2>{task.title}</h2>
        <p>Owner: {task.userId}</p>
        <p>Due: {task.dueDate} · {task.completed ? 'Completed' : 'Pending'}</p>
        {editing === task.id ? <TaskForm initialTask={task} onSubmit={(changes) => saveTask(task.id, changes)} onCancel={() => setEditing(null)} /> :
          <div className="form-actions">
            <button type="button" onClick={() => setEditing(task.id)}>Edit task</button>
            <button type="button" className="danger-button" onClick={() => deleteTask(task.id)}>Delete task</button>
          </div>}
      </article>)}</div>}
  </section>
}

export default Admin
