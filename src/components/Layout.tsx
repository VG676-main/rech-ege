import { NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'
import { useApp } from '../context/AppContext'
import type { ThemeId } from '../hooks/useTheme'
import { StreakFlame } from './StreakFlame'

const THEME_CYCLE: ThemeId[] = ['ink', 'dawn', 'night', 'sage']

export function Layout() {
  const [open, setOpen] = useState(false)
  const { theme, setTheme, themes, auth, progress } = useApp()

  const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'active' : undefined)

  const cycleTheme = () => {
    const i = THEME_CYCLE.indexOf(theme)
    setTheme(THEME_CYCLE[(i + 1) % THEME_CYCLE.length])
  }

  const themeName = themes.find((t) => t.id === theme)?.name ?? 'Тема'

  return (
    <>
      <header className="topnav">
        <div className="shell topnav-inner">
          <NavLink to="/" className="brand" onClick={() => setOpen(false)}>
            <span className="brand-mark">
              Речь<span>ЕГЭ</span>
            </span>
            <span className="brand-sub">литература</span>
          </NavLink>

          <div className="nav-right">
            {auth.isLoggedIn && (
              <NavLink to="/profile" className="nav-streak" title="Серия дней" onClick={() => setOpen(false)}>
                <StreakFlame
                  dayStreak={progress.dayStreak}
                  practicedToday={progress.practicedToday}
                  size="sm"
                />
              </NavLink>
            )}

            <button
              type="button"
              className="theme-btn"
              onClick={cycleTheme}
              title={`Тема: ${themeName}`}
              aria-label={`Сменить тему, сейчас ${themeName}`}
            >
              {themeName}
            </button>

            <NavLink
              to={auth.isLoggedIn ? '/profile' : '/auth'}
              className="profile-chip"
              onClick={() => setOpen(false)}
            >
              {auth.isLoggedIn ? auth.user?.name : 'Войти'}
            </NavLink>

            <button
              type="button"
              className="menu-btn"
              aria-label="Меню"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              Меню
            </button>

            <nav className={`nav-links${open ? ' open' : ''}`}>
              <NavLink to="/practice" className={linkClass} onClick={() => setOpen(false)}>
                Практика
              </NavLink>
              <NavLink to="/theory" className={linkClass} onClick={() => setOpen(false)}>
                Теория
              </NavLink>
              <NavLink to="/draft" className={linkClass} onClick={() => setOpen(false)}>
                Черновик
              </NavLink>
              <NavLink to="/analytics" className={linkClass} onClick={() => setOpen(false)}>
                Аналитика
              </NavLink>
              <NavLink to="/settings" className={linkClass} onClick={() => setOpen(false)}>
                Ещё
              </NavLink>
            </nav>
          </div>
        </div>
      </header>

      <Outlet />

      <footer className="shell footer">
        РечьЕГЭ — тренажёр речевых ошибок для сочинения ЕГЭ по литературе. Аккаунт по email, серия
        дней и перенос прогресса между устройствами.
      </footer>
    </>
  )
}
