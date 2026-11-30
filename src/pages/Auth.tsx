import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export function Auth() {
  const { auth } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/practice'
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  if (auth.isLoggedIn) {
    return <Navigate to={next.startsWith('/') ? next : '/practice'} replace />
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      if (mode === 'login') await auth.login(name, password)
      else await auth.register(name, password)
      navigate(next.startsWith('/') ? next : '/practice')
    } catch {
      /* error in auth.error */
    }
  }

  return (
    <div className="page shell auth-page">
      <header className="page-head">
        <div className="section-label">Профиль</div>
        <h1>{mode === 'login' ? 'Вход' : 'Регистрация'}</h1>
        <p>
          Прогресс сохраняется в вашем профиле на этом устройстве. Войдите, чтобы не потерять
          аналитику и дневную серию.
        </p>
      </header>

      <form className="panel auth-panel" onSubmit={onSubmit}>
        <div className="filters" style={{ marginBottom: '1rem' }}>
          <button
            type="button"
            className={`chip${mode === 'login' ? ' active' : ''}`}
            onClick={() => {
              setMode('login')
              auth.clearError()
            }}
          >
            Войти
          </button>
          <button
            type="button"
            className={`chip${mode === 'register' ? ' active' : ''}`}
            onClick={() => {
              setMode('register')
              auth.clearError()
            }}
          >
            Создать профиль
          </button>
        </div>

        <label className="field">
          <span>Имя</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="username"
            required
            minLength={2}
            placeholder="Например, Анна"
          />
        </label>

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
              aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
            >
              {showPassword ? 'Скрыть' : 'Показать'}
            </button>
          </div>
        </label>

        {auth.error && <p className="auth-error">{auth.error}</p>}

        <div className="quiz-actions">
          <button type="submit" className="btn btn-primary" disabled={auth.busy}>
            {auth.busy ? 'Секунду…' : mode === 'login' ? 'Войти' : 'Создать и войти'}
          </button>
          <Link className="btn btn-ghost" to="/">
            На главную
          </Link>
        </div>
      </form>
    </div>
  )
}
