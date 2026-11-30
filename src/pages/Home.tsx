import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export function Home() {
  const { progress } = useApp()

  return (
    <section className="hero shell">
      <div className="hero-ornament" aria-hidden />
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
        <div className="cta-row">
          <Link
            className="btn btn-primary"
            to={progress.dailyDone ? '/practice' : '/practice?mode=daily'}
          >
            {progress.dailyDone ? 'Продолжить практику' : 'Дневные 3 ошибки'}
          </Link>
          <Link className="btn btn-ghost" to="/practice?mode=essay">
            Как в сочинении
          </Link>
        </div>
        {(progress.total > 0 || progress.dayStreak > 0) && (
          <p className="home-stats">
            {progress.total > 0 && <span>Точность {progress.accuracy}%</span>}
            {progress.dayStreak > 0 && <span>Дней подряд: {progress.dayStreak}</span>}
            {progress.dailyDone && <span>Дневная сессия ✓</span>}
          </p>
        )}
      </div>
    </section>
  )
}
