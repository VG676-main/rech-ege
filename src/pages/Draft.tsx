import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { analyzeDraft } from '../data/draftRules'
import { getErrorType } from '../data/errorTypes'

const SAMPLE = `В романе Достоевский повышает проблему совести. Раскольников типа хотел проверить теорию, и это играет большое значение для сюжета. Авторская позиция автора звучит в финале.`

export function Draft() {
  const [text, setText] = useState('')
  const hits = useMemo(() => analyzeDraft(text), [text])

  const highlighted = useMemo(() => {
    if (!text || !hits.length) return null
    const nodes: { key: string; text: string; hit?: (typeof hits)[0] }[] = []
    let cursor = 0
    const sorted = [...hits].sort((a, b) => a.index - b.index)
    for (let i = 0; i < sorted.length; i++) {
      const h = sorted[i]
      if (h.index < cursor) continue
      if (h.index > cursor) {
        nodes.push({ key: `t-${cursor}`, text: text.slice(cursor, h.index) })
      }
      nodes.push({ key: `h-${h.index}-${i}`, text: h.match, hit: h })
      cursor = h.index + h.match.length
    }
    if (cursor < text.length) nodes.push({ key: `t-end`, text: text.slice(cursor) })
    return nodes
  }, [text, hits])

  return (
    <div className="page shell">
      <header className="page-head">
        <div className="section-label">Черновик</div>
        <h1>Проверка абзаца</h1>
        <p>
          Вставьте фрагмент сочинения — система подсветит типичные речевые сбои по правилам и
          устойчивым оборотам (без «магии ИИ»).
        </p>
      </header>

      <div className="grid-2">
        <div className="panel">
          <label htmlFor="draft" style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--muted)' }}>
            Ваш текст
          </label>
          <textarea
            id="draft"
            className="draft-area"
            rows={12}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Вставьте абзац сочинения…"
          />
          <div className="quiz-actions">
            <button type="button" className="btn btn-soft" onClick={() => setText(SAMPLE)}>
              Пример
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setText('')}>
              Очистить
            </button>
          </div>
        </div>

        <div className="panel">
          <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>
            Находки {hits.length ? `(${hits.length})` : ''}
          </h2>
          {!text.trim() ? (
            <p className="empty">Вставьте текст — здесь появится разбор.</p>
          ) : hits.length === 0 ? (
            <p className="empty">Явных шаблонных сбоев не видно. Всё равно перечитайте абзац вслух.</p>
          ) : (
            <>
              {highlighted && (
                <div className="draft-preview">
                  {highlighted.map((n) =>
                    n.hit ? (
                      <mark key={n.key} className="draft-mark" title={n.hit.rule.tip}>
                        {n.text}
                      </mark>
                    ) : (
                      <span key={n.key}>{n.text}</span>
                    ),
                  )}
                </div>
              )}
              <ul className="draft-list">
                {hits.map((h, i) => {
                  const type = getErrorType(h.rule.errorType)
                  return (
                    <li key={`${h.rule.id}-${i}`}>
                      <strong>«{h.match}»</strong> — {h.rule.label}
                      <div style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>{h.rule.tip}</div>
                      <Link to={`/practice?type=${type.id}`}>Тренировать: {type.short}</Link>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
