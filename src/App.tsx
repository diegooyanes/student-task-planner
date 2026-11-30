import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { TaskProvider } from './context/TaskContext'
import { useAuth } from './context/useAuth'
import Header from './components/Header'
import Home from './pages/Home'
import Tasks from './pages/Tasks'
import TaskDetails from './pages/TaskDetails'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'

function AppPages() {
  const { user } = useAuth()
  return <BrowserRouter>
    <Header />
    <TaskProvider key={user?.id ?? 'guest'}>
      <main className="page-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/tasks/:taskId" element={<TaskDetails />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </TaskProvider>
  </BrowserRouter>
}

function App() { return <AuthProvider><AppPages /></AuthProvider> }

export default App