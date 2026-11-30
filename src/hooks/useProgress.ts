import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ErrorTypeId } from '../data/errorTypes'
import { ERROR_TYPES } from '../data/errorTypes'
import { todayKey } from '../lib/session'
import type { Attempt } from '../types/progress'

export type { Attempt }

export interface ProgressState {
  attempts: Attempt[]
  streak: number
  bestStreak: number
  lastPracticeDate: string | null
  lastDailyDate: string | null
  dayStreak: number
}

const KEY = 'rech-ege-progress-v2'

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem('rech-ege-progress')
    if (!raw) {
      return {
        attempts: [],
        streak: 0,
        bestStreak: 0,
        lastPracticeDate: null,
        lastDailyDate: null,
        dayStreak: 0,
      }
    }
    const parsed = JSON.parse(raw) as Partial<ProgressState>
    return {
      attempts: parsed.attempts ?? [],
      streak: parsed.streak ?? 0,
      bestStreak: parsed.bestStreak ?? 0,
      lastPracticeDate: parsed.lastPracticeDate ?? null,
      lastDailyDate: parsed.lastDailyDate ?? null,
      dayStreak: parsed.dayStreak ?? 0,
    }
  } catch {
    return {
      attempts: [],
      streak: 0,
      bestStreak: 0,
      lastPracticeDate: null,
      lastDailyDate: null,
      dayStreak: 0,
    }
  }
}

function yesterdayKey() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

export function useProgress() {
  const [state, setState] = useState<ProgressState>(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const recordAttempt = useCallback(
    (exerciseId: string, errorType: ErrorTypeId, correct: boolean) => {
      setState((prev) => {
        const attempts = [...prev.attempts, { exerciseId, errorType, correct, at: Date.now() }]
        let streak = prev.streak
        let bestStreak = prev.bestStreak
        if (correct) {
          streak += 1
          bestStreak = Math.max(bestStreak, streak)
        } else {
          streak = 0
        }

        const today = todayKey()
        let dayStreak = prev.dayStreak
        if (prev.lastPracticeDate !== today) {
          if (prev.lastPracticeDate === yesterdayKey()) dayStreak = Math.max(1, dayStreak) + 1
          else dayStreak = 1
        }

        return {
          ...prev,
          attempts,
          streak,
          bestStreak,
          lastPracticeDate: today,
          dayStreak,
        }
      })
    },
    [],
  )

  const markDailyDone = useCallback(() => {
    setState((prev) => ({ ...prev, lastDailyDate: todayKey() }))
  }, [])

  const reset = useCallback(() => {
    const empty: ProgressState = {
      attempts: [],
      streak: 0,
      bestStreak: 0,
      lastPracticeDate: null,
      lastDailyDate: null,
      dayStreak: 0,
    }
    setState(empty)
    localStorage.setItem(KEY, JSON.stringify(empty))
  }, [])

  const exportJson = useCallback(() => JSON.stringify(state, null, 2), [state])

  const total = state.attempts.length
  const correctCount = state.attempts.filter((a) => a.correct).length
  const accuracy = total ? Math.round((correctCount / total) * 100) : 0

  const byType = useMemo(
    () =>
      ERROR_TYPES.map((type) => {
        const items = state.attempts.filter((a) => a.errorType === type.id)
        const wrong = items.filter((a) => !a.correct).length
        const right = items.filter((a) => a.correct).length
        const acc = items.length ? Math.round((right / items.length) * 100) : null
        return { ...type, total: items.length, wrong, right, accuracy: acc }
      }).sort((a, b) => b.wrong - a.wrong || (a.accuracy ?? 101) - (b.accuracy ?? 101)),
    [state.attempts],
  )

  const weakAreas = byType.filter((t) => t.total >= 2 && (t.accuracy ?? 100) < 70)

  const confusions = useMemo(() => {
    const recentWrong = state.attempts.filter((a) => !a.correct).slice(-40)
    const counts = new Map<ErrorTypeId, number>()
    for (const a of recentWrong) counts.set(a.errorType, (counts.get(a.errorType) ?? 0) + 1)
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, n]) => ({ type: ERROR_TYPES.find((t) => t.id === id)!, count: n }))
  }, [state.attempts])

  const weekly = useMemo(() => {
    const days: { key: string; total: number; ok: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      const items = state.attempts.filter((a) => new Date(a.at).toISOString().slice(0, 10) === key)
      days.push({
        key,
        total: items.length,
        ok: items.filter((a) => a.correct).length,
      })
    }
    return days
  }, [state.attempts])

  const last7 = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
    const items = state.attempts.filter((a) => a.at >= weekAgo)
    const ok = items.filter((a) => a.correct).length
    return {
      total: items.length,
      accuracy: items.length ? Math.round((ok / items.length) * 100) : 0,
    }
  }, [state.attempts])

  const dailyDone = state.lastDailyDate === todayKey()

  return {
    ...state,
    total,
    correctCount,
    accuracy,
    byType,
    weakAreas,
    confusions,
    weekly,
    last7,
    dailyDone,
    recordAttempt,
    markDailyDone,
    reset,
    exportJson,
  }
}
