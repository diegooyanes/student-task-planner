import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Task, TaskInput } from '../types'

interface TaskFormProps {
  initialTask?: Task
  onSubmit: (task: TaskInput) => Promise<void>
  onCancel?: () => void
}

function TaskForm({ initialTask, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title || '')
  const [description, setDescription] = useState(initialTask?.description || '')
  const [dueDate, setDueDate] = useState(initialTask?.dueDate || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), dueDate })
      if (!initialTask) { setTitle(''); setDescription(''); setDueDate('') }
    } catch {
      setError('Unable to save the task. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return <form onSubmit={handleSubmit} className="task-form">
    <label htmlFor="task-title">Title</label>
    <input id="task-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} required />
    <label htmlFor="task-description">Description</label>
    <textarea id="task-description" value={description} onChange={(event) => setDescription(event.target.value)} />
    <label htmlFor="task-date">Due date</label>
    <input id="task-date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} required />
    {error && <p role="alert">{error}</p>}
    <div className="form-actions">
      <button type="submit" disabled={saving}>{saving ? 'Saving...' : initialTask ? 'Save changes' : 'Add task'}</button>
      {onCancel && <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>}
    </div>
  </form>
}

export default TaskForm
