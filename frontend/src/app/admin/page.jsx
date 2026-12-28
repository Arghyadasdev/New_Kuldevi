'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import AuthGate from '@/components/AuthGate'
import DashboardHome from '@/components/admin/DashboardHome'
import OrdersManager from '@/components/admin/OrdersManager'
import ProductManager from '@/components/admin/ProductManager'
import InventoryManager from '@/components/admin/InventoryManager'
import CustomerManager from '@/components/admin/CustomerManager'
import CouponManager from '@/components/admin/CouponManager'
import InvoiceBuilder from '@/components/admin/InvoiceBuilder'
import StoreSettings, { DEFAULT_SETTINGS } from '@/components/admin/StoreSettings'
import SupplierManager from '@/components/admin/SupplierManager'
import PurchaseManager from '@/components/admin/PurchaseManager'
import ComingSoon from '@/components/admin/ComingSoon'
import { Icon } from '@/components/admin/icons'
import { useAuth } from '@/context/AuthContext'
import api from '@/services/api'

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'orders', label: 'Sales', icon: 'sales' },
  { id: 'invoice', label: 'Invoices', icon: 'invoices' },
  { id: 'purchases', label: 'Purchases', icon: 'purchases' },
  { id: 'products', label: 'Products', icon: 'products' },
  { id: 'inventory', label: 'Inventory', icon: 'inventory' },
  { id: 'customers', label: 'Customers', icon: 'customers' },
  { id: 'suppliers', label: 'Suppliers', icon: 'suppliers' },
  { id: 'payments', label: 'Payments', icon: 'payments', soon: true },
  { id: 'expenses', label: 'Expenses', icon: 'expenses', soon: true },
  { id: 'coupons', label: 'Coupons', icon: 'coupons' },
  { id: 'reports', label: 'Reports', icon: 'reports', soon: true },
  { id: 'settings', label: 'Settings', icon: 'settings' },
]

const SOON_NOTE = {
  payments: 'A shared log of money received from customers and paid to suppliers.',
  expenses: 'Track rent, utilities, transport, and other operating costs.',
  reports: 'Sales, purchase, inventory, and profit & loss reports with CSV export.',
}

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { logout, username } = useAuth()
  const router = useRouter()
  const [storeSettings, setStoreSettings] = useState(DEFAULT_SETTINGS)
  const activeItem = MENU_ITEMS.find(m => m.id === activeTab)

  useEffect(() => {
    api.get('/settings').then(r => setStoreSettings(r.data)).catch(() => {})
  }, [])

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardHome onNavigate={setActiveTab} />
      case 'orders': return <OrdersManager />
      case 'products': return <ProductManager />
      case 'inventory': return <InventoryManager />
      case 'customers': return <CustomerManager />
      case 'coupons': return <CouponManager />
      case 'invoice': return <InvoiceBuilder storeSettings={storeSettings} />
      case 'settings': return <StoreSettings settings={storeSettings} onSaved={setStoreSettings} />
      case 'purchases': return <PurchaseManager />
      case 'suppliers': return <SupplierManager />
      case 'payments':
      case 'expenses':
      case 'reports':
        return <ComingSoon icon={activeTab} title={`${activeItem.label} — coming soon`} note={SOON_NOTE[activeTab]} />
      default: return <DashboardHome onNavigate={setActiveTab} />
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">

      {/* Mobile Header (Visible on Mobile) */}
      <div className="md:hidden bg-blue-950 text-white p-4 flex items-center justify-between shadow-md z-20">
        <div className="font-bold text-lg">{storeSettings.businessName} Admin</div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2">
          {mobileMenuOpen ? '✖' : '☰'}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`${mobileMenuOpen ? 'block' : 'hidden'} md:block w-full md:w-64 bg-blue-950 flex-shrink-0 h-auto md:h-screen sticky top-0 z-10 flex flex-col`}>
        <div className="p-6 hidden md:flex items-center gap-3">
          <img src="/logo.png" alt={storeSettings.businessName} className="w-10 h-10 rounded-xl object-cover shadow-md shrink-0" />
          <div className="min-w-0">
            <h1 className="font-bold text-white text-sm leading-tight truncate">{storeSettings.businessName}</h1>
            <p className="text-[10px] text-blue-300 font-semibold mt-0.5 uppercase tracking-wide">Admin Portal</p>
          </div>
        </div>

        <nav className="px-3 py-2 space-y-1 flex-1 overflow-y-auto">
          {MENU_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id)
                setMobileMenuOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === item.id
                ? 'bg-white/10 text-white'
                : 'text-blue-200 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon name={item.icon} className="w-5 h-5 shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.soon && (
                <span className="ml-auto text-[9px] font-bold uppercase tracking-wide text-blue-300/70 bg-white/5 px-1.5 py-0.5 rounded">Soon</span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <Link href="/" className="block text-center py-2.5 mb-3 rounded-lg text-xs font-bold text-blue-200 bg-white/5 hover:bg-white/10 transition-colors">
            View store
          </Link>
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center text-sm font-bold">
              {username?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{username}</p>
              <p className="text-[10px] text-blue-300 uppercase">Administrator</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2.5 rounded-lg text-xs font-bold text-red-300 bg-red-500/10 hover:bg-red-500/20 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Desktop) */}
        <header className="hidden md:flex items-center gap-4 bg-white border-b border-slate-200 px-8 py-4">
          <div className="flex-1 max-w-md relative">
            <Icon name="search" className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products, customers, invoices..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
            />
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <button className="relative p-2 text-slate-500 hover:text-blue-950 hover:bg-slate-50 rounded-lg transition-colors" aria-label="Notifications">
              <Icon name="bell" className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 pl-4 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-blue-950 text-white flex items-center justify-center text-sm font-bold">
                {username?.charAt(0).toUpperCase()}
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-800 leading-tight">{username}</p>
                <p className="text-[11px] text-slate-500">Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full max-w-[100vw] md:max-w-none">
          <div className="max-w-[1800px] mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>

    </div>
  )
}

export default function AdminPage() {
  return (
    <AuthGate>
      <AdminDashboard />
    </AuthGate>
  )
}
