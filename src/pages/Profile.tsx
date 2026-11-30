import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { StreakFlame } from '../components/StreakFlame'
import { useApp } from '../context/AppContext'

export function Profile() {
  const { auth, progress } = useApp()
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  if (!auth.isLoggedIn || !auth.user) {
    return <Navigate to="/auth?next=/profile" replace />
  }

  const makeCode = async () => {
    setBusy(true)
    setErr(null)
    setCopied(false)
    try {
      if (password.length < 4) throw new Error('Введите пароль аккаунта')
      const next = await auth.createSyncCode(password)
      setCode(next)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Не удалось создать код')
    } finally {
      setBusy(false)
    }
  }

  const copy = async () => {
    if (!code) return
    await navigator.clipboard.writeText(code)
    setCopied(true)
  }

  return (
    <div className="page shell">
      <header className="page-head">
        <div className="section-label">Аккаунт</div>
        <h1>{auth.user.name}</h1>
        <p>
          {auth.user.email}
          {auth.user.cloud || auth.cloudEnabled
            ? ' · облачное сохранение'
            : ' · локально + код для другого устройства'}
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
          <span>Лучшая серия ответов</span>
          <strong>{progress.bestStreak}</strong>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: '1rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Перенос на другое устройство</h2>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          На телефоне создайте код → на ПК: Войти → «С устройства» → вставьте код и пароль. Прогресс и
          серия перенесутся.
        </p>
        <label className="field">
          <span>Пароль аккаунта</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Тот же пароль, что при входе"
          />
        </label>
        <div className="cta-row">
          <button type="button" className="btn btn-primary" onClick={makeCode} disabled={busy}>
            {busy ? 'Шифрую…' : 'Создать код синхронизации'}
          </button>
          {code && (
            <button type="button" className="btn btn-soft" onClick={copy}>
              {copied ? 'Скопировано' : 'Копировать код'}
            </button>
          )}
        </div>
        {err && <p className="auth-error">{err}</p>}
        {code && (
          <textarea className="draft-area" style={{ marginTop: '0.9rem' }} rows={4} readOnly value={code} />
        )}
      </div>

      <div className="panel">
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
