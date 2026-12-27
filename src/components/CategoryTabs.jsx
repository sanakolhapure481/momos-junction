import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export function CategoryTabs({ sections, activeIndex, onSelect }) {
  const containerRef = useRef(null)
  const tabRefs = useRef([])
  const [lineStyle, setLineStyle] = useState({ x: 0, width: 0, ready: false })

  const measure = useCallback(() => {
    const container = containerRef.current
    const activeEl = tabRefs.current[activeIndex]
    if (!container || !activeEl) return
    const cRect = container.getBoundingClientRect()
    const aRect = activeEl.getBoundingClientRect()
    setLineStyle({
      x: aRect.left - cRect.left,
      width: aRect.width,
      ready: true,
    })
  }, [activeIndex])

  useLayoutEffect(() => {
    measure()
  }, [measure])

  useEffect(() => {
    window.addEventListener('resize', measure)
    const ro =
      typeof ResizeObserver !== 'undefined' && containerRef.current
        ? new ResizeObserver(measure)
        : null
    if (ro && containerRef.current) ro.observe(containerRef.current)

    let active = true
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) measure()
      })
    }

    return () => {
      active = false
      window.removeEventListener('resize', measure)
      if (ro) ro.disconnect()
    }
  }, [measure])

  return (
    <div
      ref={containerRef}
      className="mj-subtabs"
      role="tablist"
      aria-label="Signature menu categories"
    >
      {sections.map((section, idx) => (
        <Fragment key={section.id}>
          {idx > 0 && <span className="mj-tab-sep" aria-hidden="true" />}
          <button
            ref={(el) => {
              tabRefs.current[idx] = el
            }}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            onClick={() => onSelect(idx)}
            className={`mj-subtab ${idx === activeIndex ? 'is-active' : ''}`}
          >
            {section.tabLabel}
          </button>
        </Fragment>
      ))}
      <span
        className="mj-tab-line"
        aria-hidden="true"
        style={{
          width: `${lineStyle.width}px`,
          transform: `translateX(${lineStyle.x}px)`,
          opacity: lineStyle.ready ? 1 : 0,
        }}
      />
    </div>
  )
}
