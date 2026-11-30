import { emptyProgress, normalizeProgress, type ProgressState } from '../types/progress'
import { exportSyncCode, importSyncCode } from './cryptoSync'
import {
  cloudLoadProgress,
  cloudLogin,
  cloudLogout,
  cloudRegister,
  cloudSaveProgress,
  isCloudEnabled,
} from './cloud'

export interface UserRecord {
  id: string
  email: string
  name: string
  passHash: string
  createdAt: number
}

export interface SessionState {
  userId: string
  name: string
  email: string
  cloud: boolean
}

const USERS_KEY = 'rech-ege-users-v2'
const SESSION_KEY = 'rech-ege-session-v2'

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
    if (!session.userId || !session.email) return null
    return session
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
      const legacy = localStorage.getItem('rech-ege-progress-v2') ?? localStorage.getItem('rech-ege-progress')
      if (legacy) {
        localStorage.setItem(progressKey(userId), legacy)
        return normalizeProgress(JSON.parse(legacy) as Partial<ProgressState>)
      }
      return emptyProgress()
    }
    return normalizeProgress(JSON.parse(raw) as Partial<ProgressState>)
  } catch {
    return emptyProgress()
  }
}

export function saveUserProgressLocal(userId: string, state: ProgressState) {
  localStorage.setItem(progressKey(userId), JSON.stringify(state))
}

async function hashPassword(password: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function validate(email: string, name: string, password: string) {
  const e = normalizeEmail(email)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Error('Введите корректный email')
  if (name.trim().length < 2) throw new Error('Имя слишком короткое')
  if (password.length < 6) throw new Error('Пароль — минимум 6 символов')
  return e
}

export async function registerUser(
  email: string,
  name: string,
  password: string,
): Promise<SessionState> {
  const e = validate(email, name, password)
  const cleanName = name.trim()

  if (isCloudEnabled) {
    try {
      const cloud = await cloudRegister(e, password, cleanName)
      const session: SessionState = {
        userId: cloud.userId,
        name: cleanName,
        email: e,
        cloud: true,
      }
      saveSession(session)
      const localUsers = loadUsers().filter((u) => u.email !== e)
      localUsers.push({
        id: cloud.userId,
        email: e,
        name: cleanName,
        passHash: await hashPassword(password, cloud.userId),
        createdAt: Date.now(),
      })
      saveUsers(localUsers)
      return session
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Ошибка облака'
      if (msg.includes('email-already-in-use')) {
        throw new Error('Этот email уже зарегистрирован. Войдите.')
      }
      // fall through to local if cloud misconfigured
      if (!msg.includes('Облако не настроено')) {
        throw new Error(msg.includes('auth/') ? 'Ошибка регистрации в облаке' : msg)
      }
    }
  }

  const users = loadUsers()
  if (users.some((u) => u.email === e)) throw new Error('Этот email уже зарегистрирован')

  const id = crypto.randomUUID()
  const passHash = await hashPassword(password, id)
  users.push({ id, email: e, name: cleanName, passHash, createdAt: Date.now() })
  saveUsers(users)

  const guest = localStorage.getItem('rech-ege-progress-v2')
  if (guest && !localStorage.getItem(progressKey(id))) {
    localStorage.setItem(progressKey(id), guest)
  }

  const session: SessionState = { userId: id, name: cleanName, email: e, cloud: false }
  saveSession(session)
  return session
}

export async function loginUser(email: string, password: string): Promise<SessionState> {
  const e = normalizeEmail(email)
  if (!e || password.length < 6) throw new Error('Введите email и пароль (от 6 символов)')

  if (isCloudEnabled) {
    try {
      const cloud = await cloudLogin(e, password)
      const session: SessionState = {
        userId: cloud.userId,
        name: cloud.name,
        email: e,
        cloud: true,
      }
      saveSession(session)
      const remote = await cloudLoadProgress(cloud.userId)
      if (remote) saveUserProgressLocal(cloud.userId, remote)
      const users = loadUsers().filter((u) => u.email !== e)
      users.push({
        id: cloud.userId,
        email: e,
        name: cloud.name,
        passHash: await hashPassword(password, cloud.userId),
        createdAt: Date.now(),
      })
      saveUsers(users)
      return session
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('invalid-credential') || msg.includes('user-not-found') || msg.includes('wrong-password')) {
        // try local fallback below
      } else if (msg.includes('Облако не настроено')) {
        // local
      } else if (isCloudEnabled && msg) {
        // continue to local
      }
    }
  }

  const users = loadUsers()
  const user = users.find((u) => u.email === e)
  if (!user) {
    throw new Error(
      'Аккаунт не найден на этом устройстве. Войдите по коду синхронизации с телефона или зарегистрируйтесь.',
    )
  }
  const passHash = await hashPassword(password, user.id)
  if (passHash !== user.passHash) throw new Error('Неверный пароль')
  const session: SessionState = {
    userId: user.id,
    name: user.name,
    email: user.email,
    cloud: false,
  }
  saveSession(session)
  return session
}

/** Restore account on a new device from encrypted sync code */
export async function loginWithSyncCode(
  code: string,
  password: string,
): Promise<SessionState> {
  const payload = await importSyncCode(code, password)
  const e = payload.email
  let users = loadUsers()
  let user = users.find((u) => u.email === e)

  if (!user) {
    const id = crypto.randomUUID()
    user = {
      id,
      email: e,
      name: payload.name,
      passHash: await hashPassword(password, id),
      createdAt: Date.now(),
    }
    users = [...users.filter((u) => u.email !== e), user]
    saveUsers(users)
  } else {
    user = {
      ...user,
      name: payload.name,
      passHash: await hashPassword(password, user.id),
    }
    users = users.map((u) => (u.email === e ? user! : u))
    saveUsers(users)
  }

  saveUserProgressLocal(user.id, payload.progress)

  if (isCloudEnabled) {
    try {
      const cloud = await cloudLogin(e, password).catch(async () => cloudRegister(e, password, payload.name))
      saveUserProgressLocal(cloud.userId, payload.progress)
      await cloudSaveProgress(cloud.userId, payload.progress, payload.name, e)
      const session: SessionState = {
        userId: cloud.userId,
        name: payload.name,
        email: e,
        cloud: true,
      }
      saveSession(session)
      return session
    } catch {
      /* keep local */
    }
  }

  const session: SessionState = {
    userId: user.id,
    name: payload.name,
    email: e,
    cloud: false,
  }
  saveSession(session)
  return session
}

export async function makeSyncCode(session: SessionState, password: string): Promise<string> {
  const progress = loadUserProgress(session.userId)
  return exportSyncCode(session.email, session.name, password, progress)
}

export async function persistProgress(session: SessionState, state: ProgressState) {
  saveUserProgressLocal(session.userId, state)
  if (session.cloud && isCloudEnabled) {
    try {
      await cloudSaveProgress(session.userId, state, session.name, session.email)
    } catch {
      /* offline — local kept */
    }
  }
}

export async function logoutUser(session: SessionState | null) {
  saveSession(null)
  if (session?.cloud) await cloudLogout().catch(() => undefined)
}

export { isCloudEnabled, emptyProgress }
