import { BUSINESS } from '../config/business'
import { getISTHoursStatus } from './hours'

export function matchFaqReply(query, faqs) {
  const normalized = String(query || '').toLowerCase().trim()
  if (!normalized) return null

  // Inject live IST status whenever customer asks about timings / open status
  if (
    /\b(open|close|closed|timing|timings|time|hour|hours|today|now)\b/.test(
      normalized,
    )
  ) {
    const status = getISTHoursStatus()
    return {
      answer: `We're currently ${status.label} (${status.detail}). Drop by Kurbetti Food Court, Belgav Naka, Nippani!`,
      matched: true,
    }
  }

  let best = null
  let bestScore = 0

  for (const faq of faqs) {
    const keywords = Array.isArray(faq.keywords) ? faq.keywords : []
    let score = 0
    for (const kw of keywords) {
      const k = String(kw).toLowerCase().trim()
      if (k && normalized.includes(k)) {
        score += k.split(/\s+/).length >= 2 ? 3 : 2
      }
    }
    const qWords = String(faq.question || '')
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3)
    for (const w of qWords) {
      if (normalized.includes(w)) score += 1
    }
    if (score > bestScore) {
      bestScore = score
      best = faq
    }
  }

  if (best && bestScore >= 2) {
    return { answer: best.answer, matched: true }
  }

  return {
    answer: `I'm not sure about that one yet. Tap below to ask ${BUSINESS.owner} directly on WhatsApp and he'll reply shortly.`,
    matched: false,
  }
}
