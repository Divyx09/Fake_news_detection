import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthFormPage from './AuthFormPage'
import { api } from '../lib/api'

export default function ResetPasswordPage() {
  const [form, setForm] = useState({ token: '', new_password: '' })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      const response = await api.resetPassword(form)
      setMessage(response.message)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthFormPage
      title="Set a new password"
      subtitle="Paste the reset token from the previous step and choose a new password."
      footer={<p className="auth-footer"><Link to="/login">Back to login</Link></p>}
    >
      <form className="auth-form" onSubmit={submit}>
        <label>Reset token</label>
        <input value={form.token} onChange={(e) => setForm({ ...form, token: e.target.value })} />
        <label>New password</label>
        <input type="password" value={form.new_password} onChange={(e) => setForm({ ...form, new_password: e.target.value })} />
        <button className="primary-btn" type="submit" disabled={loading}>{loading ? 'Updating...' : 'Reset password'}</button>
      </form>
      {message && <p className="notice">{message}</p>}
    </AuthFormPage>
  )
}
