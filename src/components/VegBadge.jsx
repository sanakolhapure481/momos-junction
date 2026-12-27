export function VegBadge({ size = 'md' }) {
  const outer = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'
  const dot = size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2'
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[2px] border border-[#38a169]/80 bg-[#0c0b0b]/60 ${outer}`}
      title="100% Pure Vegetarian"
      aria-label="100% Pure Vegetarian"
    >
      <span className={`rounded-full bg-[#38a169] ${dot}`} />
    </span>
  )
}
