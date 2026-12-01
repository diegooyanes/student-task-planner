import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from '../App'
import { getPublicHolidays } from '../services/holidayService'

const state = vi.hoisted(() => ({
  user: null,
  listeners: new Set(),
  tasks: [],
  failLoad: false,
}))

vi.mock('../services/supabase', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: state.user ? { user: state.user } : null } }),
      onAuthStateChange: (listener) => {
        state.listeners.add(listener)
        return { data: { subscription: { unsubscribe: () => state.listeners.delete(listener) } } }
      },
      signInWithPassword: async ({ email, password }) => {
        if (password === 'wrong-password') return { error: new Error('Invalid login credentials') }
        state.user = { id: email, email, app_metadata: { role: email === 'admin@example.com' ? 'admin' : 'regular' } }
        state.listeners.forEach((listener) => listener('SIGNED_IN', { user: state.user }))
        return { error: null }
      },
      signUp: async () => ({ data: { session: null }, error: null }),
      signOut: async () => {
        state.user = null
        state.listeners.forEach((listener) => listener('SIGNED_OUT', null))
        return { error: null }
      },
    },
  },
}))

vi.mock('../services/taskService', () => ({
  getTasks: vi.fn(async (userId) => {
    if (state.failLoad) { state.failLoad = false; throw new Error('Network error') }
    return state.tasks.filter((task) => task.userId === userId)
  }),
  getAllTasks: vi.fn(async () => [...state.tasks]),
  createTask: vi.fn(async (userId, input) => {
    const task = { ...input, id: String(state.tasks.length + 1), userId, completed: false }
    state.tasks.push(task)
    return task
  }),
  editTask: vi.fn(async (taskId, changes) => {
    const index = state.tasks.findIndex((task) => task.id === taskId)
    state.tasks[index] = { ...state.tasks[index], ...changes }
    return state.tasks[index]
  }),
  removeTask: vi.fn(async (taskId) => {
    state.tasks = state.tasks.filter((task) => task.id !== taskId)
  }),
}))

vi.mock('../services/holidayService', () => ({ getPublicHolidays: vi.fn() }))

function signedIn(email = 'student@example.com') {
  state.user = { id: email, email, app_metadata: { role: email === 'admin@example.com' ? 'admin' : 'regular' } }
}

function visit(path) {
  window.history.pushState({}, '', path)
  render(<App />)
}

describe('Student Task Planner', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    state.user = null
    state.tasks = []
    state.failLoad = false
    const nextYear = new Date().getFullYear() + 1
    getPublicHolidays.mockImplementation((year) => Promise.resolve(year === nextYear ? [
      { date: `${nextYear}-01-01`, name: "New Year's Day" },
      { date: `${nextYear}-07-04`, name: 'Independence Day' },
      { date: `${nextYear}-12-25`, name: 'Christmas Day' },
    ] : []))
  })

  test('redirects a visitor from private tasks to login', async () => {
    visit('/tasks')
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  })

  test('registers and asks for email confirmation', async () => {
    visit('/register')
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'new@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'student123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Check your email')
  })

  test('shows login errors and then signs in', async () => {
    visit('/login')
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'student@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid login credentials')
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'student123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByRole('heading', { name: 'Tasks' })).toBeInTheDocument()
  })

  test('logs out and blocks private pages again', async () => {
    signedIn()
    visit('/profile')
    expect(await screen.findByText('Signed in as student@example.com')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  })

  test('renders Home and holidays for a signed-in user', async () => {
    signedIn()
    visit('/')
    expect(await screen.findByRole('heading', { name: 'Task summary' })).toBeInTheDocument()
    expect(await screen.findByText("New Year's Day")).toBeInTheDocument()
  })

  test('creates, edits, completes, filters, and deletes a task', async () => {
    signedIn()
    visit('/tasks')
    await screen.findByText('No tasks to show.')
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Read chapter 4' } })
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'For Rize' } })
    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '2026-11-25' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add task' }))
    expect(await screen.findByText('Read chapter 4')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'View details' }))
    expect(screen.getByText('For Rize')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Edit task' }))
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Read chapter 5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('heading', { name: 'Read chapter 5' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Mark completed' }))
    expect(await screen.findByText('Completed')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: /Back to Tasks/ }))
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'pending' } })
    expect(screen.queryByText('Read chapter 5')).not.toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'completed' } })
    expect(screen.getByText('Read chapter 5')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'View details' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete task' }))
    expect(await screen.findByText('No tasks to show.')).toBeInTheDocument()
  })

  test('reloads saved tasks and only shows the current user data', async () => {
    signedIn()
    state.tasks = [
      { id: '1', userId: 'student@example.com', title: 'Math homework', description: '', dueDate: '2026-11-25', completed: false },
      { id: '2', userId: 'other@example.com', title: 'Private note', description: '', dueDate: '2026-11-26', completed: false },
    ]
    visit('/tasks')
    expect(await screen.findByText('Math homework')).toBeInTheDocument()
    expect(screen.queryByText('Private note')).not.toBeInTheDocument()
  })

  test('redirects non-admin users away from the admin page', async () => {
    signedIn()
    visit('/admin')
    expect(await screen.findByRole('heading', { name: 'Tasks' })).toBeInTheDocument()
  })

  test('renders task input as text instead of HTML', async () => {
    signedIn()
    state.tasks = [{ id: '1', userId: 'student@example.com', title: '<img src=x onerror=alert(1)>', description: '', dueDate: '2026-11-25', completed: false }]
    visit('/tasks')
    expect(await screen.findByText('<img src=x onerror=alert(1)>')).toBeInTheDocument()
    expect(document.querySelector('.task-card img')).toBeNull()
  })

  test('shows the admin page to an admin', async () => {
    signedIn('admin@example.com')
    state.tasks = [{ id: '1', userId: 'student@example.com', title: 'Student assignment', description: '', dueDate: '2026-11-25', completed: false }]
    visit('/admin')
    expect(await screen.findByText('Student assignment')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'All user tasks' })).toBeInTheDocument()
  })

  test('retries loading tasks after an API error', async () => {
    signedIn()
    state.failLoad = true
    visit('/tasks')
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load tasks')
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('No tasks to show.')).toBeInTheDocument()
  })

  test('shows a holiday API error and retries', async () => {
    signedIn()
    getPublicHolidays.mockRejectedValueOnce(new Error('Network error'))
    visit('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load holidays')
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(screen.getByText("New Year's Day")).toBeInTheDocument())
  })

  test('shows an empty message when the holiday API returns no dates', async () => {
    signedIn()
    getPublicHolidays.mockResolvedValue([])
    visit('/')
    expect(await screen.findByText('No upcoming holidays found.')).toBeInTheDocument()
  })

  test('shows Task not found for an unknown ID', async () => {
    signedIn()
    visit('/tasks/missing')
    expect(await screen.findByRole('heading', { name: 'Task not found' })).toBeInTheDocument()
  })

  test('shows the 404 page for an unknown route', () => {
    visit('/unknown')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
