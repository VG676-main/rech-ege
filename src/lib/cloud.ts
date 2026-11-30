import { getFirebase, isCloudEnabled } from './firebase'
import type { ProgressState } from '../types/progress'
import { normalizeProgress } from '../types/progress'

export { isCloudEnabled }

export async function cloudRegister(email: string, password: string, name: string) {
  const fb = await getFirebase()
  if (!fb) throw new Error('Облако не настроено')
  const { createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth')
  const cred = await createUserWithEmailAndPassword(fb.auth, email, password)
  await updateProfile(cred.user, { displayName: name })
  return { userId: cred.user.uid, name, email }
}

export async function cloudLogin(email: string, password: string) {
  const fb = await getFirebase()
  if (!fb) throw new Error('Облако не настроено')
  const { signInWithEmailAndPassword } = await import('firebase/auth')
  const cred = await signInWithEmailAndPassword(fb.auth, email, password)
  return {
    userId: cred.user.uid,
    name: cred.user.displayName || email.split('@')[0],
    email: cred.user.email || email,
  }
}

export async function cloudLogout() {
  const fb = await getFirebase()
  if (!fb) return
  const { signOut } = await import('firebase/auth')
  await signOut(fb.auth)
}

export async function cloudLoadProgress(userId: string): Promise<ProgressState | null> {
  const fb = await getFirebase()
  if (!fb) return null
  const { doc, getDoc } = await import('firebase/firestore')
  const snap = await getDoc(doc(fb.db, 'users', userId))
  if (!snap.exists()) return null
  const data = snap.data() as { progress?: Partial<ProgressState> }
  return data.progress ? normalizeProgress(data.progress) : null
}

export async function cloudSaveProgress(
  userId: string,
  progress: ProgressState,
  name: string,
  email: string,
) {
  const fb = await getFirebase()
  if (!fb) return
  const { doc, setDoc } = await import('firebase/firestore')
  await setDoc(
    doc(fb.db, 'users', userId),
    {
      name,
      email,
      progress,
      updatedAt: Date.now(),
    },
    { merge: true },
  )
}
