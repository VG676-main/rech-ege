import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export function Auth() {
  const { auth } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/practice'
  const [mode, setMode] = useState<'login' | 'register' | 'sync'>('login')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [syncCode, setSyncCode] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  if (auth.isLoggedIn) {
    return <Navigate to={next.startsWith('/') ? next : '/practice'} replace />
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      if (mode === 'sync') await auth.loginSync(syncCode, password)
      else if (mode === 'login') await auth.login(email, password)
      else await auth.register(email, name, password)
      navigate(next.startsWith('/') ? next : '/practice')
    } catch {
      /* auth.error */
    }
  }

  return (
    <div className="page shell auth-page">
      <header className="page-head">
        <div className="section-label">Аккаунт</div>
        <h1>
          {mode === 'login' ? 'Вход' : mode === 'register' ? 'Регистрация' : 'С другого устройства'}
        </h1>
        <p>
          {auth.cloudEnabled
            ? 'Облачный аккаунт: один email — прогресс на телефоне и ПК.'
            : 'Создайте аккаунт по email. Чтобы перенести прогресс с телефона на ПК — вкладка «С другого устройства» и код из профиля.'}
        </p>
      </header>

      <form className="panel auth-panel" onSubmit={onSubmit}>
        <div className="filters" style={{ marginBottom: '1rem' }}>
          {(
            [
              ['login', 'Войти'],
              ['register', 'Создать'],
              ['sync', 'С устройства'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip${mode === id ? ' active' : ''}`}
              onClick={() => {
                setMode(id)
                auth.clearError()
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === 'sync' ? (
          <label className="field">
            <span>Код синхронизации с другого устройства</span>
            <textarea
              className="draft-area"
              rows={4}
              value={syncCode}
              onChange={(e) => setSyncCode(e.target.value)}
              placeholder="RECH1...."
              required
            />
          </label>
        ) : (
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              placeholder="you@example.com"
            />
          </label>
        )}

        {mode === 'register' && (
          <label className="field">
            <span>Имя</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="nickname"
              required
              minLength={2}
              placeholder="Как к вам обращаться"
            />
          </label>
        )}

        <label className="field">
          <span>Пароль</span>
          <div className="password-row">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={4}
              placeholder="Минимум 4 символа"
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-pressed={showPassword}
            >
              {showPassword ? 'Скрыть' : 'Показать'}
            </button>
          </div>
        </label>

        {auth.error && <p className="auth-error">{auth.error}</p>}

        <div className="quiz-actions">
          <button type="submit" className="btn btn-primary" disabled={auth.busy}>
            {auth.busy
              ? 'Секунду…'
              : mode === 'login'
                ? 'Войти'
                : mode === 'register'
                  ? 'Создать аккаунт'
                  : 'Восстановить прогресс'}
          </button>
          <Link className="btn btn-ghost" to="/">
            На главную
          </Link>
        </div>
      </form>
    </div>
  )
}
