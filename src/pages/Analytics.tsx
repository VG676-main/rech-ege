import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export function Analytics() {
  const { progress } = useApp()
  const maxWrong = Math.max(1, ...progress.byType.map((t) => t.wrong))
  const maxDay = Math.max(1, ...progress.weekly.map((d) => d.total))

  return (
    <div className="page shell">
      <header className="page-head">
        <div className="section-label">Прогресс</div>
        <h1>Аналитика</h1>
        <p>
          Не просто счётчик: какие типы путаете чаще, как шла неделя и что тренировать завтра.
        </p>
      </header>

      <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
        <div className="stat">
          <span>Всего ответов</span>
          <strong>{progress.total}</strong>
        </div>
        <div className="stat">
          <span>Точность</span>
          <strong>{progress.total ? `${progress.accuracy}%` : '—'}</strong>
        </div>
        <div className="stat">
          <span>Дней подряд</span>
          <strong>{progress.dayStreak || '—'}</strong>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h2 style={{ marginTop: 0, fontSize: '1.25rem' }}>Частые ошибки</h2>
          {progress.total === 0 ? (
            <p className="empty">Пройдите практику — здесь появится разбор.</p>
          ) : (
            progress.byType
              .filter((t) => t.total > 0)
              .map((t) => (
                <div className="bar-row" key={t.id}>
                  <span>{t.short}</span>
                  <div className="bar-track">
                    <div
                      className={`bar-fill${(t.accuracy ?? 0) >= 70 ? ' good' : ''}`}
                      style={{ width: `${Math.max(8, (t.wrong / maxWrong) * 100)}%` }}
                    />
                  </div>
                  <span style={{ color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                    {t.wrong} ош. · {t.accuracy}%
                  </span>
                </div>
              ))
          )}
        </div>

        <div className="panel">
          <h2 style={{ marginTop: 0, fontSize: '1.25rem' }}>Неделя</h2>
          <div className="week-bars" aria-label="Активность за 7 дней">
            {progress.weekly.map((d) => (
              <div key={d.key} className="week-col">
                <div
                  className="week-bar"
                  style={{ height: `${Math.max(8, (d.total / maxDay) * 100)}%` }}
                  title={`${d.total} ответов`}
                />
                <span>{d.key.slice(8)}</span>
              </div>
            ))}
          </div>
          <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
            За 7 дней: {progress.last7.total} ответов · точность {progress.last7.accuracy || 0}%
          </p>

          <div className="advice">
            <h3>Над чем работать</h3>
            {progress.total === 0 ? (
              <p style={{ margin: 0, color: 'var(--muted)' }}>
                Рекомендации появятся после нескольких ответов.
              </p>
            ) : progress.confusions.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--muted)' }}>
                Пока устойчиво. Закрепите режим «как в сочинении».
              </p>
            ) : (
              <ul>
                {progress.confusions.map(({ type, count }) => (
                  <li key={type.id}>
                    <strong style={{ color: 'var(--ink)' }}>{type.title}</strong> — {count}{' '}
                    недавних ошибок. {type.tip}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="cta-row" style={{ marginTop: '1rem' }}>
            {progress.weakAreas[0] ? (
              <Link className="btn btn-primary" to={`/practice?type=${progress.weakAreas[0].id}`}>
                Тренировать слабое
              </Link>
            ) : (
              <Link className="btn btn-primary" to="/practice?mode=daily">
                Дневная сессия
              </Link>
            )}
            <Link className="btn btn-ghost" to="/practice?mode=essay">
              Абзац
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
