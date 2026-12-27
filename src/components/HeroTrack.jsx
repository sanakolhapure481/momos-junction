import { useEffect, useRef } from 'react'
import { HeroSection } from './HeroSection'

const WHEEL_COOLDOWN_MS = 1100
const WHEEL_THRESHOLD = 28
const TOUCH_THRESHOLD = 40

function isEditableTarget(target) {
  if (!(target instanceof Element)) return false
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'))
}

export function HeroTrack({ sections, activeIndex, onStep, locked, onOpenFullMenu }) {
  const lastStepRef = useRef(0)
  const wheelAccRef = useRef(0)
  const wheelResetRef = useRef(null)
  const touchStartYRef = useRef(null)
  const activeRef = useRef(activeIndex)

  useEffect(() => {
    activeRef.current = activeIndex
  }, [activeIndex])

  useEffect(() => {
    const stepBy = (dir) => {
      const now = Date.now()
      if (now - lastStepRef.current < WHEEL_COOLDOWN_MS) return
      const next = Math.max(0, Math.min(sections.length - 1, activeRef.current + dir))
      if (next === activeRef.current) return
      lastStepRef.current = now
      onStep(next)
    }

    const handleWheel = (e) => {
      if (locked) return
      // Normalize wheel delta across line/page/pixel modes
      let delta = e.deltaY
      if (e.deltaMode === 1) delta *= 32
      else if (e.deltaMode === 2) delta *= window.innerHeight
      if (Math.abs(delta) < 1) return

      e.preventDefault()

      const now = Date.now()
      if (now - lastStepRef.current < WHEEL_COOLDOWN_MS) {
        wheelAccRef.current = 0
        return
      }

      wheelAccRef.current += delta
      if (wheelResetRef.current) window.clearTimeout(wheelResetRef.current)
      wheelResetRef.current = window.setTimeout(() => {
        wheelAccRef.current = 0
      }, 140)

      if (Math.abs(wheelAccRef.current) >= WHEEL_THRESHOLD) {
        const dir = wheelAccRef.current > 0 ? 1 : -1
        wheelAccRef.current = 0
        stepBy(dir)
      }
    }

    const handleTouchStart = (e) => {
      if (locked || e.touches.length !== 1) return
      touchStartYRef.current = e.touches[0].clientY
    }

    const handleTouchEnd = (e) => {
      if (locked || touchStartYRef.current === null || e.changedTouches.length !== 1) return
      const diff = touchStartYRef.current - e.changedTouches[0].clientY
      touchStartYRef.current = null
      if (Math.abs(diff) > TOUCH_THRESHOLD) {
        stepBy(diff > 0 ? 1 : -1)
      }
    }

    const handleKeyDown = (e) => {
      if (locked || isEditableTarget(e.target)) return
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        if (e.key === ' ' && e.target instanceof Element && e.target.closest('button, a')) {
          return
        }
        e.preventDefault()
        stepBy(1)
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        stepBy(-1)
      }
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      if (wheelResetRef.current) window.clearTimeout(wheelResetRef.current)
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [locked, onStep, sections.length])

  return (
    <main
      className="mj-track"
      style={{ transform: `translateY(-${activeIndex * 100}vh)` }}
    >
      {sections.map((section, idx) => (
        <HeroSection
          key={section.id}
          section={section}
          isActive={idx === activeIndex}
          onOpenFullMenu={onOpenFullMenu}
        />
      ))}
    </main>
  )
}
