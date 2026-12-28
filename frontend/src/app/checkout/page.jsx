'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Notice, { Spinner } from '@/components/Notice'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { rupees } from '@/lib/format'
import api from '@/services/api'

export default function Checkout() {
  const { cart, totalPrice, clearCart } = useCart()
  const { isCustomer, loading: authLoading } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  // Coupon State
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponError, setCouponError] = useState('')

  const [formData, setFormData] = useState({
    fullName: '',
    address: '',
    city: '',
    postalCode: '',
    phone: ''
  })

  if (authLoading) return <Spinner />

  if (!isCustomer) {
    return (
      <Notice art="paper-products" title="Sign in to place your order"
        action={<Link href="/customer-login" className="btn btn-primary">Sign in or create account</Link>}>
        Your cart stays saved on this device.
      </Notice>
    )
  }

  if (cart.length === 0) {
    return (
      <Notice art="desk-accessories" title="Your cart is empty"
        action={<Link href="/products" className="btn btn-primary">See all products</Link>} />
    )
  }

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const orderPayload = {
      items: cart.map(item => ({
        product: item._id,
        name: item.name,
        price: item.price,
        quantity: item.qty
      })),
      shippingAddress: formData,
      totalAmount: finalTotal,
      couponCode: appliedCoupon ? appliedCoupon.code : null
    }

    try {
      await api.post('/orders', orderPayload)
      clearCart()
      alert('Order Placed Successfully! Thank you for shopping with us.')
      router.push('/my-orders')
    } catch (err) {
      console.error('Checkout failed', err)
      alert(err.response?.data?.message || err.message || 'Failed to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleApplyCoupon = async () => {
    if (!couponCode) return
    setCouponLoading(true)
    setCouponError('')
    try {
      const res = await api.post('/coupons/validate', { code: couponCode })
      setAppliedCoupon(res.data)
      setCouponCode('')
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Invalid coupon')
      setAppliedCoupon(null)
    } finally {
      setCouponLoading(false)
    }
  }

  const discount = appliedCoupon ? totalPrice * appliedCoupon.discountPercentage / 100 : 0
  const finalTotal = totalPrice - discount

  const field = (name, label, props = {}) => (
    <div>
      <label htmlFor={`ship-${name}`} className="field-label">{label}</label>
      <input id={`ship-${name}`} name={name} value={formData[name]} onChange={handleInputChange} required className="field" {...props} />
    </div>
  )

  return (
    <div className="wrap py-8 lg:py-12">
      <h1 className="sign mb-8 text-3xl lg:text-5xl">Checkout</h1>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
        <form id="checkout-form" onSubmit={handleSubmit} className="space-y-5">
          <h2 className="text-2xl font-extrabold">Delivery address</h2>
          {field('fullName', 'Full name', { autoComplete: 'name' })}
          {field('address', 'Street address', { autoComplete: 'street-address' })}
          <div className="grid gap-5 sm:grid-cols-2">
            {field('city', 'City', { autoComplete: 'address-level2' })}
            {field('postalCode', 'PIN code', { autoComplete: 'postal-code', inputMode: 'numeric' })}
          </div>
          {field('phone', 'Phone number', { type: 'tel', autoComplete: 'tel' })}
        </form>

        <aside className="bill relative h-fit p-6 lg:sticky lg:top-28">
          <h2 className="mb-4 text-2xl font-extrabold">Your order</h2>
          <ul className="space-y-2">
            {cart.map(item => (
              <li key={item._id} className="flex justify-between gap-4 text-[17px]">
                <span className="min-w-0">{item.name} × {item.qty}</span>
                <span className="shrink-0 font-semibold tabular-nums">{rupees(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 border-t-2 border-dashed border-ink/20 pt-5">
            <label htmlFor="coupon" className="field-label">Coupon code</label>
            <div className="flex gap-2">
              <input id="coupon" value={couponCode} disabled={!!appliedCoupon} className="field min-w-0 flex-1"
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())} />
              {appliedCoupon ? (
                <button type="button" onClick={() => setAppliedCoupon(null)} className="btn btn-line">Remove</button>
              ) : (
                <button type="button" onClick={handleApplyCoupon} disabled={couponLoading || !couponCode} className="btn btn-line">
                  {couponLoading ? 'Checking…' : 'Apply'}
                </button>
              )}
            </div>
            {couponError && <p role="alert" className="mt-2 font-semibold text-[#b3131f]">{couponError}</p>}
          </div>

          <dl className="mt-5 space-y-1.5 border-t-2 border-dashed border-ink/20 pt-5 text-[17px] tabular-nums">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{rupees(totalPrice)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>Free</dd></div>
            {appliedCoupon && (
              <div className="flex justify-between font-semibold text-[#0b6b3a]">
                <dt>Discount ({appliedCoupon.code})</dt><dd>−{rupees(discount)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between pt-2 font-extrabold">
              <dt className="text-xl">Total</dt><dd className="text-3xl">{rupees(finalTotal)}</dd>
            </div>
          </dl>

          <button type="submit" form="checkout-form" disabled={loading} className="btn btn-primary mt-6 w-full text-lg">
            {loading ? 'Placing order…' : 'Place order'}
          </button>
        </aside>
      </div>
    </div>
  )
}
