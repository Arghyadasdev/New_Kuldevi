'use client'

import { Fragment, useEffect, useState } from 'react'
import api from '@/services/api'

const EMPTY_ITEM = { productId: '', quantity: '', unitCost: '', taxRate: '0' }
const EMPTY_FORM = {
  supplierId: '', purchaseDate: new Date().toISOString().slice(0, 10),
  items: [{ ...EMPTY_ITEM }], discount: '', amountPaid: '', paymentMethod: 'CASH', referenceNumber: '', notes: '',
}

const STATUS_STYLES = {
  COMPLETED: 'bg-green-100 text-green-700',
  PARTIALLY_PAID: 'bg-amber-100 text-amber-700',
  DRAFT: 'bg-slate-100 text-slate-600',
  CANCELLED: 'bg-red-100 text-red-700',
}

export default function PurchaseManager() {
  const [purchases, setPurchases] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [products, setProducts] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [supplierBalance, setSupplierBalance] = useState(null)
  const [expandedId, setExpandedId] = useState(null)
  const [expandedDetail, setExpandedDetail] = useState(null)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    try {
      const [purchasesRes, suppliersRes, productsRes] = await Promise.all([
        api.get('/purchases'), api.get('/suppliers'), api.get('/products'),
      ])
      setPurchases(purchasesRes.data)
      setSuppliers(suppliersRes.data)
      setProducts(productsRes.data)
    } catch (error) {
      console.error('Error fetching purchases:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSupplierChange = async (e) => {
    const supplierId = e.target.value
    setFormData(prev => ({ ...prev, supplierId }))
    setSupplierBalance(null)
    if (!supplierId) return
    try {
      const { data } = await api.get(`/suppliers/${supplierId}/ledger`)
      setSupplierBalance(data.balance)
    } catch (error) {
      console.error('Error fetching supplier balance:', error)
    }
  }

  const handleItemChange = (index, field, value) => {
    const items = [...formData.items]
    items[index] = { ...items[index], [field]: value }
    setFormData({ ...formData, items })
  }

  const addItemRow = () => setFormData(prev => ({ ...prev, items: [...prev.items, { ...EMPTY_ITEM }] }))
  const removeItemRow = (index) => setFormData(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }))

  const totals = formData.items.reduce((acc, item) => {
    const qty = parseFloat(item.quantity) || 0
    const cost = parseFloat(item.unitCost) || 0
    const rate = parseFloat(item.taxRate) || 0
    const lineSubtotal = qty * cost
    acc.subtotal += lineSubtotal
    acc.tax += lineSubtotal * (rate / 100)
    return acc
  }, { subtotal: 0, tax: 0 })
  const discountAmount = parseFloat(formData.discount) || 0
  const total = totals.subtotal - discountAmount + totals.tax
  const amountPaid = parseFloat(formData.amountPaid) || 0
  const balanceDue = total - amountPaid

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const items = formData.items
        .filter(i => i.productId && i.quantity)
        .map(i => ({
          productId: i.productId,
          quantity: parseFloat(i.quantity),
          unitCost: parseFloat(i.unitCost) || 0,
          taxRate: parseFloat(i.taxRate) || 0,
        }))
      if (items.length === 0) { alert('Add at least one item.'); setSaving(false); return }

      await api.post('/purchases', {
        supplierId: formData.supplierId,
        purchaseDate: formData.purchaseDate,
        items,
        discount: discountAmount,
        amountPaid,
        paymentMethod: formData.paymentMethod,
        referenceNumber: formData.referenceNumber || null,
        notes: formData.notes || null,
      })
      await fetchAll()
      handleCancel()
    } catch (error) {
      console.error('Error saving purchase:', error)
      alert(error?.response?.data?.message || 'Failed to save purchase.')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setFormData(EMPTY_FORM)
    setSupplierBalance(null)
  }

  const toggleExpand = async (purchase) => {
    const id = purchase._id
    if (expandedId === id) { setExpandedId(null); setExpandedDetail(null); return }
    setExpandedId(id)
    setExpandedDetail(null)
    try {
      const { data } = await api.get(`/purchases/${id}`)
      setExpandedDetail(data)
    } catch (error) {
      console.error('Error fetching purchase detail:', error)
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-slate-500 font-semibold animate-pulse">Loading Purchases...</div>
  }

  const inputCls = "w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900 text-slate-900 text-sm bg-white transition-all"
  const labelCls = "block text-slate-500 text-xs font-semibold uppercase tracking-wide mb-1.5"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-blue-950">Purchases</h2>
        <button
          onClick={() => { setShowForm(true); setFormData(EMPTY_FORM) }}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-950 text-white font-bold rounded-xl text-sm shadow-lg hover:bg-blue-900 transition-all duration-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Purchase
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden mb-8">
          <div className="h-1 bg-gradient-to-r from-blue-950 via-amber-500 to-blue-950" />
          <div className="p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-blue-950">New Purchase</h2>
              <button onClick={handleCancel} className="text-slate-400 hover:text-slate-700 text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className={labelCls}>Supplier *</label>
                  <select value={formData.supplierId} onChange={handleSupplierChange} required className={inputCls}>
                    <option value="">Select Supplier</option>
                    {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                  </select>
                  {supplierBalance !== null && (
                    <p className="text-xs text-slate-500 mt-1.5">Current balance: <span className="font-bold text-blue-950">₹{supplierBalance.toFixed(2)}</span></p>
                  )}
                </div>
                <div>
                  <label className={labelCls}>Purchase Date</label>
                  <input type="date" value={formData.purchaseDate} onChange={e => setFormData({ ...formData, purchaseDate: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Reference #</label>
                  <input type="text" value={formData.referenceNumber} onChange={e => setFormData({ ...formData, referenceNumber: e.target.value })} className={inputCls} placeholder="Optional" />
                </div>
              </div>

              <div>
                <label className={labelCls}>Items *</label>
                <div className="space-y-2">
                  {formData.items.map((item, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 items-center">
                      <select value={item.productId} onChange={e => handleItemChange(index, 'productId', e.target.value)}
                        className={`${inputCls} col-span-5`} required>
                        <option value="">Select Product</option>
                        {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                      </select>
                      <input type="number" min="1" placeholder="Qty" value={item.quantity}
                        onChange={e => handleItemChange(index, 'quantity', e.target.value)} className={`${inputCls} col-span-2`} required />
                      <input type="number" min="0" step="0.01" placeholder="Unit cost" value={item.unitCost}
                        onChange={e => handleItemChange(index, 'unitCost', e.target.value)} className={`${inputCls} col-span-2`} required />
                      <input type="number" min="0" step="0.01" placeholder="Tax %" value={item.taxRate}
                        onChange={e => handleItemChange(index, 'taxRate', e.target.value)} className={`${inputCls} col-span-2`} />
                      <button type="button" onClick={() => removeItemRow(index)} disabled={formData.items.length === 1}
                        className="col-span-1 text-red-500 hover:text-red-700 disabled:opacity-30 text-xl leading-none">×</button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addItemRow} className="mt-2 text-sm font-semibold text-blue-700 hover:underline">+ Add item</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className={labelCls}>Discount (₹)</label>
                  <input type="number" min="0" step="0.01" value={formData.discount} onChange={e => setFormData({ ...formData, discount: e.target.value })} className={inputCls} placeholder="0.00" />
                </div>
                <div>
                  <label className={labelCls}>Amount Paid Now (₹)</label>
                  <input type="number" min="0" step="0.01" value={formData.amountPaid} onChange={e => setFormData({ ...formData, amountPaid: e.target.value })} className={inputCls} placeholder="0.00" />
                </div>
                <div>
                  <label className={labelCls}>Payment Method</label>
                  <select value={formData.paymentMethod} onChange={e => setFormData({ ...formData, paymentMethod: e.target.value })} className={inputCls}>
                    {['CASH', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'OTHER'].map(m => <option key={m} value={m}>{m.replace('_', ' ')}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Notes</label>
                <textarea value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} rows={2} className={inputCls} placeholder="Optional" />
              </div>

              <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div><p className="text-slate-500">Subtotal</p><p className="font-bold text-slate-800">₹{totals.subtotal.toFixed(2)}</p></div>
                <div><p className="text-slate-500">Tax</p><p className="font-bold text-slate-800">₹{totals.tax.toFixed(2)}</p></div>
                <div><p className="text-slate-500">Total</p><p className="font-bold text-blue-950">₹{total.toFixed(2)}</p></div>
                <div><p className="text-slate-500">Balance Due</p><p className="font-bold text-amber-700">₹{balanceDue.toFixed(2)}</p></div>
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={saving}
                  className="px-6 py-3 bg-blue-950 text-white font-bold rounded-xl text-sm hover:bg-blue-900 transition-all disabled:opacity-60 shadow-lg">
                  {saving ? 'Saving...' : 'Record Purchase'}
                </button>
                <button type="button" onClick={handleCancel}
                  className="px-6 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-sm hover:bg-slate-200 border border-slate-200 transition-all">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Purchase #', 'Supplier', 'Date', 'Total', 'Paid', 'Balance', 'Status'].map(h => (
                  <th key={h} className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {purchases.map((purchase) => (
                <Fragment key={purchase._id}>
                  <tr onClick={() => toggleExpand(purchase)} className="hover:bg-slate-50/70 transition-colors cursor-pointer">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">{purchase.purchaseNumber}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{purchase.supplierName || '—'}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{new Date(purchase.purchaseDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm font-bold text-blue-950">₹{Number(purchase.total).toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-green-700">₹{Number(purchase.amountPaid).toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-amber-700">₹{Number(purchase.balanceDue).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${STATUS_STYLES[purchase.status] || 'bg-slate-100 text-slate-600'}`}>
                        {purchase.status}
                      </span>
                    </td>
                  </tr>
                  {expandedId === purchase._id && (
                    <tr>
                      <td colSpan={7} className="px-6 py-4 bg-slate-50/70">
                        {!expandedDetail ? (
                          <p className="text-sm text-slate-500">Loading items...</p>
                        ) : (
                          <div className="space-y-1.5">
                            {expandedDetail.items.map(item => (
                              <div key={item._id} className="flex items-center justify-between text-sm">
                                <span className="text-slate-700">{item.productName} {item.productSku ? `(${item.productSku})` : ''} &times; {item.quantity}</span>
                                <span className="font-semibold text-slate-800">₹{Number(item.lineTotal).toFixed(2)}</span>
                              </div>
                            ))}
                            {expandedDetail.notes && <p className="text-xs text-slate-400 pt-2">Notes: {expandedDetail.notes}</p>}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {purchases.length === 0 && (
          <div className="text-center py-16">
            <p className="text-slate-600 font-semibold text-lg mb-1">No purchases yet</p>
            <p className="text-slate-400 text-sm">Click "New Purchase" to record stock coming in</p>
          </div>
        )}
      </div>
    </div>
  )
}
