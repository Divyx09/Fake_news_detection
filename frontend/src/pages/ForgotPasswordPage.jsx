import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthFormPage from './AuthFormPage'
import { api } from '../lib/api'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    setResetToken('')
    try {
      const response = await api.forgotPassword({ email })
      setMessage(response.message)
      if (response.reset_token) {
        setResetToken(response.reset_token)
      }
    } catch (err) {
      setMessage(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthFormPage
      title="Reset access"
      subtitle="Generate a reset token and continue to the password reset screen."
      footer={<p className="auth-footer"><Link to="/login">Back to login</Link></p>}
    >
      <form className="auth-form" onSubmit={submit}>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="primary-btn" type="submit" disabled={loading}>{loading ? 'Generating...' : 'Send reset token'}</button>
      </form>
      {message && <p className="notice">{message}</p>}
      {resetToken && <div className="token-box"><span>Reset token</span><strong>{resetToken}</strong></div>}
    </AuthFormPage>
  )
}
