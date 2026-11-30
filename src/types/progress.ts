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
}
