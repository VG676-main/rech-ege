import { createContext, useContext, type ReactNode } from 'react'
import { useTheme, type ThemeId, type ThemeMeta } from '../hooks/useTheme'
import { useProgress } from '../hooks/useProgress'
import { useAuth } from '../hooks/useAuth'
import type { ErrorTypeId } from '../data/errorTypes'

type ProgressApi = ReturnType<typeof useProgress>
type AuthApi = ReturnType<typeof useAuth>

interface AppContextValue {
  theme: ThemeId
  setTheme: (id: ThemeId) => void
  themes: ThemeMeta[]
  progress: ProgressApi
  auth: AuthApi
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const themeApi = useTheme()
  const auth = useAuth()
  const progress = useProgress(auth.user?.userId ?? null)

  return (
    <AppContext.Provider
      value={{
        theme: themeApi.theme,
        setTheme: themeApi.setTheme,
        themes: themeApi.themes,
        progress,
        auth,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp outside provider')
  return ctx
}

export type { ErrorTypeId }
