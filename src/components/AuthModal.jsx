import { useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import { BUSINESS } from '../config/business'
import { useAuth } from '../context/AuthContext'
import { MediaSlot } from './MediaSlot'

export function AuthModal({ isOpen, onClose }) {
  const { signInGoogle, signInEmail, signUpEmail, isFirebaseConfigured } = useAuth()
  const [mode, setMode] = useState('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleGoogle = async () => {
    setError('')
    setBusy(true)
    try {
      await signInGoogle()
      onClose()
    } catch (err) {
      setError(err?.message || 'Google sign-in failed.')
    } finally {
      setBusy(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'signup') {
        if (!name.trim()) throw new Error('Please enter your name.')
        await signUpEmail(name, email, password)
      } else {
        await signInEmail(email, password)
      }
      setPassword('')
      onClose()
    } catch (err) {
      setError(err?.message || 'Authentication failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] rounded-sm border border-[rgba(239,227,207,0.22)] bg-[#100e0d] p-6 text-[#efe3cf]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <MediaSlot
              src={BUSINESS.media.logo}
              alt={`${BUSINESS.name} logo`}
              compact
              rounded="rounded-full"
              className="h-12 w-12 shrink-0 border border-[#b9803a]/60 bg-black"
              imgClassName="h-full w-full object-contain p-0.5"
            />
            <div>
              <h2 className="font-[family-name:var(--serif)] text-xl font-medium leading-tight">
                {mode === 'signin' ? 'Sign In' : 'Create Account'}
              </h2>
              <p className="mt-0.5 text-[10px] tracking-[0.12em] text-[#b9803a] uppercase">
                {BUSINESS.shortTagline}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-[rgba(239,227,207,0.28)] bg-transparent text-[#efe3cf]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isFirebaseConfigured ? (
          <p className="mt-4 text-xs text-amber-300">
            Firebase environment keys are not configured.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogle}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-[rgba(239,227,207,0.34)] bg-[#171413] py-2.5 text-xs font-medium text-[#efe3cf] hover:border-[#b9803a]"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-2 text-[10px] tracking-[0.16em] text-[#958a80] uppercase">
              <span className="h-px flex-1 bg-[rgba(239,227,207,0.14)]" />
              <span>or</span>
              <span className="h-px flex-1 bg-[rgba(239,227,207,0.14)]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-2.5">
              {mode === 'signup' && (
                <input
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-sm border border-[rgba(239,227,207,0.22)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80] focus:border-[#b9803a] focus:outline-none"
                />
              )}
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-sm border border-[rgba(239,227,207,0.22)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80] focus:border-[#b9803a] focus:outline-none"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-sm border border-[rgba(239,227,207,0.22)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80] focus:border-[#b9803a] focus:outline-none"
              />
              {error && <p className="text-[11px] text-red-300">{error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="w-full cursor-pointer rounded-sm bg-[#efe3cf] py-2.5 font-[family-name:var(--serif)] text-xs font-medium text-[#16120f] hover:opacity-90"
              >
                {mode === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setMode(mode === 'signin' ? 'signup' : 'signin')
                setError('')
              }}
              className="w-full cursor-pointer border-0 bg-transparent text-center text-[11px] text-[#b9803a] underline"
            >
              {mode === 'signin' ? 'Need an account? Sign up' : 'Already registered? Sign in'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
