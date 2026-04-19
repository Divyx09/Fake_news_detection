import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AppShell({ children }) {
  const { user, logout } = useAuth()

  return (
    <div className="shell">
      <aside className="sidebar">
        <div>
          <p className="brand">Factify</p>
          <h1 className="sidebar-title">Truth intelligence workspace</h1>
          <p className="sidebar-copy">
            Search claims, track history, and review analytics in one professional dashboard.
          </p>
        </div>

        <nav className="nav-links">
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Dashboard
          </NavLink>
          <NavLink to="/dashboard/history" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            History
          </NavLink>
          <NavLink to="/dashboard/analytics" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Analytics
          </NavLink>
        </nav>

        <div className="user-card">
          <span className="user-label">Signed in as</span>
          <strong>{user?.name}</strong>
          <small>{user?.email}</small>
          <button type="button" className="link-button" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="workspace">
        <header className="workspace-topbar">
          <Link to="/" className="home-link">
            Home
          </Link>
          <div className="credit-pill">
            <span>Credits remaining</span>
            <strong>{user?.credits ?? '--'}</strong>
          </div>
        </header>

        {children}
      </main>
    </div>
  )
}
