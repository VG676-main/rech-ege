import { useState } from 'react'
import { ERROR_TYPES } from '../data/errorTypes'
import { Link, useSearchParams } from 'react-router-dom'

export function Theory() {
  const [params] = useSearchParams()
  const openFromUrl = params.get('open')
  const [openId, setOpenId] = useState<string | null>(
    openFromUrl && ERROR_TYPES.some((t) => t.id === openFromUrl)
      ? openFromUrl
      : (ERROR_TYPES[0]?.id ?? null),
  )

  return (
    <div className="page shell">
      <header className="page-head">
        <div className="section-label">Справочник · критерий речи</div>
        <h1>Типы речевых ошибок</h1>
        <p>
          Типичные сбои, из‑за которых теряют баллы за речь в сочинении ЕГЭ по литературе. Разберите
          пример и сразу потренируйте тип.
        </p>
      </header>

      <div className="type-list">
        {ERROR_TYPES.map((t) => {
          const open = openId === t.id
          return (
            <button
              key={t.id}
              type="button"
              className={`type-item${open ? ' open' : ''}`}
              onClick={() => setOpenId(open ? null : t.id)}
              aria-expanded={open}
            >
              <div>
                <div className="short">{t.short}</div>
                <h3>{t.title}</h3>
              </div>
              {open && (
                <div className="type-body">
                  <p>{t.description}</p>
                  <p>
                    <strong style={{ color: 'var(--ink)' }}>Совет: </strong>
                    {t.tip}
                  </p>
                  <div className="examples">
                    <div className="ex-bad">✗ {t.exampleBad}</div>
                    <div className="ex-good">✓ {t.exampleGood}</div>
                  </div>
                  <div style={{ marginTop: '0.9rem' }}>
                    <Link className="btn btn-soft" to={`/practice?type=${t.id}`}>
                      Тренировать этот тип
                    </Link>
                  </div>
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
