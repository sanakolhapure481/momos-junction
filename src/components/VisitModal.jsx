import { useEffect, useState } from 'react'
import { X, MapPin, Clock, MessageCircle, Star, ShieldCheck } from 'lucide-react'
import { collection, onSnapshot, addDoc, query, orderBy, limit, serverTimestamp } from 'firebase/firestore'
import { db } from '../config/firebase'
import { BUSINESS, VIBE_GALLERY } from '../config/business'
import { getISTHoursStatus } from '../lib/hours'
import { buildWhatsAppUrl } from '../lib/whatsapp'
import { navigate } from '../lib/router'
import { useAuth } from '../context/AuthContext'
import { MediaSlot } from './MediaSlot'
import { InstagramIcon } from './InstagramIcon'

export function VisitModal({ isOpen, onClose, onOpenAuth }) {
  const { user } = useAuth()
  const [reviews, setReviews] = useState([])
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [reviewMsg, setReviewMsg] = useState('')
  const [saving, setSaving] = useState(false)
  const hours = getISTHoursStatus()

  useEffect(() => {
    if (!isOpen || !db) return undefined
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(6))
    const unsub = onSnapshot(
      q,
      (snap) => {
        setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      },
      () => {},
    )
    return unsub
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    setReviewMsg('')
    if (!user) {
      onOpenAuth()
      return
    }
    const clean = comment.trim()
    if (!clean || !db) return
    setSaving(true)
    try {
      await addDoc(collection(db, 'reviews'), {
        userId: user.uid,
        authorName: (user.displayName || user.email?.split('@')[0] || 'Guest').slice(0, 60),
        rating: Number(rating),
        comment: clean.slice(0, 400),
        createdAt: serverTimestamp(),
      })
      setComment('')
      setRating(5)
      setReviewMsg('Thank you for reviewing THE MOMOS JUNCTION!')
    } catch {
      setReviewMsg('Could not submit review right now.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Visit THE MOMOS JUNCTION"
      onClick={onClose}
    >
      <div
        className="mj-scroll max-h-[88vh] w-full max-w-[580px] overflow-y-auto rounded-sm border border-[rgba(239,227,207,0.22)] bg-[#100e0d] p-6 text-[#efe3cf]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[rgba(239,227,207,0.16)] pb-4">
          <div className="flex items-center gap-3.5">
            <MediaSlot
              src={BUSINESS.media.logo}
              alt={`${BUSINESS.name} logo`}
              compact
              rounded="rounded-full"
              className="h-14 w-14 shrink-0 border border-[#b9803a]/65 bg-black"
              imgClassName="h-full w-full object-contain p-0.5"
            />
            <div>
              <p className="font-[family-name:var(--caps)] text-[10px] tracking-[0.22em] text-[#b9803a] uppercase">
                Visit Us · Nippani
              </p>
              <h2 className="mt-0.5 font-[family-name:var(--serif)] text-2xl font-medium">
                {BUSINESS.name}
              </h2>
              <p className="mt-0.5 text-[11px] text-[#efe3cf]/80">
                {BUSINESS.tagline}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close visit panel"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[rgba(239,227,207,0.28)] bg-transparent text-[#efe3cf] hover:border-[#b9803a]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#b9803a]" />
            <div>
              <p className="font-medium text-[#efe3cf]">{BUSINESS.address}</p>
              <p className="mt-0.5 text-xs text-[#958a80]">{BUSINESS.type}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock className="h-4 w-4 shrink-0 text-[#b9803a]" />
            <div className="flex flex-wrap items-center gap-2">
              <span>{BUSINESS.hoursLabel}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(239,227,207,0.24)] px-2.5 py-0.5 text-[11px]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hours.isOpen ? 'bg-[#38a169]' : 'bg-[#b9803a]'
                  }`}
                />
                {hours.label}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={buildWhatsAppUrl(`Hi ${BUSINESS.owner}! I have a question about THE MOMOS JUNCTION.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm bg-[#efe3cf] px-4 py-2.5 font-[family-name:var(--serif)] text-xs font-medium text-[#16120f] hover:opacity-90"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp {BUSINESS.phoneDisplay}</span>
            </a>
            <a
              href={BUSINESS.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm border border-[rgba(239,227,207,0.3)] px-4 py-2.5 text-xs text-[#efe3cf] hover:border-[#b9803a]"
            >
              <InstagramIcon className="h-3.5 w-3.5 text-[#b9803a]" />
              <span>{BUSINESS.instagramHandle}</span>
            </a>
          </div>
        </div>

        {/* Inside The Junction / Our Vibe gallery */}
        <div className="mt-7 border-t border-[rgba(239,227,207,0.16)] pt-5">
          <p className="font-[family-name:var(--caps)] text-[11px] tracking-[0.2em] text-[#b9803a] uppercase">
            Inside The Junction / Our Vibe
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {VIBE_GALLERY.map((tile) => (
              <figure key={tile.src} className="m-0">
                <MediaSlot
                  src={tile.src}
                  alt={tile.alt}
                  label={tile.label}
                  className="aspect-[4/3] w-full border border-[#b9803a]/40 bg-[#151210]"
                />
                <figcaption className="mt-1.5 text-[11px] text-[#958a80]">
                  {tile.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Guest Reviews */}
        <div className="mt-7 border-t border-[rgba(239,227,207,0.16)] pt-5">
          <h3 className="font-[family-name:var(--caps)] text-[11px] tracking-[0.2em] text-[#b9803a] uppercase">
            Guest Reviews
          </h3>

          <form onSubmit={handleSubmitReview} className="mt-3 space-y-2.5">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`Rate ${n} stars`}
                  className="cursor-pointer border-0 bg-transparent p-0.5"
                >
                  <Star
                    className={`h-4 w-4 ${
                      n <= rating ? 'fill-[#b9803a] text-[#b9803a]' : 'text-[#958a80]'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs text-[#958a80]">{rating}/5</span>
            </div>
            <textarea
              rows={2}
              maxLength={400}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={user ? 'Share your favorite dish...' : 'Sign in to leave a review'}
              className="w-full resize-none rounded-sm border border-[rgba(239,227,207,0.22)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80] focus:border-[#b9803a] focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2">
              {reviewMsg ? (
                <span className="text-[11px] text-[#68d391]">{reviewMsg}</span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-sm border border-[rgba(239,227,207,0.34)] bg-transparent px-3.5 py-1.5 text-xs text-[#efe3cf] hover:border-[#b9803a]"
              >
                {user ? (saving ? 'Posting...' : 'Post Review') : 'Sign in to Review'}
              </button>
            </div>
          </form>

          {reviews.length > 0 && (
            <div className="mt-4 space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-sm border border-[rgba(239,227,207,0.12)] bg-[#171413] p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#efe3cf]">{r.authorName}</span>
                    <span className="text-[11px] text-[#b9803a]">{'★'.repeat(r.rating || 5)}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#958a80]">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer metadata */}
        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(239,227,207,0.12)] pt-4 text-[11px] text-[#958a80]">
          <span>
            Hosted by {BUSINESS.owner} · {BUSINESS.instagramHandle}
          </span>
          <button
            type="button"
            onClick={() => {
              onClose()
              navigate('/admin')
            }}
            className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent text-[#958a80] hover:text-[#b9803a]"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin Portal</span>
          </button>
        </footer>
      </div>
    </div>
  )
}
