'use client'

import { useState, useEffect } from 'react'
import api from '@/services/api'

export const DEFAULT_SETTINGS = {
  businessName: 'Kuldevi Stationery',
  address: '',
  phone: '',
  email: '',
  gst: '',
  taxRate: 0,
  currency: 'INR',
  invoicePrefix: 'KS',
  invoiceSeq: 0,
}

export default function StoreSettings({ settings: settingsProp, onSaved }) {
  const [settings, setSettings] = useState(settingsProp || DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(!settingsProp)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (settingsProp) { setSettings(settingsProp); setLoading(false); return }
    api.get('/settings').then(r => setSettings(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [settingsProp])

  const update = (key, val) => setSettings(p => ({ ...p, [key]: val }))

  const save = async () => {
    setSaving(true)
    try {
      const { data } = await api.put('/settings', settings)
      setSettings(data)
      onSaved?.(data)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (error) {
      console.error('Error saving settings:', error)
      alert('Failed to save settings.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-slate-500 font-semibold animate-pulse">Loading Settings...</div>
  }

  const inputCls = "w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900 text-slate-900 text-sm bg-white"
  const labelCls = "text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5"

  const Field = ({ label, k, placeholder, type = 'text' }) => (
    <div>
      <label className={labelCls}>{label}</label>
      <input type={type} value={settings[k] ?? ''} onChange={e => update(k, e.target.value)}
        className={inputCls} placeholder={placeholder} />
    </div>
  )

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-blue-950">Store Settings</h2>
        <p className="text-slate-500 text-sm">Used in invoices, tax calculation, and site footer.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="font-bold text-blue-950 text-sm uppercase tracking-wide border-b border-slate-100 pb-3">Business Info</h3>
        <Field label="Store Name" k="businessName" placeholder="Kuldevi Stationery" />
        <Field label="Full Address" k="address" placeholder="Street, City, Pincode" />
        <Field label="GST Number" k="gst" placeholder="Optional" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="font-bold text-blue-950 text-sm uppercase tracking-wide border-b border-slate-100 pb-3">Contact</h3>
        <Field label="WhatsApp / Phone" k="phone" placeholder="+91 98765 43210" type="tel" />
        <Field label="Email" k="email" placeholder="info@..." type="email" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="font-bold text-blue-950 text-sm uppercase tracking-wide border-b border-slate-100 pb-3">Billing</h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Tax Rate (%)" k="taxRate" placeholder="0" type="number" />
          <Field label="Invoice Prefix" k="invoicePrefix" placeholder="KS" />
        </div>
        <p className="text-xs text-slate-400">
          Next invoice number: <span className="font-mono font-semibold text-slate-600">{settings.invoicePrefix}-{String((settings.invoiceSeq || 0) + 1).padStart(5, '0')}</span>
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={save} disabled={saving}
          className="px-8 py-3 bg-blue-950 hover:bg-blue-900 text-white font-bold rounded-xl shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-60 disabled:hover:scale-100">
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
        {saved && (
          <span className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Saved!
          </span>
        )}
      </div>
    </div>
  )
}
