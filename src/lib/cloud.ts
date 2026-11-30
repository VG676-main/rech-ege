import { getSupabase, isCloudEnabled } from './supabase'
import type { ProgressState } from '../types/progress'
import { normalizeProgress } from '../types/progress'

export { isCloudEnabled }

export async function cloudRegister(email: string, password: string, name: string) {
  const sb = getSupabase()
  if (!sb) throw new Error('Облако не настроено')

  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: { data: { name } },
  })
  if (error) throw new Error(mapAuthError(error.message))
  if (!data.user) throw new Error('Не удалось создать аккаунт')

  // Upsert profile row
  await sb.from('profiles').upsert({
    id: data.user.id,
    email,
    name,
    progress: null,
    updated_at: new Date().toISOString(),
  })

  return { userId: data.user.id, name, email }
}

export async function cloudLogin(email: string, password: string) {
  const sb = getSupabase()
  if (!sb) throw new Error('Облако не настроено')

  const { data, error } = await sb.auth.signInWithPassword({ email, password })
  if (error) throw new Error(mapAuthError(error.message))
  if (!data.user) throw new Error('Не удалось войти')

  const name =
    (data.user.user_metadata?.name as string | undefined) ||
    email.split('@')[0]

  return {
    userId: data.user.id,
    name,
    email: data.user.email || email,
  }
}

export async function cloudLogout() {
  const sb = getSupabase()
  if (!sb) return
  await sb.auth.signOut()
}

export async function cloudLoadProgress(userId: string): Promise<ProgressState | null> {
  const sb = getSupabase()
  if (!sb) return null

  const { data, error } = await sb
    .from('profiles')
    .select('progress, name')
    .eq('id', userId)
    .maybeSingle()

  if (error || !data?.progress) return null
  return normalizeProgress(data.progress as Partial<ProgressState>)
}

export async function cloudSaveProgress(
  userId: string,
  progress: ProgressState,
  name: string,
  email: string,
) {
  const sb = getSupabase()
  if (!sb) return

  const { error } = await sb.from('profiles').upsert({
    id: userId,
    email,
    name,
    progress,
    updated_at: new Date().toISOString(),
  })
  if (error) throw new Error(error.message)
}

function mapAuthError(msg: string) {
  const m = msg.toLowerCase()
  if (m.includes('already registered') || m.includes('already been registered')) {
    return 'Этот email уже зарегистрирован. Войдите.'
  }
  if (m.includes('invalid login') || m.includes('invalid credentials')) {
    return 'Неверный email или пароль'
  }
  if (m.includes('password')) return 'Пароль слишком короткий или слабый'
  return msg
}
