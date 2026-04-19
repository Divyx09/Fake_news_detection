import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthIllustration from '../components/AuthIllustration'

export default function AuthPage({ initialMode = 'login' }) {
  const { login, signup } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState(initialMode)
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [signupError, setSignupError] = useState('')
  const [loading, setLoading] = useState(false)

  const switchMode = (nextMode) => {
    setLoginError('')
    setSignupError('')
    setMode(nextMode)
  }

  const submitLogin = async (event) => {
    event.preventDefault()
    setLoginError('')
    setLoading(true)
    try {
      await login(loginForm)
      navigate('/dashboard')
    } catch (err) {
      setLoginError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const submitSignup = async (event) => {
    event.preventDefault()
    setSignupError('')
    setLoading(true)
    try {
      await signup(signupForm)
      navigate('/dashboard')
    } catch (err) {
      setSignupError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-shell">
      <header className="auth-header">
        <Link to="/" className="auth-brand">
          Factify
        </Link>
        <Link to="/" className="ghost-link">Back to home</Link>
      </header>

      <section className="auth-grid">
        <AuthIllustration />

        <section className="auth-panel-shell">
          <div className="auth-panel-tabs">
            <button type="button" className={mode === 'login' ? 'auth-toggle active' : 'auth-toggle'} onClick={() => switchMode('login')}>
              Login
            </button>
            <button type="button" className={mode === 'signup' ? 'auth-toggle active' : 'auth-toggle'} onClick={() => switchMode('signup')}>
              Sign up
            </button>
          </div>

          <section className={mode === 'signup' ? 'auth-panel flip active' : 'auth-panel flip'}>
            <div className="flip-face flip-front">
            <div className="auth-copy-block">
              <p className="eyebrow">Welcome back</p>
              <h1>Sign in to your Factify dashboard</h1>
              <p className="subtitle">Monitor history, analytics, and remaining credits from one secure workspace.</p>
            </div>

            <form className="auth-form-card" onSubmit={submitLogin}>
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              />
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              />
              {loginError && <p className="error">{loginError}</p>}
              <button className="primary-btn" type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Log in'}
              </button>
              <div className="auth-inline-links">
                <Link to="/forgot-password">Forgot password?</Link>
                <button type="button" className="ghost-link" onClick={() => switchMode('signup')}>Need an account? Sign up</button>
              </div>
            </form>
            </div>

            <div className="flip-face flip-back">
            <div className="auth-copy-block">
              <p className="eyebrow">Create account</p>
              <h1>Join Factify and start tracking searches</h1>
              <p className="subtitle">Create your workspace, get credits, and keep your search history in MongoDB.</p>
            </div>

            <form className="auth-form-card" onSubmit={submitSignup}>
              <label htmlFor="signup-name">Full name</label>
              <input
                id="signup-name"
                autoComplete="name"
                placeholder="Your full name"
                value={signupForm.name}
                onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
              />
              <label htmlFor="signup-email">Email address</label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={signupForm.email}
                onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
              />
              <label htmlFor="signup-password">Create password</label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                placeholder="Minimum 6 characters"
                value={signupForm.password}
                onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
              />
              {signupError && <p className="error">{signupError}</p>}
              <button className="primary-btn" type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create account'}
              </button>
              <div className="auth-inline-links">
                <button type="button" className="ghost-link" onClick={() => switchMode('login')}>Already have an account? Log in</button>
              </div>
            </form>
            </div>
          </section>
        </section>
      </section>
    </main>
  )
}
