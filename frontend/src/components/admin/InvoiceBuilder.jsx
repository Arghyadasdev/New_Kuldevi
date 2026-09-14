'use client'

import { useState, useEffect } from 'react'
import api from '@/services/api'

const emptyItem = () => ({ id: Date.now() + Math.random(), name: '', qty: 1, price: 0 })

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const STATUS_STYLES = {
  PAID: 'bg-green-100 text-green-700',
  PARTIALLY_PAID: 'bg-amber-100 text-amber-700',
  COMPLETED: 'bg-slate-100 text-slate-600',
  DRAFT: 'bg-slate-100 text-slate-600',
  CANCELLED: 'bg-red-100 text-red-700',
}

function buildWhatsAppText(invoice, storeSettings) {
  const itemLines = (invoice.items || [])
    .map((i, idx) => `${idx + 1}. ${i.name} × ${i.qty} = ₹${(i.qty * i.price).toFixed(2)}`)
    .join('\n')

  return encodeURIComponent(
`🧾 *INVOICE*
━━━━━━━━━━━━━━━━━━
*${storeSettings.businessName || 'Kuldevi Stationery'}*
${storeSettings.address || ''}
━━━━━━━━━━━━━━━━━━

Invoice #: ${invoice.invoiceNumber}
Date: ${formatDate(invoice.createdAt)}${invoice.customerName ? `\nCustomer: ${invoice.customerName}` : ''}

*ITEMS:*
${itemLines}
━━━━━━━━━━━━━━━━━━
*TOTAL: ₹${Number(invoice.total).toFixed(2)}*${invoice.notes ? `\n\nNote: ${invoice.notes}` : ''}

Thank you for shopping with us! 🙏`
  )
}

