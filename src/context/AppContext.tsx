import { createContext, useContext, type ReactNode } from 'react'
import { useTheme, type ThemeId, type ThemeMeta } from '../hooks/useTheme'
import { useProgress } from '../hooks/useProgress'
import type { ErrorTypeId } from '../data/errorTypes'

type ProgressApi = ReturnType<typeof useProgress>

interface AppContextValue {
  theme: ThemeId
  setTheme: (id: ThemeId) => void
  themes: ThemeMeta[]
  progress: ProgressApi
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const themeApi = useTheme()
  const progress = useProgress()

  return (
    <AppContext.Provider
      value={{
        theme: themeApi.theme,
        setTheme: themeApi.setTheme,
        themes: themeApi.themes,
        progress,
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
