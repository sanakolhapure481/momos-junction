import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { BUSINESS } from '../config/business'
import { useCart } from '../context/CartContext'
import { VegBadge } from './VegBadge'

export function HeroSection({ section, isActive, onOpenFullMenu }) {
  const { addItem } = useCart()
  const [selectedVariantId, setSelectedVariantId] = useState(section.variants[0].id)
  const [qty, setQty] = useState(1)
  const [videoFailed, setVideoFailed] = useState(false)

  const selectedVariant =
    section.variants.find((v) => v.id === selectedVariantId) || section.variants[0]

  const useVideo = BUSINESS.useHeroVideos && Boolean(section.video) && !videoFailed

  const handleAdd = () => {
    addItem(
      {
        id: `${section.id}-${selectedVariant.id}`,
        name: selectedVariant.name,
        category: selectedVariant.category,
        variant: selectedVariant.label,
        price: selectedVariant.price,
      },
      section.showStepper ? qty : 1,
    )
  }

  return (
    <section
      id={`section-${section.id}`}
      className={`mj-section ${isActive ? 'is-active' : ''}`}
      aria-label={section.tabLabel}
    >
      {/* Right-aligned dark-staged visual layer (img default; .mp4 via BUSINESS.useHeroVideos) */}
      <div className="mj-visual">
        {useVideo ? (
          <video
            src={section.video}
            poster={section.image}
            autoPlay
            muted
            loop
            playsInline
            onError={() => setVideoFailed(true)}
            aria-label={section.imageAlt}
          />
        ) : (
          <img src={section.image} alt={section.imageAlt} loading="eager" />
        )}
      </div>

      {/* Left/top scrim on desktop; vertical melt-fade gradient on mobile */}
      <div className="mj-scrim" aria-hidden="true" />

      {/* Copy & one-click controls */}
      <div className="mj-copy">
        <div className="mj-fade-1 flex items-start gap-3">
          <h1 className="mj-title">
            {section.titleLines[0]}
            <br />
            {section.titleLines[1]}
          </h1>
          <span className="mt-2 md:mt-3">
            <VegBadge size="md" />
          </span>
        </div>

        <p className="mj-desc mj-fade-2">{section.description}</p>

        <div className="mj-price mj-fade-2">₹{selectedVariant.price}</div>

        <div className="mj-fade-3">
          <div className="mj-seg-group" role="group" aria-label={`${section.tabLabel} options`}>
            {section.variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                aria-pressed={variant.id === selectedVariant.id}
                onClick={() => setSelectedVariantId(variant.id)}
                className={`mj-seg-btn ${variant.id === selectedVariant.id ? 'is-selected' : ''}`}
              >
                {variant.label}
              </button>
            ))}
          </div>

          <div className="mj-actions">
            {section.showStepper && (
              <div className="mj-stepper" aria-label="Quantity">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span aria-live="polite">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(9, q + 1))}
                  disabled={qty >= 9}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            )}

            <button type="button" onClick={handleAdd} className="mj-cta">
              Add to order
            </button>
          </div>

          {section.showBrowseLink && (
            <button type="button" onClick={onOpenFullMenu} className="mj-browse-link">
              <span>Browse all items</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
