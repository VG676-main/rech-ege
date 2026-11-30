import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const PREVIEW: Record<string, string[]> = {
  ink: ['#0f2a24', '#c4a35a', '#7ec8a3'],
  dawn: ['#e7eef2', '#b8873a', '#2f7a6b'],
  night: ['#12151a', '#7eb6d9', '#89c4b0'],
  sage: ['#e4ebe3', '#8b5e34', '#3d6b56'],
}

export function Settings() {
  const { theme, setTheme, themes, progress, auth } = useApp()

  const download = () => {
    const blob = new Blob([progress.exportJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rech-ege-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="page shell">
      <header className="page-head">
        <div className="section-label">Настройки</div>
        <h1>Темы и данные</h1>
        <p>Оформление, сброс и экспорт прогресса. Темы также переключаются кнопкой в шапке.</p>
      </header>

      <div className="theme-grid">
        {themes.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`theme-swatch${theme === t.id ? ' active' : ''}`}
            onClick={() => setTheme(t.id)}
          >
            <div className="dots">
              {(PREVIEW[t.id] ?? []).map((c) => (
                <span key={c} className="dot" style={{ background: c }} />
              ))}
            </div>
            <strong>{t.name}</strong>
            <span>{t.blurb}</span>
          </button>
        ))}
      </div>

      <div className="panel" style={{ marginTop: '1.5rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Данные прогресса</h2>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          {auth.isLoggedIn
            ? `Профиль «${auth.user?.name}»: ${progress.total} попыток. Экспорт или сброс только для этого аккаунта.`
            : 'Войдите в профиль, чтобы сохранять и экспортировать прогресс.'}
        </p>
        <div className="cta-row">
          {auth.isLoggedIn ? (
            <>
              <button
                type="button"
                className="btn btn-soft"
                onClick={download}
                disabled={!progress.total}
              >
                Экспорт JSON
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => progress.reset()}>
                Сбросить прогресс
              </button>
            </>
          ) : (
            <Link className="btn btn-primary" to="/auth">
              Войти
            </Link>
          )}
        </div>
      </div>

      <div className="panel" aria-label="Установка" style={{ marginTop: '1rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>На телефон</h2>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          Откройте сайт в браузере → «На экран Домой» / «Установить приложение». PWA кэширует оболочку
          для быстрого повторного запуска.
        </p>
      </div>
    </div>
  )
}
