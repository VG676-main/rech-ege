import { Link, Navigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export function Profile() {
  const { auth, progress } = useApp()

  if (!auth.isLoggedIn || !auth.user) {
    return <Navigate to="/auth?next=/profile" replace />
  }

  return (
    <div className="page shell">
      <header className="page-head">
        <div className="section-label">Аккаунт</div>
        <h1>{auth.user.name}</h1>
        <p>Прогресс привязан к этому профилю и сохраняется автоматически после каждого ответа.</p>
      </header>

      <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
        <div className="stat">
          <span>Ответов</span>
          <strong>{progress.total}</strong>
        </div>
        <div className="stat">
          <span>Точность</span>
          <strong>{progress.total ? `${progress.accuracy}%` : '—'}</strong>
        </div>
        <div className="stat">
          <span>Серия дней</span>
          <strong>{progress.dayStreak || '—'}</strong>
        </div>
      </div>

      <div className="panel">
        <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Сохранение</h2>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          Данные хранятся в браузере на этом устройстве под вашим именем. На другом телефоне или ПК
          создайте тот же профиль заново или перенесите экспорт из настроек.
        </p>
        <div className="cta-row">
          <Link className="btn btn-primary" to="/practice">
            К практике
          </Link>
          <Link className="btn btn-ghost" to="/analytics">
            Аналитика
          </Link>
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => {
              auth.logout()
            }}
          >
            Выйти
          </button>
        </div>
      </div>
    </div>
  )
}
