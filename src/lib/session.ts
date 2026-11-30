import type { ErrorTypeId } from '../data/errorTypes'
import { ERROR_TYPES } from '../data/errorTypes'
import { EXERCISES, shuffle, type Exercise } from '../data/exercises'
import type { Attempt } from '../types/progress'

export type SessionKind = 'mixed' | 'weak' | 'daily' | 'essay' | ErrorTypeId

export const SESSION_SIZES = {
  daily: 3,
  default: 7,
  long: 12,
} as const

function accuracyByType(attempts: Attempt[]): Map<ErrorTypeId, number> {
  const map = new Map<ErrorTypeId, { ok: number; n: number }>()
  for (const a of attempts) {
    const cur = map.get(a.errorType) ?? { ok: 0, n: 0 }
    cur.n += 1
    if (a.correct) cur.ok += 1
    map.set(a.errorType, cur)
  }
  const out = new Map<ErrorTypeId, number>()
  for (const t of ERROR_TYPES) {
    const cur = map.get(t.id)
    out.set(t.id, cur && cur.n ? cur.ok / cur.n : 0.55)
  }
  return out
}

/** Weight weak types higher for spaced practice */
export function buildSmartQueue(
  attempts: Attempt[],
  size: number,
  opts?: { onlyEssay?: boolean; type?: ErrorTypeId | 'all'; preferWeak?: boolean },
): Exercise[] {
  let pool = [...EXERCISES]
  if (opts?.onlyEssay) pool = pool.filter((e) => e.mode === 'essay')
  if (opts?.type && opts.type !== 'all') pool = pool.filter((e) => e.errorType === opts.type)

  if (!pool.length) return []

  const acc = accuracyByType(attempts)
  const scored = pool.map((ex) => {
    const a = acc.get(ex.errorType) ?? 0.55
    const weakness = 1 - a
    const recentWrong = attempts
      .slice(-30)
      .some((x) => x.exerciseId === ex.id && !x.correct)
    const seen = attempts.some((x) => x.exerciseId === ex.id)
    let score = weakness * 3 + (recentWrong ? 1.2 : 0) + (seen ? 0 : 0.4) + Math.random() * 0.35
    if (opts?.preferWeak) score += weakness * 2
    return { ex, score }
  })

  scored.sort((a, b) => b.score - a.score)
  const picked: Exercise[] = []
  const usedTypes = new Map<ErrorTypeId, number>()

  for (const row of scored) {
    if (picked.length >= size) break
    const count = usedTypes.get(row.ex.errorType) ?? 0
    if (count >= Math.ceil(size / 3) && scored.length > size) continue
    picked.push(row.ex)
    usedTypes.set(row.ex.errorType, count + 1)
  }

  while (picked.length < size && picked.length < pool.length) {
    const rest = shuffle(pool.filter((e) => !picked.includes(e)))
    if (!rest.length) break
    picked.push(rest[0])
  }

  return shuffle(picked).slice(0, size)
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export function isDailyDone(lastDailyDate: string | null) {
  return lastDailyDate === todayKey()
}
