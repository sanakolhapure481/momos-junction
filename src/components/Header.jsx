import { useEffect, useState } from 'react'
import { ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { BUSINESS } from '../config/business'
import { getISTHoursStatus } from '../lib/hours'
import { useCart } from '../context/CartContext'
import { MediaSlot } from './MediaSlot'
import { InstagramIcon } from './InstagramIcon'

export function Header({
  activeNav,
  onSelectMenu,
  onOpenFullMenu,
  onOpenVisit,
  onOpenCart,
}) {
  const { itemCount } = useCart()
  const [hours, setHours] = useState(() => getISTHoursStatus())

  useEffect(() => {
    const id = window.setInterval(() => setHours(getISTHoursStatus()), 60000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <header className="mj-header">
      <div className="flex items-center">
        <button
          type="button"
          onClick={onSelectMenu}
          className="flex cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left"
        >
          <MediaSlot
            src={BUSINESS.media.logo}
            alt={`${BUSINESS.name} logo`}
            compact
            rounded="rounded-full"
            className="h-9 w-9 shrink-0 border border-[#b9803a]/55 bg-black md:h-11 md:w-11"
            imgClassName="h-full w-full object-contain p-0.5"
          />
          <span className="mj-wordmark">{BUSINESS.wordmark}</span>
        </button>

        <nav className="mj-nav-links" aria-label="Primary navigation">
          <button
            type="button"
            onClick={onSelectMenu}
            className={`mj-nav-link ${activeNav === 'menu' ? 'is-active' : ''}`}
          >
            MENU
          </button>
          <button
            type="button"
            onClick={onOpenFullMenu}
            className={`mj-nav-link ${activeNav === 'full-menu' ? 'is-active' : ''}`}
          >
            FULL MENU
          </button>
          <button
            type="button"
            onClick={onOpenVisit}
            className={`mj-nav-link ${activeNav === 'visit' ? 'is-active' : ''}`}
          >
            VISIT
          </button>
        </nav>
      </div>

      <div className="flex items-center gap-2.5 md:gap-4">
        {/* Live IST status badge (desktop) */}
        <button
          type="button"
          onClick={onOpenVisit}
          className="hidden cursor-pointer items-center gap-2 rounded-full border border-[rgba(239,227,207,0.28)] bg-[#0c0b0b]/60 px-3 py-1 text-[11px] tracking-[0.12em] text-[#efe3cf] uppercase transition hover:border-[#b9803a] md:inline-flex"
          title={hours.detail}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              hours.isOpen
                ? 'bg-[#38a169] shadow-[0_0_8px_rgba(56,161,105,0.85)]'
                : 'bg-[#b9803a]'
            }`}
          />
          <span>{hours.label}</span>
        </button>

        {/* Instagram link (desktop) */}
        <a
          href={BUSINESS.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Follow ${BUSINESS.instagramHandle} on Instagram`}
          title={BUSINESS.instagramHandle}
          className="hidden h-9 w-9 items-center justify-center rounded-sm text-[#efe3cf]/85 transition hover:text-[#b9803a] md:inline-flex"
        >
          <InstagramIcon className="h-[19px] w-[19px]" />
        </a>

        {/* Mobile Full Menu icon */}
        <button
          type="button"
          onClick={onOpenFullMenu}
          aria-label="Open full menu"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-[rgba(239,227,207,0.28)] bg-transparent text-[#efe3cf] transition hover:border-[#b9803a] md:hidden"
        >
          <UtensilsCrossed className="h-4 w-4" strokeWidth={1.6} />
        </button>

        {/* Cart Bag icon */}
        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Open order bag, ${itemCount} items`}
          className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center border-0 bg-transparent text-[#efe3cf] transition hover:text-[#b9803a]"
        >
          <ShoppingBag className="h-[22px] w-[22px]" strokeWidth={1.5} />
          {itemCount > 0 && (
            <span className="absolute -top-0.5 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#b9803a] px-1 text-[10px] font-semibold text-[#16120f]">
              {itemCount > 99 ? '99+' : itemCount}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
