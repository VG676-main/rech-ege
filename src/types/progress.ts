import type { ErrorTypeId } from '../data/errorTypes'

export interface Attempt {
  exerciseId: string
  errorType: ErrorTypeId
  correct: boolean
  at: number
}
