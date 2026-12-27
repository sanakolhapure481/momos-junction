import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db, googleProvider, isFirebaseConfigured } from '../config/firebase'

const AuthContext = createContext(null)

async function ensureUserProfile(firebaseUser, fallbackName) {
  if (!db || !firebaseUser) return 'customer'
  const ref = doc(db, 'users', firebaseUser.uid)
  const snap = await getDoc(ref)
  if (snap.exists()) {
    return snap.data()?.role === 'admin' ? 'admin' : 'customer'
  }
  // Client always creates with role: 'customer'. Admin role is out-of-band only.
  const displayName = (
    fallbackName ||
    firebaseUser.displayName ||
    firebaseUser.email?.split('@')[0] ||
    'Guest'
  )
    .trim()
    .slice(0, 80)

  await setDoc(ref, {
    uid: firebaseUser.uid,
    email: (firebaseUser.email || '').slice(0, 120),
    displayName: displayName || 'Guest',
    role: 'customer',
    createdAt: serverTimestamp(),
  })
  return 'customer'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState('customer')
  const [loading, setLoading] = useState(Boolean(auth))
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (!auth) return undefined
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setAuthError('')
      if (!firebaseUser) {
        setUser(null)
        setRole('customer')
        setLoading(false)
        return
      }
      setUser(firebaseUser)
      try {
        const resolvedRole = await ensureUserProfile(firebaseUser)
        setRole(resolvedRole)
      } catch {
        setRole('customer')
      } finally {
        setLoading(false)
      }
    })
    return unsub
  }, [])

  const signInGoogle = useCallback(async () => {
    if (!auth) {
      throw new Error('Firebase Auth is not configured.')
    }
    setAuthError('')
    const cred = await signInWithPopup(auth, googleProvider)
    const resolvedRole = await ensureUserProfile(cred.user)
    setRole(resolvedRole)
    return cred.user
  }, [])

  const signInEmail = useCallback(async (email, password) => {
    if (!auth) {
      throw new Error('Firebase Auth is not configured.')
    }
    setAuthError('')
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
    const resolvedRole = await ensureUserProfile(cred.user)
    setRole(resolvedRole)
    return cred.user
  }, [])

  const signUpEmail = useCallback(async (name, email, password) => {
    if (!auth) {
      throw new Error('Firebase Auth is not configured.')
    }
    setAuthError('')
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
    const cleanName = name.trim().slice(0, 80)
    if (cleanName) {
      await updateProfile(cred.user, { displayName: cleanName })
    }
    const resolvedRole = await ensureUserProfile(cred.user, cleanName)
    setRole(resolvedRole)
    return cred.user
  }, [])

  const signOut = useCallback(async () => {
    if (!auth) return
    await firebaseSignOut(auth)
    setUser(null)
    setRole('customer')
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin: Boolean(user && role === 'admin'),
        loading,
        isFirebaseConfigured,
        authError,
        setAuthError,
        signInGoogle,
        signInEmail,
        signUpEmail,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
