import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { TaskContext } from './taskContextValue'
import { useAuth } from './useAuth'
import { createTask, editTask, getTasks, removeTask } from '../services/taskService'
import type { Task, TaskInput } from '../types'

export function TaskProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id
  const currentUserId = useRef(userId)
  currentUserId.current = userId
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(Boolean(userId))
  const [error, setError] = useState('')

  async function reloadTasks() {
    if (!userId) return
    setLoading(true)
    setError('')
    try {
      const saved = await getTasks(userId)
      if (currentUserId.current === userId) setTasks(saved)
    } catch {
      if (currentUserId.current === userId) setError('Unable to load tasks. Please retry.')
    } finally {
      if (currentUserId.current === userId) setLoading(false)
    }
  }

  useEffect(() => {
    if (!userId) return
    let active = true
    getTasks(userId).then((saved) => {
      if (active) { setTasks(saved); setError(''); setLoading(false) }
    }).catch(() => {
      if (active) { setError('Unable to load tasks. Please retry.'); setLoading(false) }
    })
    return () => { active = false }
  }, [userId])

  // Changing this key remounts the inner provider so one user's tasks never appear for another.
  if (!userId) return <TaskContext.Provider value={{
    tasks: [], loading: false, error: '', reloadTasks,
    addTask: async () => {}, updateTask: async () => {}, toggleTask: async () => {}, deleteTask: async () => {},
  }}>{children}</TaskContext.Provider>

  async function addTask(task: TaskInput) {
    const saved = await createTask(userId!, task)
    if (currentUserId.current === userId) setTasks((current) => [...current, saved])
  }
  async function updateTask(taskId: string, changes: TaskInput) {
    const saved = await editTask(taskId, changes)
    if (currentUserId.current === userId) setTasks((current) => current.map((task) => task.id === taskId ? saved : task))
  }
  async function toggleTask(taskId: string) {
    const task = tasks.find((item) => item.id === taskId)
    if (!task) return
    const saved = await editTask(taskId, { completed: !task.completed })
    if (currentUserId.current === userId) setTasks((current) => current.map((item) => item.id === taskId ? saved : item))
  }
  async function deleteTask(taskId: string) {
    await removeTask(taskId)
    if (currentUserId.current === userId) setTasks((current) => current.filter((task) => task.id !== taskId))
  }

  return <TaskContext.Provider value={{ tasks, loading, error, reloadTasks, addTask, updateTask, toggleTask, deleteTask }}>
    {children}
  </TaskContext.Provider>
}
