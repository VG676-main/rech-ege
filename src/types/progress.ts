import type { ErrorTypeId } from '../data/errorTypes'

export interface Attempt {
  exerciseId: string
  errorType: ErrorTypeId
  correct: boolean
  at: number
}

export interface ProgressState {
  attempts: Attempt[]
  streak: number
  bestStreak: number
  lastPracticeDate: string | null
  lastDailyDate: string | null
  dayStreak: number
  /** ISO dates (YYYY-MM-DD) with any practice — for streak calendar */
  practiceDays: string[]
}

export function emptyProgress(): ProgressState {
  return {
    attempts: [],
    streak: 0,
    bestStreak: 0,
    lastPracticeDate: null,
    lastDailyDate: null,
    dayStreak: 0,
    practiceDays: [],
  }
}

export function normalizeProgress(parsed: Partial<ProgressState>): ProgressState {
  return {
    attempts: parsed.attempts ?? [],
    streak: parsed.streak ?? 0,
    bestStreak: parsed.bestStreak ?? 0,
    lastPracticeDate: parsed.lastPracticeDate ?? null,
    lastDailyDate: parsed.lastDailyDate ?? null,
    dayStreak: parsed.dayStreak ?? 0,
    practiceDays: parsed.practiceDays ?? [],
  }
}
