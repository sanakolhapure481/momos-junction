import { ChevronDown, ChevronUp } from 'lucide-react'

export function StepChevron({ isLast, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mj-chevron-btn"
      aria-label={isLast ? 'Back to top' : 'Next dish'}
    >
      <span>{isLast ? 'Back to top' : 'Next dish'}</span>
      {isLast ? (
        <ChevronUp className="h-4 w-4" strokeWidth={1.6} />
      ) : (
        <ChevronDown className="h-4 w-4" strokeWidth={1.6} />
      )}
    </button>
  )
}
