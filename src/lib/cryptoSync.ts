import type { ProgressState } from '../types/progress'
import { normalizeProgress } from '../types/progress'

export interface SyncPayload {
  v: 1
  email: string
  name: string
  progress: ProgressState
  savedAt: number
}

function bytesToBase64(bytes: Uint8Array) {
  let s = ''
  bytes.forEach((b) => {
    s += String.fromCharCode(b)
  })
  return btoa(s)
}

function base64ToBytes(b64: string) {
  const s = atob(b64)
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

async function deriveKey(password: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt.buffer as ArrayBuffer, iterations: 120_000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

/** Create portable account sync code for another device */
export async function exportSyncCode(
  email: string,
  name: string,
  password: string,
  progress: ProgressState,
): Promise<string> {
  const payload: SyncPayload = {
    v: 1,
    email: email.trim().toLowerCase(),
    name,
    progress: normalizeProgress(progress),
    savedAt: Date.now(),
  }
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(password, salt)
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(JSON.stringify(payload)),
  )
  const pack = new Uint8Array(salt.length + iv.length + cipher.byteLength)
  pack.set(salt, 0)
  pack.set(iv, salt.length)
  pack.set(new Uint8Array(cipher), salt.length + iv.length)
  return `RECH1.${bytesToBase64(pack)}`
}

export async function importSyncCode(code: string, password: string): Promise<SyncPayload> {
  const raw = code.trim().replace(/\s+/g, '')
  if (!raw.startsWith('RECH1.')) throw new Error('Неверный формат кода синхронизации')
  const pack = base64ToBytes(raw.slice(6))
  if (pack.length < 30) throw new Error('Код повреждён')
  const salt = pack.slice(0, 16)
  const iv = pack.slice(16, 28)
  const data = pack.slice(28)
  const key = await deriveKey(password, salt)
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data)
    const parsed = JSON.parse(new TextDecoder().decode(plain)) as SyncPayload
    if (parsed.v !== 1 || !parsed.email || !parsed.progress) {
      throw new Error('Неверное содержимое кода')
    }
    parsed.progress = normalizeProgress(parsed.progress)
    return parsed
  } catch {
    throw new Error('Не удалось расшифровать. Проверьте пароль и код.')
  }
}
