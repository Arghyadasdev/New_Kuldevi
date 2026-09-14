'use client'

import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import api from '@/services/api'
import { Icon } from './icons'

const LOW_STOCK_THRESHOLD = 10

const QUICK_ACTIONS = [
  { label: 'New Sale', icon: 'sales', tab: 'orders', color: 'bg-green-100 text-green-700' },
  { label: 'New Purchase', icon: 'purchases', tab: 'purchases', color: 'bg-blue-100 text-blue-700' },
  { label: 'Create Invoice', icon: 'invoices', tab: 'invoice', color: 'bg-violet-100 text-violet-700' },
  { label: 'Add Product', icon: 'products', tab: 'products', color: 'bg-amber-100 text-amber-700' },
  { label: 'Add Customer', icon: 'customers', tab: 'customers', color: 'bg-teal-100 text-teal-700' },
  { label: 'Add Supplier', icon: 'suppliers', tab: 'suppliers', color: 'bg-rose-100 text-rose-700' },
  { label: 'Record Payment', icon: 'payments', tab: 'payments', color: 'bg-emerald-100 text-emerald-700' },
  { label: 'Add Expense', icon: 'expenses', tab: 'expenses', color: 'bg-slate-200 text-slate-700' },
]

export default function DashboardHome({ onNavigate }) {
  const [data, setData] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    setLoading(true)
    setError(null)
    try {
      const [analyticsRes, customersRes, productsRes] = await Promise.all([
        api.get('/orders/analytics/dashboard'),
        api.get('/customers/count'),
        api.get('/products')
      ])

      setProducts(productsRes.data)
      setData({
        ...analyticsRes.data,
        totalCustomers: customersRes.data.count,
        totalProducts: productsRes.data.length,
        outOfStock: productsRes.data.filter(p => p.stock === 0).length
      })
    } catch (err) {
      console.error('Failed to fetch analytics', err)
      setError(err?.response?.status === 401
        ? 'Your session expired. Please log out and log back in.'
        : 'Failed to load dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-slate-500 font-semibold animate-pulse">Loading Analytics...</div>
  }

  if (error || !data) {
    return (
      <div className="py-16 text-center">
        <p className="text-red-600 font-semibold mb-3">{error || 'Failed to load dashboard data.'}</p>
        <button onClick={fetchAnalytics} className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
          Retry
        </button>
      </div>
    )
  }

  // Mock day-of-week split for visual shape (no historical time-series data yet)
  const chartData = [
    { name: 'Mon', sales: data.totalRevenue * 0.1 },
    { name: 'Tue', sales: data.totalRevenue * 0.15 },
    { name: 'Wed', sales: data.totalRevenue * 0.2 },
    { name: 'Thu', sales: data.totalRevenue * 0.1 },
    { name: 'Fri', sales: data.totalRevenue * 0.25 },
    { name: 'Sat', sales: data.totalRevenue * 0.15 },
    { name: 'Sun', sales: data.totalRevenue * 0.05 },
  ]

  const lowStockItems = products.filter(p => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD)
  const inStockCount = products.length - data.outOfStock - lowStockItems.length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Dashboard Overview</h2>
          <p className="text-sm text-slate-500">Welcome back to your store administration.</p>
        </div>
        <button onClick={fetchAnalytics} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 hover:text-blue-950 bg-white rounded-lg border border-slate-200 transition-colors">
          <Icon name="refresh" className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center mb-3">
            <Icon name="sales" className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Total Sales</p>
          <p className="text-2xl font-bold text-blue-950 mt-1">₹{data.totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-3">
            <Icon name="purchases" className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Total Purchases</p>
          <p className="text-2xl font-bold text-slate-400 mt-1">—</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Available once Purchases ships</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
            <Icon name="expenses" className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Total Expenses</p>
          <p className="text-2xl font-bold text-slate-400 mt-1">—</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Available once Expenses ships</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center mb-3">
            <Icon name="reports" className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Net Profit</p>
          <p className="text-2xl font-bold text-slate-400 mt-1">—</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Needs Purchases + Expenses</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-1">Sales Overview</h3>
          <p className="text-xs text-slate-400 mb-6">This week &middot; Purchases trend joins once that module ships</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} tickFormatter={(val) => `₹${val}`} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`₹${value.toFixed(2)}`, 'Sales']}
                />
                <Line type="monotone" dataKey="sales" stroke="#16a34a" strokeWidth={4} dot={{r: 4, fill: '#16a34a', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stock Status */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Stock Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-red-500" />Out of Stock</span>
              <span className="font-bold text-slate-800">{data.outOfStock}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" />Low Stock</span>
              <span className="font-bold text-slate-800">{lowStockItems.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-green-500" />In Stock</span>
              <span className="font-bold text-slate-800">{inStockCount}</span>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-slate-600"><Icon name="products" className="w-4 h-4 text-slate-400" />Total Products</span>
              <span className="font-bold text-slate-800">{data.totalProducts}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="font-bold text-slate-800 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {QUICK_ACTIONS.map(action => (
            <button
              key={action.label}
              onClick={() => onNavigate?.(action.tab)}
              className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col items-center gap-2 text-center"
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${action.color}`}>
                <Icon name={action.icon} className="w-[18px] h-[18px]" />
              </div>
              <span className="text-xs font-semibold text-slate-700">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">Recent Sales</h3>
            <button onClick={() => onNavigate?.('orders')} className="text-xs font-semibold text-blue-700 hover:underline">View All</button>
          </div>
          <div className="space-y-3">
            {data.recentOrders.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-4">No recent sales.</p>
            ) : (
              data.recentOrders.map(order => (
                <div key={order._id} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-800 truncate">{order.customer?.name || 'Guest'}</p>
                    <p className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <p className="font-bold text-sm text-blue-950">₹{order.totalAmount.toFixed(2)}</p>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      order.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                      order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">Low Stock Products</h3>
            <button onClick={() => onNavigate?.('inventory')} className="text-xs font-semibold text-blue-700 hover:underline">View All</button>
          </div>
          <div className="space-y-3">
            {lowStockItems.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-4">Nothing below {LOW_STOCK_THRESHOLD} units.</p>
            ) : (
              lowStockItems.slice(0, 5).map(p => (
                <div key={p._id} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                  <p className="font-semibold text-sm text-slate-800 truncate">{p.name}</p>
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5 shrink-0 ml-2">
                    {p.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">Recent Expenses</h3>
            <button onClick={() => onNavigate?.('expenses')} className="text-xs font-semibold text-blue-700 hover:underline">View All</button>
          </div>
          <div className="flex flex-col items-center text-center py-6">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
              <Icon name="expenses" className="w-5 h-5" />
            </div>
            <p className="text-sm text-slate-500">No expenses recorded yet.</p>
            <p className="text-xs text-slate-400 mt-1">This fills in once the Expenses module ships.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
