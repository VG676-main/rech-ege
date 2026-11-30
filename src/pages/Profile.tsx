import { Link, Navigate } from 'react-router-dom'
import { StreakFlame } from '../components/StreakFlame'
import { useApp } from '../context/AppContext'

export function Profile() {
  const { auth, progress } = useApp()

  if (!auth.isLoggedIn || !auth.user) {
    return <Navigate to="/auth?next=/profile" replace />
  }

  const synced = auth.user.cloud || auth.cloudEnabled

  return (
    <div className="page shell">
      <header className="page-head">
        <div className="section-label">Аккаунт</div>
        <h1>{auth.user.name}</h1>
        <p>
          {auth.user.email}
          {synced ? ' · синхронизация между устройствами' : ' · сохранение на устройстве'}
        </p>
      </header>

      <div className="panel" style={{ marginBottom: '1rem' }}>
        <StreakFlame
          dayStreak={progress.dayStreak}
          practicedToday={progress.practicedToday}
          weekly={progress.weekly}
          size="lg"
          showWeek
        />
        {!progress.practicedToday && progress.dayStreak > 0 && (
          <p className="streak-hint">Огонёк ещё горит — займитесь сегодня, чтобы не погас.</p>
        )}
        {progress.dayStreak === 0 && (
          <p className="streak-hint">Запустите серию: одна короткая практика сегодня.</p>
        )}
      </div>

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
          <span>Лучшая серия</span>
          <strong>{progress.bestStreak}</strong>
        </div>
      </div>

      <div className="panel">
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          {synced
            ? 'Войдите с тем же email и паролем на телефоне или ПК — прогресс подтянется сам.'
            : 'Скоро здесь будет автоматическая синхронизация: один вход — одни сохранения везде.'}
        </p>
        <div className="cta-row">
          <Link className="btn btn-primary" to="/practice?mode=daily">
            Держать огонёк
          </Link>
          <Link className="btn btn-ghost" to="/analytics">
            Аналитика
          </Link>
          <button type="button" className="btn btn-soft" onClick={() => void auth.logout()}>
            Выйти
          </button>
        </div>
      </div>
    </div>
  )
}
