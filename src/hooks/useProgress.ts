import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ErrorTypeId } from '../data/errorTypes'
import { ERROR_TYPES } from '../data/errorTypes'
import { loadUserProgress, persistProgress, type SessionState } from '../lib/auth'
import { todayKey } from '../lib/session'
import { emptyProgress, type Attempt, type ProgressState } from '../types/progress'

export type { Attempt, ProgressState }

function recomputeDayStreak(practiceDays: string[]): number {
  const set = new Set(practiceDays)
  const cursor = new Date()
  if (!set.has(todayKey())) {
    cursor.setDate(cursor.getDate() - 1)
    if (!set.has(cursor.toISOString().slice(0, 10))) return 0
  }
  let streak = 0
  for (;;) {
    const key = cursor.toISOString().slice(0, 10)
    if (!set.has(key)) break
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function useProgress(session: SessionState | null) {
  const userId = session?.userId ?? null
  const [state, setState] = useState<ProgressState>(() =>
    userId ? loadUserProgress(userId) : emptyProgress(),
  )
  const saveTimer = useRef<number | null>(null)

  useEffect(() => {
    setState(userId ? loadUserProgress(userId) : emptyProgress())
  }, [userId])

  useEffect(() => {
    if (!session) return
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      void persistProgress(session, state)
    }, 350)
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current)
    }
  }, [session, state])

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
        const practiceDays = prev.practiceDays.includes(today)
          ? prev.practiceDays
          : [...prev.practiceDays, today].slice(-400)

        return {
          ...prev,
          attempts,
          streak,
          bestStreak,
          lastPracticeDate: today,
          dayStreak: recomputeDayStreak(practiceDays),
          practiceDays,
        }
      })
    },
    [userId],
  )

  const markDailyDone = useCallback(() => {
    if (!userId) return
    setState((prev) => {
      const today = todayKey()
      const practiceDays = prev.practiceDays.includes(today)
        ? prev.practiceDays
        : [...prev.practiceDays, today]
      return {
        ...prev,
        lastDailyDate: today,
        lastPracticeDate: today,
        practiceDays,
        dayStreak: recomputeDayStreak(practiceDays),
      }
    })
  }, [userId])

  const reset = useCallback(() => {
    const next = emptyProgress()
    setState(next)
    if (session) void persistProgress(session, next)
  }, [session])

  const replaceProgress = useCallback((next: ProgressState) => {
    setState(next)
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
    const days: { key: string; total: number; ok: number; practiced: boolean }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      const items = state.attempts.filter((a) => new Date(a.at).toISOString().slice(0, 10) === key)
      days.push({
        key,
        total: items.length,
        ok: items.filter((a) => a.correct).length,
        practiced: state.practiceDays.includes(key) || items.length > 0,
      })
    }
    return days
  }, [state.attempts, state.practiceDays])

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
  const practicedToday = state.practiceDays.includes(todayKey()) || state.lastPracticeDate === todayKey()
  const daysForStreak =
    state.practiceDays.length > 0
      ? state.practiceDays
      : state.lastPracticeDate
        ? [state.lastPracticeDate]
        : []
  const dayStreak = recomputeDayStreak(daysForStreak)

  return {
    ...state,
    dayStreak,
    total,
    correctCount,
    accuracy,
    byType,
    weakAreas,
    confusions,
    weekly,
    last7,
    dailyDone,
    practicedToday,
    recordAttempt,
    markDailyDone,
    reset,
    replaceProgress,
    exportJson,
  }
}
