import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ERROR_TYPES, type ErrorTypeId } from '../data/errorTypes'
import { type Exercise } from '../data/exercises'
import { buildSmartQueue, SESSION_SIZES, type SessionKind } from '../lib/session'
import { useApp } from '../context/AppContext'

const MODE_LABEL: Record<Exercise['mode'], string> = {
  spot: 'Найди ошибку',
  classify: 'Определи тип',
  fix: 'Исправь фразу',
  essay: 'Как в сочинении',
}

export function Practice() {
  const { progress } = useApp()
  const [params] = useSearchParams()

  const kindParam = (params.get('mode') as SessionKind | null) ?? 'mixed'
  const sizeParam = params.get('size')
  const typeParam = params.get('type') as ErrorTypeId | null

  const initialSize =
    kindParam === 'daily'
      ? SESSION_SIZES.daily
      : sizeParam === 'long'
        ? SESSION_SIZES.long
        : SESSION_SIZES.default

  const [kind, setKind] = useState<SessionKind>(() => {
    if (typeParam && ERROR_TYPES.some((t) => t.id === typeParam)) return typeParam
    if (kindParam === 'weak' || kindParam === 'daily' || kindParam === 'essay') return kindParam
    return 'mixed'
  })
  const [size, setSize] = useState<number>(initialSize)
  const [showTypes, setShowTypes] = useState(false)
  const [queue, setQueue] = useState<Exercise[]>(() =>
    buildQueue(kindParam === 'weak' ? 'weak' : kindParam === 'essay' ? 'essay' : kindParam === 'daily' ? 'daily' : typeParam && ERROR_TYPES.some((t) => t.id === typeParam) ? typeParam : 'mixed', initialSize, progress.attempts),
  )
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [sessionCorrect, setSessionCorrect] = useState(0)
  const [sessionTotal, setSessionTotal] = useState(0)
  const [finished, setFinished] = useState(false)

  const current = queue[index]
  const typeMeta = current ? ERROR_TYPES.find((t) => t.id === current.errorType) : null

  const pct = useMemo(() => {
    if (!queue.length) return 0
    return Math.round(((index + (finished ? 1 : 0)) / queue.length) * 100)
  }, [index, queue.length, finished])

  const restart = (nextKind: SessionKind = kind, nextSize: number = size) => {
    setKind(nextKind)
    setSize(nextSize)
    setQueue(buildQueue(nextKind, nextSize, progress.attempts))
    setIndex(0)
    setSelected(null)
    setChecked(false)
    setSessionCorrect(0)
    setSessionTotal(0)
    setFinished(false)
  }

  const onCheck = () => {
    if (selected === null || !current || checked) return
    const ok =
      current.mode === 'essay'
        ? Boolean(current.parts?.[selected]?.error)
        : selected === current.correctIndex
    setChecked(true)
    setSessionTotal((n) => n + 1)
    if (ok) setSessionCorrect((n) => n + 1)
    progress.recordAttempt(current.id, current.errorType, ok)
  }

  const onNext = () => {
    if (index >= queue.length - 1) {
      if (kind === 'daily') progress.markDailyDone()
      setFinished(true)
      return
    }
    setIndex((i) => i + 1)
    setSelected(null)
    setChecked(false)
  }

  return (
    <div className="page shell">
      <header className="page-head">
        <div className="section-label">Тренажёр</div>
        <h1>Практика</h1>
        <p>
          Короткие сессии, умный повтор слабых мест и режим «как в сочинении» — клик по ошибке в
          абзаце.
        </p>
      </header>

      <div className="filters">
        <button type="button" className={`chip${kind === 'mixed' ? ' active' : ''}`} onClick={() => restart('mixed')}>
          Умная смесь
        </button>
        <button type="button" className={`chip${kind === 'weak' ? ' active' : ''}`} onClick={() => restart('weak')}>
          Слабые места
        </button>
        <button type="button" className={`chip${kind === 'essay' ? ' active' : ''}`} onClick={() => restart('essay')}>
          Как в сочинении
        </button>
        <button type="button" className={`chip${kind === 'daily' ? ' active' : ''}`} onClick={() => restart('daily', SESSION_SIZES.daily)}>
          Дневные 3
        </button>
        <button type="button" className="chip" onClick={() => setShowTypes((v) => !v)}>
          {showTypes ? 'Скрыть типы' : 'Ещё типы'}
        </button>
      </div>

      {showTypes && (
        <div className="filters">
          {ERROR_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`chip${kind === t.id ? ' active' : ''}`}
              onClick={() => restart(t.id)}
            >
              {t.short}
            </button>
          ))}
        </div>
      )}

      <div className="filters" style={{ marginTop: '-0.35rem' }}>
        <span style={{ color: 'var(--muted)', fontSize: '0.88rem', alignSelf: 'center' }}>Длина:</span>
        {[SESSION_SIZES.daily, SESSION_SIZES.default, SESSION_SIZES.long].map((n) => (
          <button
            key={n}
            type="button"
            className={`chip${size === n && kind !== 'daily' ? ' active' : ''}${kind === 'daily' && n === SESSION_SIZES.daily ? ' active' : ''}`}
            onClick={() => restart(kind === 'daily' && n !== SESSION_SIZES.daily ? 'mixed' : kind, n)}
          >
            {n}
          </button>
        ))}
      </div>

      {finished ? (
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Сессия завершена</h2>
          <p style={{ color: 'var(--muted)' }}>
            Верных: {sessionCorrect} из {sessionTotal} (
            {sessionTotal ? Math.round((sessionCorrect / sessionTotal) * 100) : 0}%).
          </p>
          <div className="cta-row">
            <button type="button" className="btn btn-primary" onClick={() => restart()}>
              Ещё раз
            </button>
            <Link className="btn btn-ghost" to="/analytics">
              Аналитика
            </Link>
            {progress.weakAreas[0] && (
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => restart(progress.weakAreas[0].id)}
              >
                Добить слабое
              </button>
            )}
          </div>
        </div>
      ) : current ? (
        <div className="panel">
          <div className="quiz-meta">
            <span>
              {index + 1} / {queue.length}
            </span>
            <span>{MODE_LABEL[current.mode]}</span>
            {typeMeta && <span>{typeMeta.short}</span>}
            {current.work && <span>{current.work}</span>}
            {current.level && <span>{current.level}</span>}
            <span>Серия: {progress.streak}</span>
          </div>
          <div className="progress-bar" aria-hidden>
            <i style={{ width: `${pct}%` }} />
          </div>

          <p style={{ margin: '0 0 0.5rem', color: 'var(--muted)', fontSize: '0.95rem' }}>
            {current.prompt}
          </p>

          {current.mode === 'essay' && current.parts ? (
            <div className="essay-block" role="group" aria-label="Абзац сочинения">
              {current.parts.map((part, i) => (
                <button
                  key={`${current.id}-p-${i}`}
                  type="button"
                  className={[
                    'essay-part',
                    selected === i ? 'selected' : '',
                    checked && part.error ? 'correct' : '',
                    checked && selected === i && !part.error ? 'wrong' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  disabled={checked}
                  onClick={() => setSelected(i)}
                >
                  {part.text}
                </button>
              ))}
            </div>
          ) : (
            <>
              {current.text && <p className="quiz-text">«{current.text}»</p>}
              <div className="options" role="listbox" aria-label="Варианты ответа">
                {current.options.map((opt, i) => {
                  let cls = 'option'
                  if (selected === i) cls += ' selected'
                  if (checked) {
                    if (i === current.correctIndex) cls += ' correct'
                    else if (selected === i) cls += ' wrong'
                  }
                  return (
                    <button
                      key={`${current.id}-${i}`}
                      type="button"
                      className={cls}
                      disabled={checked}
                      onClick={() => setSelected(i)}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
            </>
          )}

          {checked && (
            <div
              className={`feedback ${
                current.mode === 'essay'
                  ? current.parts?.[selected ?? -1]?.error
                    ? 'ok'
                    : 'bad'
                  : selected === current.correctIndex
                    ? 'ok'
                    : 'bad'
              }`}
            >
              <strong>
                {(current.mode === 'essay'
                  ? current.parts?.[selected ?? -1]?.error
                  : selected === current.correctIndex)
                  ? 'Верно'
                  : 'Разбор'}
              </strong>
              <p style={{ margin: '0.4rem 0 0', color: 'var(--muted)' }}>{current.explanation}</p>
              {typeMeta && (
                <p style={{ margin: '0.55rem 0 0' }}>
                  <Link to={`/theory?open=${typeMeta.id}`}>Теория: {typeMeta.title} →</Link>
                </p>
              )}
            </div>
          )}

          <div className="quiz-actions">
            {!checked ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={selected === null}
                onClick={onCheck}
              >
                Проверить
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={onNext}>
                {index >= queue.length - 1 ? 'Итог' : 'Дальше'}
              </button>
            )}
            <Link className="btn btn-ghost" to="/draft">
              Проверить черновик
            </Link>
          </div>
        </div>
      ) : (
        <p className="empty">Нет упражнений для этого режима.</p>
      )}
    </div>
  )
}

function buildQueue(kind: SessionKind, size: number, attempts: Parameters<typeof buildSmartQueue>[0]) {
  if (kind === 'essay') return buildSmartQueue(attempts, size, { onlyEssay: true })
  if (kind === 'weak') return buildSmartQueue(attempts, size, { preferWeak: true })
  if (kind === 'daily') return buildSmartQueue(attempts, SESSION_SIZES.daily, { preferWeak: true })
  if (kind === 'mixed') return buildSmartQueue(attempts, size)
  return buildSmartQueue(attempts, size, { type: kind })
}
