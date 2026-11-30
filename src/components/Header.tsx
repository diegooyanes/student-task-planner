import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

function Header() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setError('')
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch {
      setError('Unable to log out. Please try again.')
    }
  }

  return <header className="site-header">
    <div className="header-content">
      <NavLink className="brand" to="/" onClick={() => setMenuOpen(false)}>Student Task Planner</NavLink>
      <button type="button" className="menu-button" aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen((open) => !open)}>Menu</button>
      <nav id="main-nav" className={menuOpen ? 'header-nav open' : 'header-nav'} aria-label="Main navigation">
        {user ? <>
          <NavLink to="/" onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/tasks" onClick={() => setMenuOpen(false)}>Tasks</NavLink>
          <NavLink to="/profile" onClick={() => setMenuOpen(false)}>Profile</NavLink>
          {isAdmin && <NavLink to="/admin" onClick={() => setMenuOpen(false)}>Admin</NavLink>}
          <button type="button" className="nav-button" onClick={handleLogout}>Log out</button>
        </> : <>
          <NavLink to="/login" onClick={() => setMenuOpen(false)}>Log in</NavLink>
          <NavLink to="/register" onClick={() => setMenuOpen(false)}>Register</NavLink>
        </>}
      </nav>
    </div>
    {error && <p className="header-error" role="alert">{error}</p>}
  </header>
}

export default Header
