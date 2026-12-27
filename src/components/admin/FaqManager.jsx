import { useState } from 'react'
import { Plus, Pencil, Trash2, Database } from 'lucide-react'
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../../config/firebase'
import { useMenu } from '../../context/MenuContext'
import { SEED_FAQS } from '../../data/seedFaqs'

const EMPTY_FAQ = {
  question: '',
  answer: '',
  keywords: '',
  quickReply: true,
  sortOrder: 50,
}

export function FaqManager() {
  const { faqs, faqSource } = useMenu()
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FAQ)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState('')

  const handleSeed = async () => {
    if (!db) return
    setBusy(true)
    setFeedback('')
    try {
      const batch = writeBatch(db)
      for (const f of SEED_FAQS) {
        batch.set(doc(db, 'faqs', f.id), {
          question: f.question,
          answer: f.answer,
          keywords: f.keywords,
          quickReply: f.quickReply,
          sortOrder: f.sortOrder,
          updatedAt: serverTimestamp(),
        })
      }
      await batch.commit()
      setFeedback('Seeded default Q&A answers to Firestore.')
    } catch (err) {
      setFeedback(err?.message || 'Seed failed.')
    } finally {
      setBusy(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!db) return
    const kwList = form.keywords
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 20)
    setBusy(true)
    setFeedback('')
    try {
      const payload = {
        question: form.question.trim().slice(0, 160),
        answer: form.answer.trim().slice(0, 600),
        keywords: kwList,
        quickReply: Boolean(form.quickReply),
        sortOrder: Math.max(-1000, Math.min(100000, Math.round(Number(form.sortOrder) || 0))),
        updatedAt: serverTimestamp(),
      }
      if (editingId) {
        await updateDoc(doc(db, 'faqs', editingId), payload)
        setFeedback('Q&A entry updated.')
      } else {
        await addDoc(collection(db, 'faqs'), payload)
        setFeedback('Q&A entry added.')
      }
      setEditingId(null)
      setForm(EMPTY_FAQ)
    } catch (err) {
      setFeedback(err?.message || 'Could not save Q&A.')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (id) => {
    if (!db || faqSource !== 'firestore') return
    if (!window.confirm('Delete this Q&A entry?')) return
    try {
      await deleteDoc(doc(db, 'faqs', id))
    } catch (err) {
      setFeedback(err?.message || 'Delete failed.')
    }
  }

  return (
    <div className="space-y-6">
      {faqSource === 'seed' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#b9803a]/50 bg-[#171413] p-4">
          <span className="text-xs text-[#efe3cf]">
            Using local Q&A defaults. Seed them to Firestore to edit Momos Buddy replies live.
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={handleSeed}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#b9803a] px-3.5 py-2 text-xs font-medium text-[#16120f]"
          >
            <Database className="h-3.5 w-3.5" />
            <span>Seed FAQs to Firestore</span>
          </button>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-3 rounded-sm border border-[rgba(239,227,207,0.18)] bg-[#12100f] p-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--serif)] text-lg font-medium">
            {editingId ? 'Edit Q&A Reply' : 'Add Q&A Reply'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null)
                setForm(EMPTY_FAQ)
              }}
              className="cursor-pointer border-0 bg-transparent text-xs text-[#958a80] underline"
            >
              Cancel edit
            </button>
          )}
        </div>

        <input
          type="text"
          required
          maxLength={160}
          placeholder="Question (quick-tap pill label)"
          value={form.question}
          onChange={(e) => setForm({ ...form, question: e.target.value })}
          className="w-full rounded-sm border border-[rgba(239,227,207,0.24)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80]"
        />
        <textarea
          required
          rows={3}
          maxLength={600}
          placeholder="Bot reply..."
          value={form.answer}
          onChange={(e) => setForm({ ...form, answer: e.target.value })}
          className="w-full rounded-sm border border-[rgba(239,227,207,0.24)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80]"
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Keywords (comma separated)"
            value={form.keywords}
            onChange={(e) => setForm({ ...form, keywords: e.target.value })}
            className="rounded-sm border border-[rgba(239,227,207,0.24)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80] sm:col-span-2"
          />
          <label className="flex items-center gap-2 text-xs text-[#efe3cf]">
            <input
              type="checkbox"
              checked={form.quickReply}
              onChange={(e) => setForm({ ...form, quickReply: e.target.checked })}
            />
            Show as quick-tap pill
          </label>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#b9803a]">{feedback}</span>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#efe3cf] px-4 py-2 font-[family-name:var(--serif)] text-xs font-medium text-[#16120f]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{editingId ? 'Save Reply' : 'Add Reply'}</span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {faqs.map((f) => (
          <div
            key={f.id}
            className="flex items-start justify-between gap-4 rounded-sm border border-[rgba(239,227,207,0.16)] bg-[#12100f] p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="font-[family-name:var(--serif)] text-sm font-medium text-[#efe3cf]">
                {f.question}
              </p>
              <p className="mt-1 text-xs text-[#958a80]">{f.answer}</p>
              <p className="mt-1.5 text-[10px] tracking-[0.08em] text-[#b9803a] uppercase">
                {(f.keywords || []).join(' · ')}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                aria-label={`Edit ${f.question}`}
                onClick={() => {
                  setEditingId(f.id)
                  setForm({
                    question: f.question || '',
                    answer: f.answer || '',
                    keywords: (f.keywords || []).join(', '),
                    quickReply: f.quickReply !== false,
                    sortOrder: f.sortOrder ?? 50,
                  })
                }}
                className="cursor-pointer rounded-sm border border-[rgba(239,227,207,0.2)] p-1.5 text-[#efe3cf] hover:border-[#b9803a]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={`Delete ${f.question}`}
                onClick={() => handleDelete(f.id)}
                className="cursor-pointer rounded-sm border border-[rgba(239,227,207,0.2)] p-1.5 text-[#958a80] hover:border-red-400 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
