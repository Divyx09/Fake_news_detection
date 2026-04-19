import { Link } from 'react-router-dom'

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-brand">
        <span className="brand-mark" aria-hidden="true">F</span>
        <Link to="/" className="site-logo">Factify</Link>
      </div>

      <nav className="site-nav" aria-label="Primary navigation">
        <a href="#get-started">Get Started</a>
        <a href="#features">Features</a>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <div className="site-actions">
        <Link to="/login" className="secondary-btn small">Login</Link>
        <Link to="/signup" className="primary-btn small">Sign up</Link>
      </div>
    </header>
  )
}
