import { useEffect, useState } from 'react'

export type ThemeId = 'ink' | 'dawn' | 'night' | 'sage'

export interface ThemeMeta {
  id: ThemeId
  name: string
  blurb: string
}

export const THEMES: ThemeMeta[] = [
  { id: 'ink', name: 'Чернила', blurb: 'Глубокий изумруд и тёплое золото' },
  { id: 'dawn', name: 'Рассвет', blurb: 'Светлый туман и мягкий янтарь' },
  { id: 'night', name: 'Полночь', blurb: 'Тёмный графит и лунный акцент' },
  { id: 'sage', name: 'Шалфей', blurb: 'Спокойный зелёный и песок' },
]

const KEY = 'rech-ege-theme'

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    const saved = localStorage.getItem(KEY) as ThemeId | null
    return saved && THEMES.some((t) => t.id === saved) ? saved : 'ink'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(KEY, theme)
  }, [theme])

  const setTheme = (id: ThemeId) => setThemeState(id)

  return { theme, setTheme, themes: THEMES }
}
