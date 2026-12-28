'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import Notice, { Spinner } from '@/components/Notice'
import { rupees } from '@/lib/format'
import api from '@/services/api'

const STATUS_STYLE = {
  Pending: 'bg-marigold text-ink',
  Delivered: 'bg-[#0b6b3a] text-white',
  Cancelled: 'bg-[#ece6e8] text-ink',
}

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const { isCustomer, loading: authLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (authLoading) return
    if (!isCustomer) {
      router.push('/customer-login')
      return
    }
    fetchMyOrders()
  }, [authLoading, isCustomer, router])

  const fetchMyOrders = async () => {
    try {
      const res = await api.get('/orders/myorders')
      setOrders(res.data)
    } catch (err) {
      console.error('Failed to fetch orders', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Spinner label="Loading orders" />

  return (
    <div className="wrap max-w-[960px] py-8 lg:py-12">
      <h1 className="sign mb-8 text-3xl lg:text-5xl">My orders</h1>
      {orders.length === 0 ? (
        <Notice art="paper-products" title="No orders yet"
          action={<Link href="/products" className="btn btn-primary">See all products</Link>} />
      ) : (
        <ul className="space-y-6">
          {orders.map(order => (
            <li key={order._id} className="overflow-hidden rounded-2xl border border-line">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-maroon-tint px-5 py-4">
                <div>
                  <p className="text-lg font-extrabold">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <p className="text-[15px] text-ink-soft">Order {order._id.slice(-8).toUpperCase()}</p>
                </div>
                <span className={`rounded px-3 py-1 font-bold ${STATUS_STYLE[order.status] || 'bg-[#1f5fd0] text-white'}`}>{order.status}</span>
              </div>
              <ul className="divide-y divide-line px-5">
                {order.items.map(item => (
                  <li key={item.product} className="flex justify-between gap-4 py-3 text-[17px]">
                    <span className="min-w-0">{item.name} × {item.quantity}</span>
                    <span className="shrink-0 font-semibold tabular-nums">{rupees(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <p className="flex items-baseline justify-between border-t border-line px-5 py-4 font-extrabold">
                <span>Total</span><span className="text-2xl tabular-nums">{rupees(order.totalAmount)}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
