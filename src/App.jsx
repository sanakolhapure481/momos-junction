import { useCallback, useEffect, useState } from 'react'
import { HERO_SECTIONS } from './data/heroSections'
import { getCurrentPath } from './lib/router'
import { useCart } from './context/CartContext'
import { Header } from './components/Header'
import { CategoryTabs } from './components/CategoryTabs'
import { HeroTrack } from './components/HeroTrack'
import { StepChevron } from './components/StepChevron'
import { FullMenuDrawer } from './components/FullMenuDrawer'
import { CartDrawer } from './components/CartDrawer'
import { VisitModal } from './components/VisitModal'
import { AuthModal } from './components/AuthModal'
import { MomosBuddy } from './components/MomosBuddy'
import { AdminGuard } from './components/admin/AdminGuard'
import { AdminDashboard } from './components/admin/AdminDashboard'

function Storefront() {
  const { toast } = useCart()
  const [activeIndex, setActiveIndex] = useState(0)
  const [fullMenuOpen, setFullMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [visitOpen, setVisitOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [buddyOpen, setBuddyOpen] = useState(false)

  const overlayLocked = fullMenuOpen || cartOpen || visitOpen || authOpen || buddyOpen

  const handleCloseAll = useCallback(() => {
    setFullMenuOpen(false)
    setCartOpen(false)
    setVisitOpen(false)
    setAuthOpen(false)
    setBuddyOpen(false)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && overlayLocked) handleCloseAll()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [overlayLocked, handleCloseAll])

  const activeNav = fullMenuOpen ? 'full-menu' : visitOpen ? 'visit' : 'menu'
  const isLast = activeIndex === HERO_SECTIONS.length - 1

  return (
    <div className="mj-stage">
      <Header
        activeNav={activeNav}
        onSelectMenu={handleCloseAll}
        onOpenFullMenu={() => {
          setVisitOpen(false)
          setCartOpen(false)
          setFullMenuOpen(true)
        }}
        onOpenVisit={() => {
          setFullMenuOpen(false)
          setCartOpen(false)
          setVisitOpen(true)
        }}
        onOpenCart={() => {
          setFullMenuOpen(false)
          setVisitOpen(false)
          setCartOpen(true)
        }}
      />

      <CategoryTabs
        sections={HERO_SECTIONS}
        activeIndex={activeIndex}
        onSelect={setActiveIndex}
      />

      <HeroTrack
        sections={HERO_SECTIONS}
        activeIndex={activeIndex}
        onStep={setActiveIndex}
        locked={overlayLocked}
        onOpenFullMenu={() => setFullMenuOpen(true)}
      />

      <StepChevron
        isLast={isLast}
        onClick={() => setActiveIndex(isLast ? 0 : activeIndex + 1)}
      />

      <MomosBuddy isOpen={buddyOpen} onToggle={() => setBuddyOpen((o) => !o)} />

      {/* Transient cream/gold add-to-cart toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-sm border border-[#b9803a]/60 bg-[#141211]/95 px-4 py-2 text-xs text-[#efe3cf] shadow-xl backdrop-blur"
        >
          {toast}
        </div>
      )}

      <FullMenuDrawer isOpen={fullMenuOpen} onClose={() => setFullMenuOpen(false)} />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <VisitModal
        isOpen={visitOpen}
        onClose={() => setVisitOpen(false)}
        onOpenAuth={() => setAuthOpen(true)}
      />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  )
}

export default function App() {
  const [path, setPath] = useState(getCurrentPath)

  useEffect(() => {
    const sync = () => setPath(getCurrentPath())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  if (path === '/admin' || path.startsWith('/admin/')) {
    return (
      <AdminGuard>
        <AdminDashboard />
      </AdminGuard>
    )
  }

  return <Storefront />
}
