import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

function Profile() {
  const { user, isAdmin } = useAuth()
  return <section className="details-panel panel">
    <h1>Profile</h1>
    <p>Signed in as {user?.email}</p>
    <p>Your tasks for Rize, Canvas, and other classes are on the Tasks page.</p>
    <Link to="/tasks">Go to Tasks</Link>
    {isAdmin && <p><Link to="/admin">Manage all tasks</Link></p>}
  </section>
}

export default Profile
