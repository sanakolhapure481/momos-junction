import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'

const STORAGE_KEY = 'mj_cart_v1'
const CartContext = createContext(null)

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (i) =>
        i &&
        typeof i.key === 'string' &&
        typeof i.name === 'string' &&
        typeof i.price === 'number' &&
        i.price > 0 &&
        typeof i.qty === 'number' &&
        i.qty > 0,
    )
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart)
  const [note, setNote] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage quota errors
    }
  }, [items])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 2200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const addItem = useCallback((entry, qtyToAdd = 1) => {
    const safeQty = Math.max(1, Math.min(20, Number(qtyToAdd) || 1))
    const key = `${entry.id || entry.name}::${entry.variant || 'default'}`
    setItems((prev) => {
      const existing = prev.find((it) => it.key === key)
      if (existing) {
        return prev.map((it) =>
          it.key === key ? { ...it, qty: Math.min(20, it.qty + safeQty) } : it,
        )
      }
      return [
        ...prev,
        {
          key,
          id: entry.id || key,
          name: entry.name,
          category: entry.category || '',
          variant: entry.variant || '',
          price: Number(entry.price),
          qty: safeQty,
        },
      ]
    })
    setToast(`Added ${safeQty}× ${entry.name}${entry.variant ? ` (${entry.variant})` : ''}`)
  }, [])

  const updateQty = useCallback((key, delta) => {
    setItems((prev) =>
      prev
        .map((it) => (it.key === key ? { ...it, qty: it.qty + delta } : it))
        .filter((it) => it.qty > 0 && it.qty <= 20),
    )
  }, [])

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((it) => it.key !== key))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
    setNote('')
  }, [])

  const { itemCount, total } = useMemo(() => {
    let count = 0
    let sum = 0
    for (const it of items) {
      count += it.qty
      sum += it.price * it.qty
    }
    return { itemCount: count, total: sum }
  }, [items])

  return (
    <CartContext.Provider
      value={{
        items,
        note,
        setNote,
        itemCount,
        total,
        toast,
        addItem,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
