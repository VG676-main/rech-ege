import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import type { ReactNode } from 'react'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { auth } = useApp()
  const location = useLocation()

  if (!auth.isLoggedIn) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to={`/auth?next=${encodeURIComponent(next)}`} replace />
  }

  return children
}
