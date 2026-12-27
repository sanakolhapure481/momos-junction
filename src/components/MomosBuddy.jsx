import { useState } from 'react'
import { MessageSquare, X, Send, MessageCircle } from 'lucide-react'
import { BUSINESS } from '../config/business'
import { useMenu } from '../context/MenuContext'
import { matchFaqReply } from '../lib/faqMatcher'
import { buildWhatsAppUrl } from '../lib/whatsapp'

const WELCOME_MSG = {
  id: 'welcome',
  role: 'bot',
  text: "Hey! I'm Momos Buddy. Ask me about timings, location, pure veg guarantee, bestsellers, or WhatsApp ordering.",
}

export function MomosBuddy({ isOpen, onToggle }) {
  const { faqs } = useMenu()
  const [messages, setMessages] = useState([WELCOME_MSG])
  const [input, setInput] = useState('')
  const [lastUserQuery, setLastUserQuery] = useState('')

  const quickPills = faqs.filter((f) => f.quickReply !== false).slice(0, 5)

  const sendQuestion = (text) => {
    const clean = text.trim()
    if (!clean) return
    setLastUserQuery(clean)
    const reply = matchFaqReply(clean, faqs)
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: clean },
      {
        id: `b-${Date.now() + 1}`,
        role: 'bot',
        text: reply?.answer || `Ask ${BUSINESS.owner} on WhatsApp for help!`,
      },
    ])
    setInput('')
  }

  const waHref = buildWhatsAppUrl(
    lastUserQuery
      ? `Hi ${BUSINESS.owner}, I asked Momos Buddy: "${lastUserQuery}"`
      : `Hi ${BUSINESS.owner}, I have a question about THE MOMOS JUNCTION.`,
  )

  return (
    <div className="fixed right-4 bottom-4 z-40 md:right-7 md:bottom-7">
      {isOpen ? (
        <div
          className="flex h-[430px] w-[min(340px,calc(100vw-2rem))] flex-col overflow-hidden rounded-sm border border-[#b9803a]/50 bg-[#100e0d] text-[#efe3cf] shadow-2xl"
          role="dialog"
          aria-label="Momos Buddy Assistant"
        >
          <div className="flex items-center justify-between border-b border-[rgba(239,227,207,0.16)] bg-[#171413] px-4 py-3">
            <div>
              <p className="font-[family-name:var(--serif)] text-sm font-medium text-[#efe3cf]">
                Momos Buddy
              </p>
              <p className="text-[10px] tracking-[0.14em] text-[#b9803a] uppercase">
                Quick Q&A Assistant
              </p>
            </div>
            <button
              type="button"
              onClick={onToggle}
              aria-label="Close Momos Buddy"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm border border-[rgba(239,227,207,0.22)] bg-transparent text-[#efe3cf] hover:border-[#b9803a]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mj-scroll flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[88%] rounded-sm px-3 py-2 leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-auto bg-[#8a6a3c] text-[#f6ecdc]'
                    : 'bg-[#1b1816] text-[#efe3cf]/90'
                }`}
              >
                {m.text}
              </div>
            ))}

            {/* Quick-tap pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {quickPills.map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => sendQuestion(pill.question)}
                  className="cursor-pointer rounded-full border border-[rgba(239,227,207,0.26)] bg-transparent px-2.5 py-1 text-[10.5px] text-[#efe3cf] transition hover:border-[#b9803a] hover:text-[#b9803a]"
                >
                  {pill.question}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[rgba(239,227,207,0.14)] bg-[#0c0b0b] p-3">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                sendQuestion(input)
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question..."
                className="flex-1 rounded-sm border border-[rgba(239,227,207,0.24)] bg-[#171413] px-2.5 py-1.5 text-xs text-[#efe3cf] placeholder-[#958a80] focus:border-[#b9803a] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send question"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm bg-[#b9803a] text-[#16120f] hover:opacity-90"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-sm border border-[rgba(239,227,207,0.24)] py-1.5 text-[11px] text-[#efe3cf] transition hover:border-[#b9803a] hover:text-[#b9803a]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Ask {BUSINESS.owner} on WhatsApp</span>
            </a>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={onToggle}
          aria-label="Open Momos Buddy assistant"
          className="flex cursor-pointer items-center gap-2 rounded-full border border-[#b9803a]/70 bg-[#100e0d]/95 px-4 py-2.5 text-xs font-medium text-[#efe3cf] shadow-lg backdrop-blur transition hover:border-[#efe3cf] hover:text-[#b9803a]"
        >
          <MessageSquare className="h-4 w-4 text-[#b9803a]" strokeWidth={1.6} />
          <span className="hidden sm:inline">Momos Buddy</span>
        </button>
      )}
    </div>
  )
}
