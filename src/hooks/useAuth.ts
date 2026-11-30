import { useCallback, useState } from 'react'
import {
  isCloudEnabled,
  loadSession,
  loginUser,
  loginWithSyncCode,
  logoutUser,
  makeSyncCode,
  registerUser,
  type SessionState,
} from '../lib/auth'

export function useAuth() {
  const [session, setSession] = useState<SessionState | null>(() => loadSession())
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const login = useCallback(async (email: string, password: string) => {
    setBusy(true)
    setError(null)
    try {
      const next = await loginUser(email, password)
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

  const register = useCallback(async (email: string, name: string, password: string) => {
    setBusy(true)
    setError(null)
    try {
      const next = await registerUser(email, name, password)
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

  const loginSync = useCallback(async (code: string, password: string) => {
    setBusy(true)
    setError(null)
    try {
      const next = await loginWithSyncCode(code, password)
      setSession(next)
      return next
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Ошибка синхронизации'
      setError(msg)
      throw e
    } finally {
      setBusy(false)
    }
  }, [])

  const createSyncCode = useCallback(
    async (password: string) => {
      if (!session) throw new Error('Нет сессии')
      return makeSyncCode(session, password)
    },
    [session],
  )

  const logout = useCallback(async () => {
    await logoutUser(session)
    setSession(null)
    setError(null)
  }, [session])

  return {
    user: session,
    isLoggedIn: Boolean(session),
    cloudEnabled: isCloudEnabled,
    error,
    busy,
    login,
    register,
    loginSync,
    createSyncCode,
    logout,
    clearError: () => setError(null),
  }
}
