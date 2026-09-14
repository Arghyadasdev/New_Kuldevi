'use client'

import { useEffect, useState } from 'react'
import api from '@/services/api'

const EMPTY_FORM = { name: '', phone: '', email: '', address: '', gstin: '', bankDetails: '', openingBalance: '' }

export default function SupplierManager() {
  const [suppliers, setSuppliers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState(null)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchSuppliers() }, [])

  const fetchSuppliers = async () => {
    try {
      const { data } = await api.get('/suppliers')
      setSuppliers(data)
    } catch (error) {
      console.error('Error fetching suppliers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const data = { ...formData, openingBalance: formData.openingBalance ? parseFloat(formData.openingBalance) : 0 }
      if (editingSupplier) {
        await api.put(`/suppliers/${editingSupplier._id}`, data)
      } else {
        await api.post('/suppliers', data)
      }
      await fetchSuppliers()
      handleCancel()
    } catch (error) {
      console.error('Error saving supplier:', error)
      alert('Failed to save supplier.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier)
    setFormData({
      name: supplier.name, phone: supplier.phone || '', email: supplier.email || '',
      address: supplier.address || '', gstin: supplier.gstin || '',
      bankDetails: supplier.bankDetails || '', openingBalance: supplier.openingBalance || '',
    })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (supplier) => {
    if (window.confirm(`Delete supplier "${supplier.name}"? This cannot be undone.`)) {
      try { await api.delete(`/suppliers/${supplier._id}`); fetchSuppliers() }
      catch (error) {
        console.error('Error deleting supplier:', error)
        alert('Failed to delete — it may have purchases recorded against it.')
      }
    }
  }

  const handleCancel = () => {
    setShowForm(false); setEditingSupplier(null); setFormData(EMPTY_FORM)
  }

  if (loading) {
    return <div className="py-12 text-center text-slate-500 font-semibold animate-pulse">Loading Suppliers...</div>
  }

  const inputCls = "w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900 text-slate-900 text-sm bg-white transition-all"
  const labelCls = "block text-slate-500 text-xs font-semibold uppercase tracking-wide mb-1.5"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-blue-950">Suppliers</h2>
        <button
          onClick={() => { setShowForm(true); setEditingSupplier(null); setFormData(EMPTY_FORM) }}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-950 text-white font-bold rounded-xl text-sm shadow-lg hover:bg-blue-900 transition-all duration-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Supplier
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden mb-8">
          <div className="h-1 bg-gradient-to-r from-blue-950 via-amber-500 to-blue-950" />
          <div className="p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-blue-950">{editingSupplier ? 'Edit Supplier' : 'New Supplier'}</h2>
              <button onClick={handleCancel} className="text-slate-400 hover:text-slate-700 text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Supplier Name *</label>
                <input type="text" name="name" value={formData.name} onChange={handleInputChange} required className={inputCls} placeholder="e.g. Sharma Paper Traders" />
              </div>
              <div>
                <label className={labelCls}>Phone</label>
                <input type="text" name="phone" value={formData.phone} onChange={handleInputChange} className={inputCls} placeholder="Optional" />
              </div>
              <div>
                <label className={labelCls}>Email</label>
                <input type="email" name="email" value={formData.email} onChange={handleInputChange} className={inputCls} placeholder="Optional" />
              </div>
              <div>
                <label className={labelCls}>GSTIN</label>
                <input type="text" name="gstin" value={formData.gstin} onChange={handleInputChange} className={inputCls} placeholder="Optional" />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Address</label>
                <input type="text" name="address" value={formData.address} onChange={handleInputChange} className={inputCls} placeholder="Optional" />
              </div>
              <div>
                <label className={labelCls}>Bank Details</label>
                <input type="text" name="bankDetails" value={formData.bankDetails} onChange={handleInputChange} className={inputCls} placeholder="Account / IFSC (optional)" />
              </div>
              <div>
                <label className={labelCls}>Opening Balance (₹)</label>
                <input type="number" name="openingBalance" value={formData.openingBalance} onChange={handleInputChange} step="0.01" className={inputCls} placeholder="0.00" />
              </div>
              <div className="md:col-span-2 flex gap-3">
                <button type="submit" disabled={saving}
                  className="px-6 py-3 bg-blue-950 text-white font-bold rounded-xl text-sm hover:bg-blue-900 transition-all disabled:opacity-60 shadow-lg">
                  {saving ? 'Saving...' : (editingSupplier ? 'Update Supplier' : 'Add Supplier')}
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
                {['Supplier', 'Phone', 'GSTIN', 'Opening Balance', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {suppliers.map((supplier) => (
                <tr key={supplier._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-900">{supplier.name}</p>
                    <p className="text-xs text-slate-400">{supplier.email || '—'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{supplier.phone || '—'}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{supplier.gstin || '—'}</td>
                  <td className="px-6 py-4 text-sm font-bold text-blue-950">₹{Number(supplier.openingBalance || 0).toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleEdit(supplier)}
                        className="px-3 py-1.5 text-xs font-semibold text-blue-950 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(supplier)}
                        className="px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {suppliers.length === 0 && (
          <div className="text-center py-16">
            <p className="text-slate-600 font-semibold text-lg mb-1">No suppliers yet</p>
            <p className="text-slate-400 text-sm">Click "Add Supplier" to get started</p>
          </div>
        )}
      </div>
    </div>
  )
}
