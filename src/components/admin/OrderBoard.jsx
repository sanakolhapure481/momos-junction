import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, orderBy, updateDoc, doc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../config/firebase'
import { ORDER_STATUSES } from '../../config/business'

const BADGE_CLASS = {
  Pending: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
  Preparing: 'border-sky-400/40 bg-sky-500/15 text-sky-300',
  Ready: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  Completed: 'border-[rgba(239,227,207,0.24)] bg-white/5 text-[#958a80]',
}

export function OrderBoard() {
  const [orders, setOrders] = useState([])
  const [statusFilter, setStatusFilter] = useState('All')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!db) return undefined
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(
      q,
      (snap) => {
        setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      },
      (err) => setError(err?.message || 'Unable to load orders.'),
    )
    return unsub
  }, [])

  const updateStatus = async (orderId, nextStatus) => {
    if (!db) return
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      })
    } catch (err) {
      setError(err?.message || 'Failed to update status.')
    }
  }

  const visible =
    statusFilter === 'All' ? orders : orders.filter((o) => o.status === statusFilter)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-[family-name:var(--serif)] text-xl font-medium">
          Live Order Board ({orders.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {['All', ...ORDER_STATUSES].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`cursor-pointer rounded-sm border px-3 py-1 text-[11px] ${
                statusFilter === s
                  ? 'border-[#8a6a3c] bg-[#8a6a3c] text-[#f6ecdc]'
                  : 'border-[rgba(239,227,207,0.22)] text-[#958a80] hover:text-[#efe3cf]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-xs text-red-300">{error}</p>}

      {visible.length === 0 ? (
        <div className="rounded-sm border border-[rgba(239,227,207,0.14)] bg-[#12100f] py-16 text-center text-sm text-[#958a80]">
          No orders in this state yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((order) => {
            const idx = ORDER_STATUSES.indexOf(order.status)
            const nextStatus = idx >= 0 && idx < ORDER_STATUSES.length - 1 ? ORDER_STATUSES[idx + 1] : null
            return (
              <div
                key={order.id}
                className="flex flex-col justify-between rounded-sm border border-[rgba(239,227,207,0.18)] bg-[#12100f] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-[family-name:var(--serif)] text-base font-medium text-[#efe3cf]">
                        #{order.id.slice(-6).toUpperCase()} · {order.customerName}
                      </p>
                      <p className="text-xs text-[#958a80]">
                        {order.tableOrPickup}
                      </p>
                    </div>
                    <span
                      className={`rounded-sm border px-2 py-0.5 text-[10px] font-medium tracking-[0.08em] uppercase ${
                        BADGE_CLASS[order.status] || BADGE_CLASS.Pending
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <ul className="mt-3 space-y-1 border-t border-[rgba(239,227,207,0.08)] pt-3 text-xs text-[#efe3cf]/90">
                    {(order.items || []).map((it, i) => (
                      <li key={i} className="flex justify-between">
                        <span>
                          {it.qty}× {it.name}
                          {it.variant ? ` (${it.variant})` : ''}
                        </span>
                        <span>₹{it.price * it.qty}</span>
                      </li>
                    ))}
                  </ul>

                  {order.note && (
                    <p className="mt-2 rounded-sm bg-[#1b1816] px-2.5 py-1.5 text-[11px] text-[#b9803a]">
                      Note: {order.note}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[10.5px]">
                    <span
                      className={`rounded-sm border px-2 py-0.5 uppercase tracking-[0.08em] ${
                        order.paymentMethod === 'upi'
                          ? 'border-[#b9803a]/50 bg-[#b9803a]/15 text-[#efe3cf]'
                          : 'border-[rgba(239,227,207,0.2)] bg-white/5 text-[#958a80]'
                      }`}
                    >
                      {order.paymentMethod === 'upi' ? 'UPI' : 'Cash at Stall'}
                    </span>
                    {order.upiRef && (
                      <span className="font-mono text-[#958a80]">
                        UTR: {order.upiRef}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(239,227,207,0.1)] pt-3">
                  <span className="font-[family-name:var(--serif)] text-lg text-[#efe3cf]">
                    ₹{order.total}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Change status for order ${order.id}`}
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      className="rounded-sm border border-[rgba(239,227,207,0.24)] bg-[#171413] px-2 py-1 text-[11px] text-[#efe3cf]"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    {nextStatus && (
                      <button
                        type="button"
                        onClick={() => updateStatus(order.id, nextStatus)}
                        className="cursor-pointer rounded-sm bg-[#efe3cf] px-3 py-1 font-[family-name:var(--serif)] text-xs font-medium text-[#16120f] hover:opacity-90"
                      >
                        Mark {nextStatus}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