export default function InvoiceBuilder({ storeSettings }) {
  const [invoices, setInvoices] = useState([])
  const [loadingList, setLoadingList] = useState(true)
  const [products, setProducts] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' })
  const [items, setItems] = useState([emptyItem()])
  const [notes, setNotes] = useState('')
  const [amountPaid, setAmountPaid] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('CASH')
  const [saving, setSaving] = useState(false)
  const [savedInvoice, setSavedInvoice] = useState(null)

  useEffect(() => {
    fetchInvoices()
    api.get('/products').then(r => setProducts(r.data)).catch(() => {})
  }, [])

  const fetchInvoices = async () => {
    try {
      const { data } = await api.get('/invoices')
      setInvoices(data)
    } catch (error) {
      console.error('Error fetching invoices:', error)
    } finally {
      setLoadingList(false)
    }
  }

  const taxRate = Number(storeSettings.taxRate) || 0
  const subtotal = items.reduce((s, i) => s + (Number(i.qty) * Number(i.price)), 0)
  const tax = subtotal * (taxRate / 100)
  const total = subtotal + tax
  const paid = Number(amountPaid) || 0

  const addItem = () => setItems(prev => [...prev, emptyItem()])
  const removeItem = (id) => setItems(prev => prev.filter(i => i.id !== id))
  const updateItem = (id, field, val) => setItems(prev =>
    prev.map(i => i.id === id ? { ...i, [field]: field === 'name' ? val : Number(val) } : i)
  )
  const fillFromProduct = (id, productName) => {
    const p = products.find(p => p.name === productName)
    if (p) updateItem(id, 'price', p.price)
  }

  const resetForm = () => {
    setCustomer({ name: '', phone: '', address: '' })
    setItems([emptyItem()])
    setNotes('')
    setAmountPaid('')
    setPaymentMethod('CASH')
    setSavedInvoice(null)
  }

  const startNew = () => { resetForm(); setShowForm(true) }
  const backToList = () => { setShowForm(false); resetForm() }

  const handleSave = async () => {
    const cleanItems = items.filter(i => i.name && i.qty > 0)
    if (cleanItems.length === 0) { alert('Add at least one item.'); return }
    setSaving(true)
    try {
      const { data } = await api.post('/invoices', {
        customer, items: cleanItems, notes, amountPaid: paid, paymentMethod,
      })
      setSavedInvoice(data)
      await fetchInvoices()
    } catch (error) {
      console.error('Error saving invoice:', error)
      alert(error?.response?.data?.message || 'Failed to save invoice.')
    } finally {
      setSaving(false)
    }
  }

  const inputCls = "w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900 text-slate-900 text-sm bg-white"

  // ─ Saved invoice confirmation ─
  if (savedInvoice) {
    const whatsappUrl = savedInvoice.customerPhone
      ? `https://wa.me/91${savedInvoice.customerPhone.replace(/\D/g, '')}?text=${buildWhatsAppText(savedInvoice, storeSettings)}`
      : null

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-blue-950 via-amber-500 to-blue-950" />
          <div className="p-8 font-mono text-sm">
            <div className="text-center mb-6">
              <p className="text-2xl font-bold text-blue-950">{storeSettings.businessName || 'Kuldevi Stationery'}</p>
              <p className="text-slate-500">{storeSettings.address}</p>
              {storeSettings.gst && <p className="text-slate-400 text-xs">GST: {storeSettings.gst}</p>}
            </div>
            <div className="border-t border-b border-dashed border-slate-300 py-3 mb-4 flex justify-between text-xs text-slate-500">
              <span>Invoice #: {savedInvoice.invoiceNumber}</span>
              <span>Date: {formatDate(savedInvoice.createdAt)}</span>
            </div>
            {savedInvoice.customerName && (
              <div className="mb-4">
                <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Bill To</p>
                <p className="font-semibold text-slate-800">{savedInvoice.customerName}</p>
                {savedInvoice.customerPhone && <p className="text-slate-500">{savedInvoice.customerPhone}</p>}
                {savedInvoice.customerAddress && <p className="text-slate-500">{savedInvoice.customerAddress}</p>}
              </div>
            )}
            <table className="w-full text-sm mb-4">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                  <th className="text-left py-2">Item</th>
                  <th className="text-center py-2">Qty</th>
                  <th className="text-right py-2">Price</th>
                  <th className="text-right py-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {savedInvoice.items.map((i, idx) => (
                  <tr key={idx} className="border-b border-slate-100">
                    <td className="py-2 text-slate-800">{i.name}</td>
                    <td className="py-2 text-center text-slate-600">{i.qty}</td>
                    <td className="py-2 text-right text-slate-600">₹{i.price.toFixed(2)}</td>
                    <td className="py-2 text-right font-semibold text-blue-950">₹{(i.qty * i.price).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-end">
              <div className="w-56 space-y-1">
                <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>₹{Number(savedInvoice.subtotal).toFixed(2)}</span></div>
                <div className="flex justify-between text-slate-500"><span>Tax</span><span>₹{Number(savedInvoice.tax).toFixed(2)}</span></div>
                <div className="flex justify-between border-t border-slate-300 pt-2">
                  <span className="font-bold text-blue-950">TOTAL</span>
                  <span className="font-bold text-xl text-amber-600">₹{Number(savedInvoice.total).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-green-700"><span>Paid</span><span>₹{Number(savedInvoice.amountPaid).toFixed(2)}</span></div>
                {savedInvoice.balanceDue > 0 && (
                  <div className="flex justify-between text-amber-700"><span>Balance Due</span><span>₹{Number(savedInvoice.balanceDue).toFixed(2)}</span></div>
                )}
              </div>
            </div>
            {savedInvoice.notes && <p className="mt-4 text-slate-500 text-xs italic">Note: {savedInvoice.notes}</p>}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <span className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm font-semibold">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Saved to database
          </span>
          {whatsappUrl && (
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-green-500 text-white hover:bg-green-600 transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.8 14.02c-.24.68-1.41 1.32-1.94 1.4-.5.08-1.13.11-1.82-.12-.42-.13-.96-.31-1.65-.6-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36.19 0 .39 0 .56.01.18.01.42-.07.65.5.24.58.82 2.01.89 2.16.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.37-.44.5-.15.15-.3.31-.13.61.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.45.29.15.46.12.63-.07.17-.19.72-.84.92-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.13.07.75-.17 1.43z" />
              </svg>
              Share via WhatsApp (optional)
            </a>
          )}
          <button onClick={startNew} className="px-4 py-2.5 rounded-xl font-semibold text-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
            New Invoice
          </button>
          <button onClick={backToList} className="px-4 py-2.5 rounded-xl font-semibold text-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
            Back to Invoices
          </button>
        </div>
      </div>
    )
  }

  // ─ Builder form ─
  if (showForm) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-blue-950">New Invoice</h2>
            <p className="text-slate-500 text-sm">Saved to the database when you click Save — WhatsApp sharing is optional afterward.</p>
          </div>
          <button onClick={backToList} className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
            Cancel
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-blue-950 mb-4 text-sm uppercase tracking-wide">Customer Details</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Name</label>
                <input value={customer.name} onChange={e => setCustomer(p => ({ ...p, name: e.target.value }))}
                  className={inputCls} placeholder="Customer name (or leave blank for walk-in)" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Phone</label>
                <input value={customer.phone} onChange={e => setCustomer(p => ({ ...p, phone: e.target.value }))}
                  className={inputCls} placeholder="10-digit mobile" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Address</label>
                <input value={customer.address} onChange={e => setCustomer(p => ({ ...p, address: e.target.value }))}
                  className={inputCls} placeholder="Optional" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-blue-950 mb-4 text-sm uppercase tracking-wide">Payment</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Amount Paid Now (₹)</label>
                <input type="number" min="0" step="0.01" value={amountPaid} onChange={e => setAmountPaid(e.target.value)}
                  className={inputCls} placeholder="0.00" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Payment Method</label>
                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className={inputCls}>
                  {['CASH', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'OTHER'].map(m => <option key={m} value={m}>{m.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Notes</label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)}
                  className={`${inputCls} resize-none`} rows={2}
                  placeholder="Payment terms, delivery info..." />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-blue-950 text-sm uppercase tracking-wide">Line Items</h3>
            <button onClick={addItem}
              className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 hover:text-amber-700 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Item
            </button>
          </div>

          <div className="divide-y divide-slate-50">
            {items.map((item, idx) => (
              <div key={item.id} className="px-6 py-3 grid grid-cols-12 gap-3 items-center">
                <span className="col-span-1 text-slate-400 text-xs font-semibold">{idx + 1}</span>
                <div className="col-span-5">
                  <input
                    list={`products-${item.id}`}
                    value={item.name}
                    onChange={e => { updateItem(item.id, 'name', e.target.value); fillFromProduct(item.id, e.target.value) }}
                    className={inputCls} placeholder="Item name"
                  />
                  <datalist id={`products-${item.id}`}>
                    {products.map(p => <option key={p._id} value={p.name} />)}
                  </datalist>
                </div>
                <div className="col-span-2">
                  <input type="number" min="1" value={item.qty}
                    onChange={e => updateItem(item.id, 'qty', e.target.value)}
                    className={inputCls} placeholder="Qty" />
                </div>
                <div className="col-span-2">
                  <input type="number" min="0" step="0.01" value={item.price}
                    onChange={e => updateItem(item.id, 'price', e.target.value)}
                    className={inputCls} placeholder="₹" />
                </div>
                <div className="col-span-1 text-sm font-semibold text-blue-950 text-right">
                  ₹{(item.qty * item.price).toFixed(0)}
                </div>
                <div className="col-span-1 text-right">
                  {items.length > 1 && (
                    <button onClick={() => removeItem(item.id)} className="text-red-300 hover:text-red-500 text-xl leading-none">×</button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 space-y-1">
            <div className="flex justify-between text-sm text-slate-500"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-sm text-slate-500"><span>Tax ({taxRate}%)</span><span>₹{tax.toFixed(2)}</span></div>
            <div className="flex justify-between text-lg font-bold text-blue-950 pt-1"><span>Total</span><span>₹{total.toFixed(2)}</span></div>
          </div>
        </div>

        <button onClick={handleSave} disabled={saving}
          className="flex items-center justify-center gap-3 w-full py-4 rounded-2xl font-bold text-base bg-blue-950 text-white hover:bg-blue-900 shadow-xl transition-all disabled:opacity-60">
          {saving ? 'Saving...' : `Save Invoice — ₹${total.toFixed(2)}`}
        </button>
      </div>
    )
  }

  // ─ Invoice list ─
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-blue-950">Invoices</h2>
        <button onClick={startNew}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-950 text-white font-bold rounded-xl text-sm shadow-lg hover:bg-blue-900 transition-all duration-200">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Invoice
        </button>
      </div>

      {loadingList ? (
        <div className="py-12 text-center text-slate-500 font-semibold animate-pulse">Loading Invoices...</div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Invoice #', 'Customer', 'Date', 'Total', 'Paid', 'Status'].map(h => (
                    <th key={h} className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {invoices.map(inv => (
                  <tr key={inv._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">{inv.invoiceNumber}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{inv.customerName || 'Walk-in'}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{formatDate(inv.createdAt)}</td>
                    <td className="px-6 py-4 text-sm font-bold text-blue-950">₹{Number(inv.total).toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-green-700">₹{Number(inv.amountPaid).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${STATUS_STYLES[inv.status] || 'bg-slate-100 text-slate-600'}`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {invoices.length === 0 && (
            <div className="text-center py-16">
              <p className="text-slate-600 font-semibold text-lg mb-1">No invoices yet</p>
              <p className="text-slate-400 text-sm">Click "New Invoice" to create your first one</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
