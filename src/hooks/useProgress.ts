import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ErrorTypeId } from '../data/errorTypes'
import { ERROR_TYPES } from '../data/errorTypes'
import { loadUserProgress, saveUserProgress } from '../lib/auth'
import { todayKey } from '../lib/session'
import type { Attempt, ProgressState } from '../types/progress'

export type { Attempt, ProgressState }

function empty(): ProgressState {
  return {
    attempts: [],
    streak: 0,
    bestStreak: 0,
    lastPracticeDate: null,
    lastDailyDate: null,
    dayStreak: 0,
  }
}

function yesterdayKey() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

export function useProgress(userId: string | null) {
  const [state, setState] = useState<ProgressState>(() =>
    userId ? loadUserProgress(userId) : empty(),
  )

  useEffect(() => {
    setState(userId ? loadUserProgress(userId) : empty())
  }, [userId])

  useEffect(() => {
    if (!userId) return
    saveUserProgress(userId, state)
  }, [userId, state])

  const recordAttempt = useCallback(
    (exerciseId: string, errorType: ErrorTypeId, correct: boolean) => {
      if (!userId) return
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
    [userId],
  )

  const markDailyDone = useCallback(() => {
    if (!userId) return
    setState((prev) => ({ ...prev, lastDailyDate: todayKey() }))
  }, [userId])

  const reset = useCallback(() => {
    const next = empty()
    setState(next)
    if (userId) saveUserProgress(userId, next)
  }, [userId])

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
