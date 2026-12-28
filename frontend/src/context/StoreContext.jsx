'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import api from '@/services/api'

const StoreContext = createContext(null)
const ENV_PHONE = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''

function toDialNumber(phone) {
  const digits = (phone || '').replace(/\D/g, '')
  if (!digits) return null
  return digits.length === 10 ? `91${digits}` : digits
}

// Public shop details from Admin > Settings, fetched once for the storefront.
export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(null)

  useEffect(() => {
    api.get('/settings').then(r => setSettings(r.data)).catch(() => {})
  }, [])

  const phone = settings?.phone || ENV_PHONE
  const dialNumber = toDialNumber(phone)

  const value = {
    name: settings?.businessName || 'Kuldevi Stationery',
    address: settings?.address || 'Bengaluru, Karnataka 560001',
    email: settings?.email || '',
    phone,
    dialNumber,
    // null until the shop has a phone number, so callers can hide the action
    whatsAppLink: (text) =>
      dialNumber ? `https://wa.me/${dialNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}` : null,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  return useContext(StoreContext)
}
