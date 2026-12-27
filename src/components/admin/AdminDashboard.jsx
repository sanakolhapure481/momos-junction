import { useState } from 'react'
import { ArrowLeft, LogOut, UtensilsCrossed, ClipboardList, MessageSquareText } from 'lucide-react'
import { BUSINESS } from '../../config/business'
import { useAuth } from '../../context/AuthContext'
import { navigate } from '../../lib/router'
import { MenuManager } from './MenuManager'
import { OrderBoard } from './OrderBoard'
import { FaqManager } from './FaqManager'

const TABS = [
  { id: 'orders', label: 'Live Orders', icon: ClipboardList },
  { id: 'menu', label: 'Menu Items', icon: UtensilsCrossed },
  { id: 'faqs', label: 'Momos Buddy Q&A', icon: MessageSquareText },
]

export function AdminDashboard() {
  const { user, signOut } = useAuth()
  const [tab, setTab] = useState('orders')

  return (
    <div className="mj-scroll min-h-screen bg-[#0c0b0b] text-[#efe3cf]">
      <header className="sticky top-0 z-30 border-b border-[rgba(239,227,207,0.2)] bg-[#100e0d]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[rgba(239,227,207,0.26)] px-3 py-1.5 text-xs text-[#efe3cf] hover:border-[#b9803a]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Menu</span>
            </button>
            <div>
              <p className="font-[family-name:var(--caps)] text-[10px] tracking-[0.22em] text-[#b9803a] uppercase">
                Owner Console
              </p>
              <h1 className="font-[family-name:var(--serif)] text-xl font-medium">
                {BUSINESS.wordmark}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden text-[#958a80] sm:inline">{user?.email}</span>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[rgba(239,227,207,0.26)] px-3 py-1.5 text-[#efe3cf] hover:border-[#b9803a]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-4 py-3 font-[family-name:var(--caps)] text-[11px] tracking-[0.16em] uppercase transition ${
                  active
                    ? 'border-[#b9803a] text-[#efe3cf]'
                    : 'border-transparent text-[#958a80] hover:text-[#efe3cf]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            )
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-7">
        {tab === 'orders' && <OrderBoard />}
        {tab === 'menu' && <MenuManager />}
        {tab === 'faqs' && <FaqManager />}
      </main>
    </div>
  )
}
