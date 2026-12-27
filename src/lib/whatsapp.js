import { BUSINESS } from '../config/business'

export function buildWhatsAppUrl(message = '') {
  const base = BUSINESS.whatsappUrl
  const trimmed = String(message).trim()
  if (!trimmed) return base
  return `${base}?text=${encodeURIComponent(trimmed)}`
}

export function buildUpiDeepLink({ total, note }) {
  const amount = Number(total)
  const safeAmount = Number.isFinite(amount) && amount > 0 ? amount.toFixed(2) : '0.00'
  const params = new URLSearchParams({
    pa: BUSINESS.upiId,
    pn: BUSINESS.upiPayeeName,
    am: safeAmount,
    cu: 'INR',
  })
  if (note) {
    params.set('tn', String(note).slice(0, 60))
  }
  return `upi://pay?${params.toString()}`
}

export function formatPaymentLabel(paymentMethod) {
  return paymentMethod === 'upi' ? 'UPI (GPay / PhonePe / Paytm)' : 'Pay at Stall / Cash'
}

export function formatOrderWhatsAppMessage({
  orderId,
  customerName,
  tableOrPickup,
  note,
  items,
  total,
  paymentMethod = 'cod',
  upiRef = '',
}) {
  const cleanRef = String(upiRef || '').trim()
  const lines = [
    `*${BUSINESS.name} — New Order*`,
    orderId ? `Order Ref: #${orderId.slice(-6).toUpperCase()}` : null,
    `Name: ${customerName}`,
    `Pickup / Table: ${tableOrPickup}`,
    `Payment: ${formatPaymentLabel(paymentMethod)}`,
    paymentMethod === 'upi' && cleanRef ? `UPI / UTR Ref: ${cleanRef}` : null,
    '',
    '*Items:*',
    ...items.map(
      (item) =>
        `• ${item.qty}x ${item.name}${item.variant ? ` (${item.variant})` : ''} — ₹${item.price * item.qty}`,
    ),
    '',
    `*Total: ₹${total}*`,
    note ? `Note: ${note}` : null,
    '',
    `Kurbetti Food Court, Belgav Naka, Nippani`,
  ].filter((line) => line !== null)

  return lines.join('\n')
}
