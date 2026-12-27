import { createContext, useContext, useEffect, useState } from 'react'
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore'
import { db } from '../config/firebase'
import { SEED_MENU } from '../data/seedMenu'
import { SEED_FAQS } from '../data/seedFaqs'

const MenuContext = createContext(null)

export function MenuProvider({ children }) {
  const [menuItems, setMenuItems] = useState(SEED_MENU)
  const [faqs, setFaqs] = useState(SEED_FAQS)
  const [menuSource, setMenuSource] = useState('seed')
  const [faqSource, setFaqSource] = useState('seed')

  useEffect(() => {
    if (!db) return undefined

    const menuQ = query(collection(db, 'menu_items'), orderBy('sortOrder', 'asc'))
    const unsubMenu = onSnapshot(
      menuQ,
      (snap) => {
        if (snap.empty) {
          setMenuItems(SEED_MENU)
          setMenuSource('seed')
          return
        }
        setMenuItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setMenuSource('firestore')
      },
      () => {
        setMenuItems(SEED_MENU)
        setMenuSource('seed')
      },
    )

    const faqQ = query(collection(db, 'faqs'), orderBy('sortOrder', 'asc'))
    const unsubFaq = onSnapshot(
      faqQ,
      (snap) => {
        if (snap.empty) {
          setFaqs(SEED_FAQS)
          setFaqSource('seed')
          return
        }
        setFaqs(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setFaqSource('firestore')
      },
      () => {
        setFaqs(SEED_FAQS)
        setFaqSource('seed')
      },
    )

    return () => {
      unsubMenu()
      unsubFaq()
    }
  }, [])

  return (
    <MenuContext.Provider value={{ menuItems, faqs, menuSource, faqSource }}>
      {children}
    </MenuContext.Provider>
  )
}

export function useMenu() {
  const ctx = useContext(MenuContext)
  if (!ctx) throw new Error('useMenu must be used inside MenuProvider')
  return ctx
}
