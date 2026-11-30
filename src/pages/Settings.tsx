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
        <div className="section-label">Ещё</div>
        <h1>Настройки</h1>
        <p>Тема оформления и данные аккаунта.</p>
      </header>

      <h2 className="settings-block-title">Тема</h2>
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
        <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Данные</h2>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          {auth.isLoggedIn
            ? auth.cloudEnabled || auth.user?.cloud
              ? `Аккаунт «${auth.user?.name}» синхронизируется между устройствами. Попыток: ${progress.total}.`
              : `Аккаунт «${auth.user?.name}»: ${progress.total} попыток. Облачная синхронизация подключается.`
            : 'Войдите, чтобы сохранять прогресс.'}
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
    </div>
  )
}
