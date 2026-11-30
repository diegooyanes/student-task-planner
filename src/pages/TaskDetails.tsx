import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTaskContext } from '../context/useTaskContext'
import TaskForm from '../components/TaskForm'
import type { TaskInput } from '../types'

function TaskDetails() {
  const { taskId } = useParams()
  const navigate = useNavigate()
  const { tasks, loading, error: loadError, reloadTasks, updateTask, toggleTask, deleteTask } = useTaskContext()
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const task = tasks.find((item) => item.id === taskId)

  if (loading) return <p>Loading tasks...</p>
  if (loadError) return <div role="alert"><p>{loadError}</p><button type="button" onClick={reloadTasks}>Retry</button></div>
  if (!task) return <div className="page-heading"><h1>Task not found</h1><Link to="/tasks">Back to Tasks</Link></div>
  const selectedTaskId = task.id

  async function saveTask(changes: TaskInput) {
    await updateTask(selectedTaskId, changes)
    setEditing(false)
  }
  async function changeStatus() {
    setError('')
    try { await toggleTask(selectedTaskId) }
    catch { setError('Unable to update the task. Please try again.') }
  }
  async function removeTask() {
    setError('')
    try { await deleteTask(selectedTaskId); navigate('/tasks') }
    catch { setError('Unable to delete the task. Please try again.') }
  }

  return <section className="details-panel panel">
    <Link to="/tasks">← Back to Tasks</Link>
    <h1>{task.title}</h1>
    {editing ? <TaskForm initialTask={task} onSubmit={saveTask} onCancel={() => setEditing(false)} /> : <>
      <p>{task.description || 'No description.'}</p>
      <p><strong>Due date:</strong> {task.dueDate}</p>
      <p><strong>Status:</strong> {task.completed ? 'Completed' : 'Pending'}</p>
      {error && <p role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" onClick={() => setEditing(true)}>Edit task</button>
        <button type="button" onClick={changeStatus}>{task.completed ? 'Mark pending' : 'Mark completed'}</button>
        <button type="button" className="danger-button" onClick={removeTask}>Delete task</button>
      </div>
    </>}
  </section>
}

export default TaskDetails
