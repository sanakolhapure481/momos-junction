import { useMemo, useState } from 'react'
import { X, Search, Plus } from 'lucide-react'
import { BUSINESS, MENU_CATEGORIES, VIBE_GALLERY } from '../config/business'
import { useMenu } from '../context/MenuContext'
import { useCart } from '../context/CartContext'
import { VegBadge } from './VegBadge'
import { MediaSlot } from './MediaSlot'
import { InstagramIcon } from './InstagramIcon'

function getFallbackThumb(category, itemId = '') {
  if (category === 'Steam Momos') return BUSINESS.media.momosSteamed
  if (category === 'Fried Momos') {
    return itemId.includes('kurkure')
      ? BUSINESS.media.momosLoaded2
      : BUSINESS.media.momosLoaded1
  }
  if (
    category === 'Cold Coffee' ||
    category === 'Milkshakes' ||
    category === 'Mojitos & Mocktails' ||
    category === 'Cold Drinks'
  ) {
    return '/media/hero-drinks.jpg'
  }
  return '/media/hero-fastfood.jpg'
}

export function FullMenuDrawer({ isOpen, onClose }) {
  const { menuItems } = useMenu()
  const { addItem } = useCart()
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  const filteredByCategory = useMemo(() => {
    const q = search.trim().toLowerCase()
    const matching = menuItems.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false
      if (!q) return true
      return (
        item.name?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
      )
    })

    const grouped = []
    for (const cat of MENU_CATEGORIES) {
      const catItems = matching.filter((it) => it.category === cat)
      if (catItems.length > 0) grouped.push({ category: cat, items: catItems })
    }
    return grouped
  }, [menuItems, search, activeCategory])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Full Menu"
      onClick={onClose}
    >
      <div
        className="mj-scroll flex h-full w-full max-w-[600px] flex-col border-l border-[rgba(239,227,207,0.2)] bg-[#100e0d] text-[#efe3cf]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[rgba(239,227,207,0.2)] px-6 py-5">
          <div>
            <p className="font-[family-name:var(--caps)] text-[10px] tracking-[0.22em] text-[#b9803a] uppercase">
              100% Pure Vegetarian
            </p>
            <h2 className="mt-1 font-[family-name:var(--serif)] text-2xl font-medium">
              Full Menu
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close full menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-[rgba(239,227,207,0.28)] bg-transparent text-[#efe3cf] transition hover:border-[#b9803a]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search + Category Chips */}
        <div className="space-y-3 border-b border-[rgba(239,227,207,0.14)] px-6 py-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#958a80]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search momos, pizza, shakes..."
              className="w-full rounded-sm border border-[rgba(239,227,207,0.28)] bg-[#171413] py-2.5 pr-4 pl-10 text-sm text-[#efe3cf] placeholder-[#958a80] focus:border-[#b9803a] focus:outline-none"
            />
          </div>

          <div className="mj-scroll flex gap-2 overflow-x-auto pb-1">
            {['All', ...MENU_CATEGORIES].map((cat) => {
              const selected = activeCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 cursor-pointer rounded-sm border px-3 py-1.5 text-[11px] tracking-[0.06em] transition ${
                    selected
                      ? 'border-[#8a6a3c] bg-[#8a6a3c] text-[#f6ecdc]'
                      : 'border-[rgba(239,227,207,0.24)] bg-transparent text-[#efe3cf]/85 hover:border-[#b9803a]'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>

        {/* Items list + Inside The Junction strip */}
        <div className="mj-scroll flex-1 overflow-y-auto px-6 py-5">
          {/* Compact vibe gallery strip */}
          {!search.trim() && activeCategory === 'All' && (
            <div className="mb-7">
              <p className="mb-2.5 font-[family-name:var(--caps)] text-[10px] tracking-[0.2em] text-[#b9803a] uppercase">
                Inside The Junction · Our Vibe
              </p>
              <div className="mj-scroll flex gap-2.5 overflow-x-auto pb-1">
                {VIBE_GALLERY.map((tile) => (
                  <div key={tile.src} className="w-[140px] shrink-0">
                    <MediaSlot
                      src={tile.src}
                      alt={tile.alt}
                      label={tile.label}
                      className="aspect-[4/3] w-full border border-[#b9803a]/35 bg-[#151210]"
                    />
                    <p className="mt-1 truncate text-[10px] text-[#958a80]">
                      {tile.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredByCategory.length === 0 ? (
            <p className="py-16 text-center text-sm text-[#958a80]">
              No dishes match your search.
            </p>
          ) : (
            <div className="space-y-8">
              {filteredByCategory.map(({ category, items }) => (
                <section key={category}>
                  <h3 className="mb-3 border-b border-[rgba(239,227,207,0.16)] pb-2 font-[family-name:var(--caps)] text-[11px] font-medium tracking-[0.2em] text-[#b9803a] uppercase">
                    {category}
                  </h3>
                  <div className="divide-y divide-[rgba(239,227,207,0.08)]">
                    {items.map((item) => {
                      const inStock = item.inStock !== false
                      const thumbSrc =
                        item.imageUrl || getFallbackThumb(item.category, item.id)
                      return (
                        <div
                          key={item.id}
                          className="flex items-start gap-3.5 py-3.5"
                        >
                          <MediaSlot
                            src={thumbSrc}
                            alt={item.name}
                            compact
                            className={`h-14 w-14 shrink-0 border border-[#b9803a]/30 bg-[#151210] ${
                              inStock ? '' : 'opacity-45 grayscale'
                            }`}
                          />

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <VegBadge size="sm" />
                              <span
                                className={`font-[family-name:var(--serif)] text-[16px] font-medium ${
                                  inStock ? 'text-[#efe3cf]' : 'text-[#958a80] line-through'
                                }`}
                              >
                                {item.name}
                              </span>
                              <span
                                className={`rounded-sm px-1.5 py-0.5 text-[10px] font-medium tracking-[0.06em] uppercase ${
                                  inStock
                                    ? 'bg-[#38a169]/15 text-[#68d391]'
                                    : 'bg-red-500/15 text-red-300'
                                }`}
                              >
                                {inStock ? 'In Stock' : 'Sold Out'}
                              </span>
                            </div>
                            {item.description && (
                              <p className="mt-1 text-xs leading-relaxed text-[#958a80]">
                                {item.description}
                              </p>
                            )}
                            <p className="mt-1.5 font-[family-name:var(--serif)] text-[15px] text-[#efe3cf]">
                              ₹{item.price}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={!inStock}
                            onClick={() =>
                              addItem(
                                {
                                  id: item.id,
                                  name: item.name,
                                  category: item.category,
                                  variant: '',
                                  price: Number(item.price),
                                },
                                1,
                              )
                            }
                            className={`inline-flex shrink-0 items-center gap-1 rounded-sm border px-3 py-1.5 font-[family-name:var(--serif)] text-xs font-medium transition ${
                              inStock
                                ? 'cursor-pointer border-[#efe3cf] bg-[#efe3cf] text-[#16120f] hover:opacity-90'
                                : 'cursor-not-allowed border-[rgba(239,227,207,0.16)] bg-transparent text-[#958a80]'
                            }`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>{inStock ? 'Add' : 'Sold Out'}</span>
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        {/* Footer metadata */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(239,227,207,0.16)] bg-[#0c0b0b] px-6 py-3 text-[10.5px] text-[#958a80]">
          <span>{BUSINESS.tagline}</span>
          <a
            href={BUSINESS.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#efe3cf]/85 transition hover:text-[#b9803a]"
          >
            <InstagramIcon className="h-3 w-3 text-[#b9803a]" />
            <span>{BUSINESS.instagramHandle}</span>
          </a>
        </footer>
      </div>
    </div>
  )
}
