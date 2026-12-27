import { ShieldAlert, ArrowLeft, Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { navigate } from '../../lib/router'
import { AuthModal } from '../AuthModal'
import { useState } from 'react'

export function AdminGuard({ children }) {
  const { user, isAdmin, loading, signOut } = useAuth()
  const [authOpen, setAuthOpen] = useState(false)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0c0b0b] text-[#efe3cf]">
        <Loader2 className="h-6 w-6 animate-spin text-[#b9803a]" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0c0b0b] px-6 text-center text-[#efe3cf]">
        <p className="font-[family-name:var(--caps)] text-[10px] tracking-[0.24em] text-[#b9803a] uppercase">
          Protected Area
        </p>
        <h1 className="mt-2 font-[family-name:var(--serif)] text-3xl font-medium">
          Admin Sign In
        </h1>
        <p className="mt-2 max-w-sm text-sm text-[#958a80]">
          Sign in with an authorized admin account to manage menu items, orders, and Q&A replies.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="cursor-pointer rounded-sm bg-[#efe3cf] px-5 py-2.5 font-[family-name:var(--serif)] text-sm font-medium text-[#16120f] hover:opacity-90"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-[rgba(239,227,207,0.3)] px-4 py-2.5 text-sm text-[#efe3cf] hover:border-[#b9803a]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Menu</span>
          </button>
        </div>
        <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0c0b0b] px-6 text-center text-[#efe3cf]">
        <ShieldAlert className="h-10 w-10 text-[#b9803a]" />
        <h1 className="mt-3 font-[family-name:var(--serif)] text-2xl font-medium">
          Access Restricted
        </h1>
        <p className="mt-2 max-w-sm text-sm text-[#958a80]">
          Signed in as {user.email}. This dashboard requires the <code className="text-[#efe3cf]">admin</code> role on your user record.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#efe3cf] px-4 py-2 font-[family-name:var(--serif)] text-sm font-medium text-[#16120f]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Menu</span>
          </button>
          <button
            type="button"
            onClick={signOut}
            className="cursor-pointer rounded-sm border border-[rgba(239,227,207,0.3)] px-4 py-2 text-sm text-[#efe3cf] hover:border-[#b9803a]"
          >
            Sign Out
          </button>
        </div>
      </div>
    )
  }

  return children
}
