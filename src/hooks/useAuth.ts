import { useCallback, useState } from 'react'
import {
  loadSession,
  loginUser,
  logoutUser,
  registerUser,
  type SessionState,
} from '../lib/auth'

export function useAuth() {
  const [session, setSession] = useState<SessionState | null>(() => loadSession())
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const login = useCallback(async (name: string, password: string) => {
    setBusy(true)
    setError(null)
    try {
      const next = await loginUser(name, password)
      setSession(next)
      return next
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Ошибка входа'
      setError(msg)
      throw e
    } finally {
      setBusy(false)
    }
  }, [])

  const register = useCallback(async (name: string, password: string) => {
    setBusy(true)
    setError(null)
    try {
      const next = await registerUser(name, password)
      setSession(next)
      return next
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Ошибка регистрации'
      setError(msg)
      throw e
    } finally {
      setBusy(false)
    }
  }, [])

  const logout = useCallback(() => {
    logoutUser()
    setSession(null)
    setError(null)
  }, [])

  return {
    user: session,
    isLoggedIn: Boolean(session),
    error,
    busy,
    login,
    register,
    logout,
    clearError: () => setError(null),
  }
}
