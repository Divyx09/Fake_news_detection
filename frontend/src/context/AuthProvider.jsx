import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('factify_token')))

  useEffect(() => {
    const token = localStorage.getItem('factify_token')
    if (!token) {
      return
    }

    api
      .me()
      .then((me) => setUser(me))
      .catch(() => {
        localStorage.removeItem('factify_token')
        localStorage.removeItem('factify_user')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      async login(payload) {
        const response = await api.login(payload)
        localStorage.setItem('factify_token', response.access_token)
        localStorage.setItem('factify_user', JSON.stringify(response.user))
        setUser(response.user)
        setLoading(false)
        return response
      },
      async signup(payload) {
        const response = await api.signup(payload)
        localStorage.setItem('factify_token', response.access_token)
        localStorage.setItem('factify_user', JSON.stringify(response.user))
        setUser(response.user)
        setLoading(false)
        return response
      },
      logout() {
        localStorage.removeItem('factify_token')
        localStorage.removeItem('factify_user')
        setUser(null)
      },
      async refreshUser() {
        const me = await api.me()
        localStorage.setItem('factify_user', JSON.stringify(me))
        setUser(me)
        return me
      },
    }),
    [loading, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
