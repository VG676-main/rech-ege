import { Link } from 'react-router-dom'
import { StreakFlame } from '../components/StreakFlame'
import { useApp } from '../context/AppContext'

export function Home() {
  const { progress, auth } = useApp()

  return (
    <section className="hero shell">
      <div className="hero-copy">
        <div className="section-label">Сочинение · речь · стиль</div>
        <h1>
          Речь<span style={{ color: 'var(--accent)' }}>ЕГЭ</span>
          <br />
          <em>чистое слово</em> на экзамене
        </h1>
        <p>
          Короткие сессии, клик по ошибке в абзаце и аналитика слабых мест — чтобы речь в сочинении
          по литературе не съедала баллы.
        </p>

        {auth.isLoggedIn && (
          <div className="home-streak">
            <StreakFlame
              dayStreak={progress.dayStreak}
              practicedToday={progress.practicedToday}
              weekly={progress.weekly}
              size="md"
              showWeek
            />
          </div>
        )}

        <div className="cta-row">
          {auth.isLoggedIn ? (
            <>
              <Link
                className="btn btn-primary"
                to={progress.dailyDone ? '/practice' : '/practice?mode=daily'}
              >
                {progress.practicedToday ? 'Продолжить практику' : 'Зажечь огонёк'}
              </Link>
              <Link className="btn btn-ghost" to="/practice?mode=essay">
                Как в сочинении
              </Link>
            </>
          ) : (
            <>
              <Link className="btn btn-primary" to="/auth?next=/practice?mode=daily">
                Войти и начать
              </Link>
              <Link className="btn btn-ghost" to="/auth?next=/practice">
                С другого устройства
              </Link>
            </>
          )}
        </div>
        {auth.isLoggedIn && (
          <p className="home-stats">
            <span>{auth.user?.email}</span>
            {progress.total > 0 && <span>Точность {progress.accuracy}%</span>}
          </p>
        )}
        {!auth.isLoggedIn && (
          <p className="home-stats">
            Аккаунт по email · прогресс можно перенести с телефона на ПК через код в профиле
          </p>
        )}
      </div>
    </section>
  )
}
