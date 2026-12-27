import { useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'

/**
 * Renders a public/media asset and gracefully falls back to a styled
 * dark-and-gold drop-in placeholder if the file hasn't been added yet.
 */
export function MediaSlot({
  src,
  alt,
  label,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  fallbackClassName = '',
  compact = false,
  rounded = 'rounded-sm',
}) {
  const [failedSrc, setFailedSrc] = useState(null)
  const failed = !src || failedSrc === src
  const fileHint = src ? src.split('/').pop() : ''

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt || label || 'Image slot'}
        className={`flex flex-col items-center justify-center border border-[#b9803a]/35 bg-[#151210] text-center text-[#958a80] ${rounded} ${className} ${fallbackClassName}`}
      >
        <ImageIcon
          className={compact ? 'h-3.5 w-3.5 text-[#b9803a]/70' : 'h-5 w-5 text-[#b9803a]/75'}
          strokeWidth={1.4}
        />
        {!compact && (
          <>
            {label && (
              <span className="mt-1.5 px-2 text-[10px] font-medium tracking-[0.12em] text-[#efe3cf]/80 uppercase">
                {label}
              </span>
            )}
            {fileHint && (
              <span className="mt-0.5 px-2 text-[9px] text-[#958a80]/80">
                {fileHint}
              </span>
            )}
          </>
        )}
      </div>
    )
  }

  return (
    <div className={`overflow-hidden ${rounded} ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailedSrc(src)}
        className={imgClassName}
      />
    </div>
  )
}
