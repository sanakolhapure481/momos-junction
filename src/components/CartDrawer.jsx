import { useState } from 'react'
import {
  X,
  Trash2,
  MessageCircle,
  LogOut,
  CheckCircle2,
  Loader2,
  Banknote,
  Smartphone,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../config/firebase'
import { BUSINESS } from '../config/business'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import {
  buildWhatsAppUrl,
  buildUpiDeepLink,
  formatOrderWhatsAppMessage,
} from '../lib/whatsapp'
import { MediaSlot } from './MediaSlot'

const GOLD_PRIMARY_BTN =
  'flex w-full min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#d4a056] via-[#e2b66d] to-[#b9803a] px-4 py-3 font-[family-name:var(--serif)] text-sm font-semibold text-[#14100d] shadow-lg shadow-[#b9803a]/25 transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#e8c384] disabled:opacity-60'

const GOLD_SECONDARY_BTN =
  'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#d4a056]/45 bg-[#1b1613] px-3 py-1.5 text-xs font-medium text-[#f2e2c4] transition hover:-translate-y-0.5 hover:border-[#e2b66d] hover:bg-[#261f1a] active:translate-y-0 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#e8c384]/60'

export function CartDrawer({ isOpen, onClose }) {
  const { user, signInGoogle, signInEmail, signUpEmail, signOut, isFirebaseConfigured } = useAuth()
  const { items, note, setNote, total, updateQty, removeItem, clearCart } = useCart()

  const [customerName, setCustomerName] = useState(null)
  const [tableOrPickup, setTableOrPickup] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [upiRef, setUpiRef] = useState('')
  const [copiedUpi, setCopiedUpi] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState(null)

  // Inline guest auth state
  const [authMode, setAuthMode] = useState('signin')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authErr, setAuthErr] = useState('')

  const effectiveName = customerName ?? user?.displayName ?? ''

  if (!isOpen) return null

  const hasConfiguredUpi =
    Boolean(BUSINESS.upiId) && !String(BUSINESS.upiId).includes('REPLACE_WITH_')

  const cleanWaUrl = () => {
    const msg = formatOrderWhatsAppMessage({
      customerName: effectiveName.trim() || 'Guest',
      tableOrPickup: tableOrPickup.trim() || 'Pickup',
      note: note.trim(),
      items,
      total,
      paymentMethod,
      upiRef: paymentMethod === 'upi' ? upiRef.trim() : '',
    })
    return buildWhatsAppUrl(msg)
  }

  const upiLink = hasConfiguredUpi
    ? buildUpiDeepLink({
        total,
        note: `Order - ${effectiveName.trim() || 'Guest'}`,
      })
    : ''

  const handleCopyUpi = async () => {
    if (!hasConfiguredUpi) return
    try {
      await navigator.clipboard.writeText(BUSINESS.upiId)
    } catch {
      const el = document.createElement('textarea')
      el.value = BUSINESS.upiId
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopiedUpi(true)
    window.setTimeout(() => setCopiedUpi(false), 1800)
  }

  const handleInlineGoogle = async () => {
    setAuthErr('')
    setAuthBusy(true)
    try {
      await signInGoogle()
    } catch (err) {
      setAuthErr(err?.message || 'Google sign-in failed.')
    } finally {
      setAuthBusy(false)
    }
  }

  const handleInlineEmail = async (e) => {
    e.preventDefault()
    setAuthErr('')
    if (!authEmail.trim() || authPassword.length < 6) {
      setAuthErr('Enter a valid email and 6+ character password.')
      return
    }
    setAuthBusy(true)
    try {
      if (authMode === 'signup') {
        if (!authName.trim()) {
          setAuthErr('Please enter your name.')
          setAuthBusy(false)
          return
        }
        await signUpEmail(authName, authEmail, authPassword)
      } else {
        await signInEmail(authEmail, authPassword)
      }
      setAuthPassword('')
    } catch (err) {
      setAuthErr(err?.message || 'Authentication failed.')
    } finally {
      setAuthBusy(false)
    }
  }

  const handleCheckout = async (e) => {
    e.preventDefault()
    setError('')

    if (items.length === 0 || items.length > 50 || total <= 0) {
      setError('Add at least one valid item to your order.')
      return
    }
    const cleanName = effectiveName.trim()
    const cleanTable = tableOrPickup.trim()
    const cleanUpiRef = paymentMethod === 'upi' ? upiRef.trim() : ''

    if (!cleanName) {
      setError('Please enter your name.')
      return
    }
    if (!cleanTable) {
      setError('Enter Pickup or Table number at Kurbetti Food Court.')
      return
    }
    if (cleanUpiRef && !/^[A-Za-z0-9\-_/ ]{1,64}$/.test(cleanUpiRef)) {
      setError('UTR / Reference can only contain letters, numbers, spaces, -, _, or /.')
      return
    }
    if (!user || !db) {
      setError('Please sign in first to save your order, or tap WhatsApp order below.')
      return
    }

    setSubmitting(true)
    try {
      const cleanItems = items.map((it) => ({
        id: String(it.id),
        name: String(it.name),
        variant: String(it.variant || ''),
        category: String(it.category || ''),
        price: Number(it.price),
        qty: Number(it.qty),
      }))
      const computedTotal = cleanItems.reduce((sum, it) => sum + it.price * it.qty, 0)
      if (computedTotal <= 0) {
        throw new Error('Order total must be greater than ₹0.')
      }

      const orderDoc = {
        userId: user.uid,
        customerName: cleanName.slice(0, 80),
        tableOrPickup: cleanTable.slice(0, 60),
        note: note.trim().slice(0, 300),
        items: cleanItems,
        total: computedTotal,
        paymentMethod,
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
      if (cleanUpiRef) {
        orderDoc.upiRef = cleanUpiRef.slice(0, 64)
      }

      const docRef = await addDoc(collection(db, 'orders'), orderDoc)

      const waMsg = formatOrderWhatsAppMessage({
        orderId: docRef.id,
        customerName: cleanName,
        tableOrPickup: cleanTable,
        note: note.trim(),
        items: cleanItems,
        total: computedTotal,
        paymentMethod,
        upiRef: cleanUpiRef,
      })
      const waUrl = buildWhatsAppUrl(waMsg)

      setConfirmation({
        orderId: docRef.id,
        waUrl,
        total: computedTotal,
        paymentMethod,
      })
      setUpiRef('')
      clearCart()
      window.open(waUrl, '_blank', 'noopener,noreferrer')
    } catch (err) {
      setError(err?.message || 'Could not save order. You can still send via WhatsApp below.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Order Cart"
      onClick={onClose}
    >
      <div
        className="mj-scroll flex h-full w-full max-w-[460px] flex-col border-l border-[#d4a056]/25 bg-[#100e0d] text-[#efe3cf]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[rgba(239,227,207,0.18)] px-6 py-5">
          <div>
            <p className="font-[family-name:var(--caps)] text-[10px] tracking-[0.22em] text-[#d4a056] uppercase">
              WhatsApp Checkout
            </p>
            <h2 className="mt-1 font-[family-name:var(--serif)] text-2xl font-medium">
              Your Order
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order cart"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#d4a056]/35 bg-[#1a1512] text-[#efe3cf] transition hover:border-[#e2b66d] hover:text-[#f2d08a] focus:outline-none focus:ring-2 focus:ring-[#e8c384]/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mj-scroll flex-1 overflow-y-auto px-6 py-5">
          {confirmation ? (
            <div className="rounded-lg border border-[#38a169]/40 bg-[#38a169]/10 p-5 text-center">
              <CheckCircle2 className="mx-auto h-9 w-9 text-[#68d391]" />
              <h3 className="mt-3 font-[family-name:var(--serif)] text-xl font-medium">
                Order Saved!
              </h3>
              <p className="mt-1 text-xs text-[#958a80]">
                Ref #{confirmation.orderId.slice(-6).toUpperCase()} • Total ₹{confirmation.total} •{' '}
                {confirmation.paymentMethod === 'upi' ? 'UPI' : 'Cash at Stall'}
              </p>
              <a
                href={confirmation.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${GOLD_PRIMARY_BTN} mt-4`}
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send Order on WhatsApp ({BUSINESS.phoneDisplay})</span>
              </a>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="mt-3 cursor-pointer border-0 bg-transparent text-xs text-[#958a80] underline hover:text-[#efe3cf]"
              >
                Start another order
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-[family-name:var(--serif)] text-lg text-[#efe3cf]">
                Your bag is empty
              </p>
              <p className="mt-2 text-xs text-[#958a80]">
                Add hand-pleated momos, fast food, or chilled drinks to begin.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Items */}
              <div className="divide-y divide-[rgba(239,227,207,0.1)]">
                {items.map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-[family-name:var(--serif)] text-[15px] font-medium text-[#efe3cf]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#958a80]">
                        {item.variant ? `${item.variant} · ` : ''}₹{item.price} each
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex h-9 items-center overflow-hidden rounded-lg border border-[#d4a056]/35 bg-[#171310]">
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, -1)}
                          aria-label={`Decrease ${item.name}`}
                          className="h-full w-8 cursor-pointer border-0 bg-transparent text-sm text-[#efe3cf] transition hover:bg-[#d4a056]/20"
                        >
                          −
                        </button>
                        <span className="min-w-[22px] text-center font-[family-name:var(--serif)] text-xs">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, 1)}
                          aria-label={`Increase ${item.name}`}
                          className="h-full w-8 cursor-pointer border-0 bg-transparent text-sm text-[#efe3cf] transition hover:bg-[#d4a056]/20"
                        >
                          +
                        </button>
                      </div>
                      <span className="w-12 text-right font-[family-name:var(--serif)] text-sm">
                        ₹{item.price * item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-[#958a80] transition hover:bg-red-500/10 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Payment method selector (zero-fee Indian flow) */}
              <div className="space-y-3 rounded-lg border border-[#d4a056]/25 bg-[#141211] p-4">
                <p className="font-[family-name:var(--caps)] text-[10px] tracking-[0.2em] text-[#d4a056] uppercase">
                  Payment Method
                </p>
                <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Payment method">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentMethod === 'cod'}
                    onClick={() => setPaymentMethod('cod')}
                    className={`flex min-h-[56px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2.5 text-center text-[11px] font-semibold transition active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#e8c384]/60 ${
                      paymentMethod === 'cod'
                        ? 'border-[#e2b66d] bg-gradient-to-b from-[#9c763e] to-[#6d5027] text-[#fff6e5] shadow-md shadow-[#b9803a]/20'
                        : 'border-[rgba(239,227,207,0.2)] bg-[#0c0b0b] text-[#efe3cf]/85 hover:border-[#d4a056]/60'
                    }`}
                  >
                    <Banknote className="h-4 w-4" strokeWidth={1.7} />
                    <span>Pay at Stall / Cash</span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentMethod === 'upi'}
                    onClick={() => setPaymentMethod('upi')}
                    className={`flex min-h-[56px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2.5 text-center text-[11px] font-semibold transition active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#e8c384]/60 ${
                      paymentMethod === 'upi'
                        ? 'border-[#e2b66d] bg-gradient-to-b from-[#9c763e] to-[#6d5027] text-[#fff6e5] shadow-md shadow-[#b9803a]/20'
                        : 'border-[rgba(239,227,207,0.2)] bg-[#0c0b0b] text-[#efe3cf]/85 hover:border-[#d4a056]/60'
                    }`}
                  >
                    <Smartphone className="h-4 w-4" strokeWidth={1.7} />
                    <span>UPI (GPay / PhonePe)</span>
                  </button>
                </div>

                {paymentMethod === 'upi' && (
                  <div className="space-y-3 border-t border-[rgba(239,227,207,0.12)] pt-3">
                    {!hasConfiguredUpi && (
                      <p className="rounded-md border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                        Update <code className="font-mono">BUSINESS.upiId</code> in{' '}
                        <code className="font-mono">src/config/business.js</code> before collecting live
                        UPI payments.
                      </p>
                    )}

                    <div className="flex items-start gap-3">
                      <MediaSlot
                        src={BUSINESS.media.upiQr}
                        alt="UPI payment QR code for THE MOMOS JUNCTION"
                        label="UPI QR"
                        className="h-28 w-28 shrink-0 rounded-lg border border-[#d4a056]/45 bg-[#050505]"
                        imgClassName="h-full w-full object-contain"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div>
                          <p className="text-[10px] tracking-[0.14em] text-[#958a80] uppercase">
                            UPI ID
                          </p>
                          <p className="mt-0.5 truncate font-mono text-xs text-[#efe3cf]">
                            {BUSINESS.upiId}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={handleCopyUpi}
                            disabled={!hasConfiguredUpi}
                            className={`${GOLD_SECONDARY_BTN} disabled:cursor-not-allowed disabled:opacity-50`}
                          >
                            {copiedUpi ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#68d391]" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5 text-[#e2b66d]" />
                                <span>Copy UPI ID</span>
                              </>
                            )}
                          </button>

                          {hasConfiguredUpi && (
                            <a
                              href={upiLink}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#e2b66d] px-3 py-1.5 text-xs font-semibold text-[#14100d] transition hover:-translate-y-0.5 hover:bg-[#ebd09c]"
                            >
                              <span>Pay ₹{total}</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                        <p className="text-[10px] text-[#958a80]">
                          UPI app launch works on mobile phones; scan the QR on desktop.
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[10px] tracking-[0.14em] text-[#958a80] uppercase">
                        UTR / Transaction Reference (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={64}
                        value={upiRef}
                        onChange={(e) => setUpiRef(e.target.value)}
                        placeholder="e.g. 432198765432"
                        className="w-full rounded-lg border border-[rgba(239,227,207,0.22)] bg-[#0c0b0b] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80] focus:border-[#d4a056] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Note */}
              <div>
                <label className="mb-1.5 block text-[11px] tracking-[0.14em] text-[#958a80] uppercase">
                  Customization Note
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Extra spicy chutney, no onion..."
                  className="w-full resize-none rounded-lg border border-[rgba(239,227,207,0.24)] bg-[#171413] px-3 py-2 text-sm text-[#efe3cf] placeholder-[#958a80] focus:border-[#d4a056] focus:outline-none"
                />
              </div>

              {/* Guest inline sign-in */}
              {!user ? (
                <div className="space-y-3 rounded-lg border border-[#d4a056]/40 bg-[#171413] p-4">
                  <p className="font-[family-name:var(--caps)] text-[10px] tracking-[0.18em] text-[#d4a056] uppercase">
                    Sign in to save your order
                  </p>
                  <p className="text-xs text-[#958a80]">
                    Your cart stays safe while you sign in. Or order straight on WhatsApp below.
                  </p>

                  {isFirebaseConfigured ? (
                    <>
                      <button
                        type="button"
                        onClick={handleInlineGoogle}
                        disabled={authBusy}
                        className={GOLD_SECONDARY_BTN + ' w-full'}
                      >
                        {authBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                        <span>Continue with Google</span>
                      </button>

                      <div className="flex items-center gap-2 text-[10px] tracking-[0.16em] text-[#958a80] uppercase">
                        <span className="h-px flex-1 bg-[rgba(239,227,207,0.14)]" />
                        <span>or email</span>
                        <span className="h-px flex-1 bg-[rgba(239,227,207,0.14)]" />
                      </div>

                      <form onSubmit={handleInlineEmail} className="space-y-2">
                        {authMode === 'signup' && (
                          <input
                            type="text"
                            placeholder="Your name"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            className="w-full rounded-lg border border-[rgba(239,227,207,0.22)] bg-[#0c0b0b] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80] focus:border-[#d4a056] focus:outline-none"
                          />
                        )}
                        <input
                          type="email"
                          placeholder="Email address"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          className="w-full rounded-lg border border-[rgba(239,227,207,0.22)] bg-[#0c0b0b] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80] focus:border-[#d4a056] focus:outline-none"
                        />
                        <input
                          type="password"
                          placeholder="Password (6+ chars)"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          className="w-full rounded-lg border border-[rgba(239,227,207,0.22)] bg-[#0c0b0b] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80] focus:border-[#d4a056] focus:outline-none"
                        />
                        {authErr && <p className="text-[11px] text-red-300">{authErr}</p>}
                        <div className="flex items-center justify-between pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setAuthMode(authMode === 'signin' ? 'signup' : 'signin')
                              setAuthErr('')
                            }}
                            className="cursor-pointer border-0 bg-transparent text-[11px] text-[#e2b66d] underline"
                          >
                            {authMode === 'signin' ? 'Create account' : 'Already have an account?'}
                          </button>
                          <button
                            type="submit"
                            disabled={authBusy}
                            className="min-h-[38px] cursor-pointer rounded-lg bg-[#d4a056] px-4 py-1.5 text-xs font-semibold text-[#14100d] transition hover:bg-[#e2b66d]"
                          >
                            {authMode === 'signin' ? 'Sign In' : 'Sign Up'}
                          </button>
                        </div>
                      </form>
                    </>
                  ) : (
                    <p className="text-[11px] text-amber-300">
                      Firebase config missing. Use direct WhatsApp order below.
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-lg border border-[rgba(239,227,207,0.16)] bg-[#171413] px-3 py-2 text-xs">
                  <span className="truncate text-[#efe3cf]">
                    Signed in as {user.displayName || user.email}
                  </span>
                  <button
                    type="button"
                    onClick={signOut}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-2 py-1 text-[#958a80] transition hover:bg-white/5 hover:text-[#efe3cf]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}

              {/* Customer Details Form */}
              <form id="mj-checkout-form" onSubmit={handleCheckout} className="space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] tracking-[0.14em] text-[#958a80] uppercase">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={effectiveName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rohan Patil"
                    className="w-full rounded-lg border border-[rgba(239,227,207,0.24)] bg-[#171413] px-3 py-2 text-sm text-[#efe3cf] placeholder-[#958a80] focus:border-[#d4a056] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] tracking-[0.14em] text-[#958a80] uppercase">
                    Pickup / Table No. (Kurbetti Food Court) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={tableOrPickup}
                    onChange={(e) => setTableOrPickup(e.target.value)}
                    placeholder="e.g. Pickup or Table 4"
                    className="w-full rounded-lg border border-[rgba(239,227,207,0.24)] bg-[#171413] px-3 py-2 text-sm text-[#efe3cf] placeholder-[#958a80] focus:border-[#d4a056] focus:outline-none"
                  />
                </div>
                {error && <p className="text-xs text-red-300">{error}</p>}
              </form>
            </div>
          )}
        </div>

        {/* Footer totals & CTAs */}
        {!confirmation && items.length > 0 && (
          <div className="space-y-2.5 border-t border-[#d4a056]/25 bg-[#0c0b0b] px-6 py-4">
            <div className="flex items-baseline justify-between">
              <span className="font-[family-name:var(--caps)] text-[11px] tracking-[0.2em] text-[#958a80] uppercase">
                Total ({paymentMethod === 'upi' ? 'UPI' : 'Cash'})
              </span>
              <span className="font-[family-name:var(--serif)] text-2xl font-medium text-[#efe3cf]">
                ₹{total}
              </span>
            </div>

            {user ? (
              <button type="submit" form="mj-checkout-form" disabled={submitting} className={GOLD_PRIMARY_BTN}>
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MessageCircle className="h-4 w-4" />
                )}
                <span>Save Order & Send on WhatsApp</span>
              </button>
            ) : null}

            <a
              href={cleanWaUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={GOLD_SECONDARY_BTN + ' w-full py-2.5'}
            >
              <MessageCircle className="h-4 w-4 text-[#e2b66d]" />
              <span>
                {user
                  ? `Open WhatsApp Directly (${BUSINESS.phoneDisplay})`
                  : `Order via WhatsApp Without Sign-In (${BUSINESS.phoneDisplay})`}
              </span>
            </a>
          </div>
        )}
      </div>
    </div>
  )
}