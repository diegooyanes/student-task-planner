import { createContext } from 'react'
import type { Task, TaskInput } from '../types'

export interface TaskContextValue {
  tasks: Task[]
  loading: boolean
  error: string
  reloadTasks: () => Promise<void>
  addTask: (task: TaskInput) => Promise<void>
  updateTask: (taskId: string, changes: TaskInput) => Promise<void>
  toggleTask: (taskId: string) => Promise<void>
  deleteTask: (taskId: string) => Promise<void>
}

export const TaskContext = createContext<TaskContextValue | null>(null)
