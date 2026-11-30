import type { ProgressState } from '../types/progress'

export interface UserRecord {
  id: string
  name: string
  passHash: string
  createdAt: number
}

export interface SessionState {
  userId: string
  name: string
}

const USERS_KEY = 'rech-ege-users-v1'
const SESSION_KEY = 'rech-ege-session-v1'

function emptyProgress(): ProgressState {
  return {
    attempts: [],
    streak: 0,
    bestStreak: 0,
    lastPracticeDate: null,
    lastDailyDate: null,
    dayStreak: 0,
  }
}

export function progressKey(userId: string) {
  return `rech-ege-progress-v2:${userId}`
}

export function loadUsers(): UserRecord[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? (JSON.parse(raw) as UserRecord[]) : []
  } catch {
    return []
  }
}

function saveUsers(users: UserRecord[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function loadSession(): SessionState | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as SessionState
    const user = loadUsers().find((u) => u.id === session.userId)
    return user ? { userId: user.id, name: user.name } : null
  } catch {
    return null
  }
}

export function saveSession(session: SessionState | null) {
  if (!session) localStorage.removeItem(SESSION_KEY)
  else localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function loadUserProgress(userId: string): ProgressState {
  try {
    const raw = localStorage.getItem(progressKey(userId))
    if (!raw) {
      // migrate legacy guest progress once
      const legacy = localStorage.getItem('rech-ege-progress-v2') ?? localStorage.getItem('rech-ege-progress')
      if (legacy) {
        localStorage.setItem(progressKey(userId), legacy)
        return JSON.parse(legacy) as ProgressState
      }
      return emptyProgress()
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
    return emptyProgress()
  }
}

export function saveUserProgress(userId: string, state: ProgressState) {
  localStorage.setItem(progressKey(userId), JSON.stringify(state))
}

async function hashPassword(password: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function registerUser(name: string, password: string): Promise<SessionState> {
  const clean = name.trim()
  if (clean.length < 2) throw new Error('Имя слишком короткое')
  if (password.length < 4) throw new Error('Пароль — минимум 4 символа')

  const users = loadUsers()
  if (users.some((u) => u.name.toLowerCase() === clean.toLowerCase())) {
    throw new Error('Такое имя уже занято')
  }

  const id = crypto.randomUUID()
  const passHash = await hashPassword(password, id)
  const user: UserRecord = { id, name: clean, passHash, createdAt: Date.now() }
  users.push(user)
  saveUsers(users)

  // attach any guest progress to the new account
  const guest = localStorage.getItem('rech-ege-progress-v2')
  if (guest && !localStorage.getItem(progressKey(id))) {
    localStorage.setItem(progressKey(id), guest)
  }

  const session = { userId: id, name: clean }
  saveSession(session)
  return session
}

export async function loginUser(name: string, password: string): Promise<SessionState> {
  const clean = name.trim()
  const users = loadUsers()
  const user = users.find((u) => u.name.toLowerCase() === clean.toLowerCase())
  if (!user) throw new Error('Пользователь не найден')
  const passHash = await hashPassword(password, user.id)
  if (passHash !== user.passHash) throw new Error('Неверный пароль')
  const session = { userId: user.id, name: user.name }
  saveSession(session)
  return session
}

export function logoutUser() {
  saveSession(null)
}
