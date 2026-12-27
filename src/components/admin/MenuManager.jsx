import { useState } from 'react'
import { Plus, Trash2, Pencil, Database } from 'lucide-react'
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
import { MENU_CATEGORIES } from '../../config/business'
import { useMenu } from '../../context/MenuContext'
import { SEED_MENU } from '../../data/seedMenu'
import { VegBadge } from '../VegBadge'

const EMPTY_FORM = {
  name: '',
  category: MENU_CATEGORIES[0],
  description: '',
  price: '',
  inStock: true,
  sortOrder: 100,
}

export function MenuManager() {
  const { menuItems, menuSource } = useMenu()
  const [filterCat, setFilterCat] = useState('All')
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState('')

  const visible =
    filterCat === 'All'
      ? menuItems
      : menuItems.filter((item) => item.category === filterCat)

  const handleSave = async (e) => {
    e.preventDefault()
    if (!db) return
    const numericPrice = Number(form.price)
    if (!form.name.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFeedback('Enter a valid item name and price greater than ₹0.')
      return
    }
    setBusy(true)
    setFeedback('')
    try {
      const payload = {
        name: form.name.trim().slice(0, 80),
        category: form.category,
        description: form.description.trim().slice(0, 300),
        price: numericPrice,
        inStock: Boolean(form.inStock),
        sortOrder: Math.max(-1000, Math.min(100000, Math.round(Number(form.sortOrder) || 0))),
        updatedAt: serverTimestamp(),
      }
      if (editingId) {
        await updateDoc(doc(db, 'menu_items', editingId), payload)
        setFeedback('Item updated.')
      } else {
        await addDoc(collection(db, 'menu_items'), payload)
        setFeedback('Item added.')
      }
      setEditingId(null)
      setForm(EMPTY_FORM)
    } catch (err) {
      setFeedback(err?.message || 'Could not save item.')
    } finally {
      setBusy(false)
    }
  }

  const handleToggleStock = async (item) => {
    if (!db || menuSource !== 'firestore') {
      setFeedback('Seed menu to Firestore first to edit stock live.')
      return
    }
    try {
      await updateDoc(doc(db, 'menu_items', item.id), {
        inStock: item.inStock === false,
        updatedAt: serverTimestamp(),
      })
    } catch (err) {
      setFeedback(err?.message || 'Stock toggle failed.')
    }
  }

  const handleDelete = async (item) => {
    if (!db || menuSource !== 'firestore') return
    if (!window.confirm(`Delete "${item.name}"?`)) return
    try {
      await deleteDoc(doc(db, 'menu_items', item.id))
    } catch (err) {
      setFeedback(err?.message || 'Delete failed.')
    }
  }

  const handleSeedMenu = async () => {
    if (!db) return
    setBusy(true)
    setFeedback('')
    try {
      const batch = writeBatch(db)
      for (const item of SEED_MENU) {
        batch.set(doc(db, 'menu_items', item.id), {
          name: item.name,
          category: item.category,
          description: item.description,
          price: item.price,
          inStock: item.inStock,
          sortOrder: item.sortOrder,
          updatedAt: serverTimestamp(),
        })
      }
      await batch.commit()
      setFeedback('Seeded all 10 categories to Firestore.')
    } catch (err) {
      setFeedback(err?.message || 'Seed failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      {menuSource === 'seed' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#b9803a]/50 bg-[#171413] p-4">
          <div className="text-xs text-[#efe3cf]">
            Currently displaying local seed fallback data. Push all 10 categories into Firestore to enable live toggles and edits.
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSeedMenu}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#b9803a] px-3.5 py-2 text-xs font-medium text-[#16120f]"
          >
            <Database className="h-3.5 w-3.5" />
            <span>Seed Menu to Firestore</span>
          </button>
        </div>
      )}

      {/* Add/Edit form */}
      <form
        onSubmit={handleSave}
        className="grid gap-3 rounded-sm border border-[rgba(239,227,207,0.18)] bg-[#12100f] p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-between">
          <h2 className="font-[family-name:var(--serif)] text-lg font-medium">
            {editingId ? 'Edit Menu Item' : 'Add Menu Item'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null)
                setForm(EMPTY_FORM)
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
          maxLength={80}
          placeholder="Dish name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded-sm border border-[rgba(239,227,207,0.24)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80]"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="rounded-sm border border-[rgba(239,227,207,0.24)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf]"
        >
          {MENU_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="number"
          required
          min={1}
          max={10000}
          step="1"
          placeholder="Price (₹)"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          className="rounded-sm border border-[rgba(239,227,207,0.24)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80]"
        />
        <input
          type="number"
          placeholder="Sort order"
          value={form.sortOrder}
          onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
          className="rounded-sm border border-[rgba(239,227,207,0.24)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80]"
        />
        <input
          type="text"
          maxLength={300}
          placeholder="Short description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="rounded-sm border border-[rgba(239,227,207,0.24)] bg-[#171413] px-3 py-2 text-xs text-[#efe3cf] placeholder-[#958a80] sm:col-span-2 lg:col-span-3"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-[#efe3cf] px-4 py-2 font-[family-name:var(--serif)] text-xs font-medium text-[#16120f] hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{editingId ? 'Save Changes' : 'Add Dish'}</span>
        </button>
        {feedback && (
          <p className="sm:col-span-2 lg:col-span-4 text-xs text-[#b9803a]">{feedback}</p>
        )}
      </form>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {['All', ...MENU_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`cursor-pointer rounded-sm border px-2.5 py-1 text-[11px] ${
              filterCat === cat
                ? 'border-[#8a6a3c] bg-[#8a6a3c] text-[#f6ecdc]'
                : 'border-[rgba(239,227,207,0.22)] text-[#958a80] hover:text-[#efe3cf]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Items table */}
      <div className="overflow-x-auto rounded-sm border border-[rgba(239,227,207,0.16)] bg-[#12100f]">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="border-b border-[rgba(239,227,207,0.14)] text-[10px] tracking-[0.18em] text-[#958a80] uppercase">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Availability</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(239,227,207,0.08)]">
            {visible.map((item) => {
              const inStock = item.inStock !== false
              return (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <VegBadge size="sm" />
                      <span className="font-[family-name:var(--serif)] text-sm text-[#efe3cf]">
                        {item.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#958a80]">{item.category}</td>
                  <td className="px-4 py-3 font-[family-name:var(--serif)] text-sm">₹{item.price}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleStock(item)}
                      className={`cursor-pointer rounded-sm border px-2.5 py-1 text-[10px] font-medium tracking-[0.08em] uppercase ${
                        inStock
                          ? 'border-[#38a169]/50 bg-[#38a169]/15 text-[#68d391]'
                          : 'border-red-400/40 bg-red-500/15 text-red-300'
                      }`}
                    >
                      {inStock ? 'In Stock' : 'Sold Out'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => {
                          setEditingId(item.id)
                          setForm({
                            name: item.name || '',
                            category: item.category || MENU_CATEGORIES[0],
                            description: item.description || '',
                            price: String(item.price || ''),
                            inStock,
                            sortOrder: item.sortOrder ?? 100,
                          })
                        }}
                        className="cursor-pointer rounded-sm border border-[rgba(239,227,207,0.2)] p-1.5 text-[#efe3cf] hover:border-[#b9803a]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${item.name}`}
                        onClick={() => handleDelete(item)}
                        className="cursor-pointer rounded-sm border border-[rgba(239,227,207,0.2)] p-1.5 text-[#958a80] hover:border-red-400 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
