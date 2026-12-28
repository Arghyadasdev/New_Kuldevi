'use client'

import { useState } from 'react'
import Link from 'next/link'
import ProductImage from '@/components/ProductImage'
import { WhatsAppIcon } from '@/components/Icons'
import Notice from '@/components/Notice'
import { useCart } from '@/context/CartContext'
import { useLang } from '@/context/LangContext'
import { useStore } from '@/context/StoreContext'
import { rupees } from '@/lib/format'

function buildOrderMessage(cart, totalPrice, customer, storeName) {
  const itemLines = cart
    .map((i, idx) => `${idx + 1}. ${i.name} × ${i.qty} = ${rupees(i.qty * i.price)}`)
    .join('\n')
  const who = [customer.name && `Name: ${customer.name}`, customer.phone && `Phone: ${customer.phone}`].filter(Boolean)

  return [
    `ನಮಸ್ಕಾರ! ನಾನು ಆರ್ಡರ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ.`,
    `Hi ${storeName}! I'd like to place an order:`,
    '',
    itemLines,
    '',
    `*Total: ${rupees(totalPrice)}*`,
    ...who,
  ].join('\n')
}

function Cart() {
  const { cart, updateQty, removeFromCart, clearCart, totalItems, totalPrice } = useCart()
  const { t } = useLang()
  const { name: storeName, whatsAppLink } = useStore()
  const [customer, setCustomer] = useState({ name: '', phone: '' })

  if (cart.length === 0) {
    return (
      <Notice art="desk-accessories" title="Your cart is empty"
        action={<Link href="/products" className="btn btn-primary">{t('startBrowsing')}</Link>} />
    )
  }

  const orderLink = whatsAppLink(buildOrderMessage(cart, totalPrice, customer, storeName))
  const stepper = 'flex h-11 w-11 items-center justify-center text-xl font-bold hover:bg-maroon-tint disabled:opacity-40'

  return (
    <div className="wrap py-8 lg:py-12">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="sign text-3xl lg:text-5xl">{t('cart')}</h1>
        <button onClick={clearCart} className="link min-h-[44px]">Remove all</button>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
        <ul className="divide-y divide-line border-y border-line">
          {cart.map(item => (
            <li key={item._id} className="grid grid-cols-[80px_minmax(0,1fr)] gap-x-4 gap-y-3 py-5 sm:grid-cols-[96px_minmax(0,1fr)_auto_96px] sm:items-center">
              <div className="aspect-square overflow-hidden rounded-2xl">
                <ProductImage src={item.image} category={item.category} artClassName="p-2" />
              </div>
              <div className="min-w-0">
                <Link href={`/products/${item._id}`} className="text-lg font-semibold leading-snug hover:text-maroon hover:underline">{item.name}</Link>
                <p className="text-ink-soft">{rupees(item.price)} each</p>
                <button onClick={() => removeFromCart(item._id)} aria-label={`Remove ${item.name}`}
                  className="min-h-[36px] font-semibold text-maroon hover:underline">Remove</button>
              </div>
              <div className="col-start-2 flex w-fit items-center overflow-hidden rounded-2xl border border-[#b9adb0] sm:col-start-auto">
                <button onClick={() => updateQty(item._id, item.qty - 1)} aria-label={`Decrease ${item.name}`} className={stepper}>−</button>
                <span className="w-9 text-center font-bold tabular-nums">{item.qty}</span>
                <button onClick={() => updateQty(item._id, item.qty + 1)} disabled={item.qty >= item.stock}
                  aria-label={`Increase ${item.name}`} className={stepper}>+</button>
              </div>
              <p className="col-start-2 text-lg font-extrabold tabular-nums sm:col-start-auto sm:text-right">{rupees(item.qty * item.price)}</p>
            </li>
          ))}
        </ul>

        <aside className="bill relative h-fit p-6 lg:sticky lg:top-28">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-lg font-semibold">Total, {totalItems} item{totalItems !== 1 ? 's' : ''}</span>
            <span className="text-3xl font-extrabold tabular-nums">{rupees(totalPrice)}</span>
          </div>
          <Link href="/checkout" className="btn btn-primary mt-5 w-full text-lg">Go to checkout</Link>

          {orderLink && (
            <div className="mt-6 space-y-4 border-t-2 border-dashed border-ink/20 pt-5">
              <p className="text-[17px]">Or send this list to the shop on WhatsApp. No account needed.</p>
              <div>
                <label htmlFor="cart-name" className="field-label">Name (optional)</label>
                <input id="cart-name" autoComplete="name" value={customer.name} className="field"
                  onChange={e => setCustomer(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="cart-phone" className="field-label">Phone (optional)</label>
                <input id="cart-phone" type="tel" autoComplete="tel" value={customer.phone} className="field"
                  onChange={e => setCustomer(p => ({ ...p, phone: e.target.value }))} />
              </div>
              <a href={orderLink} target="_blank" rel="noopener noreferrer" className="btn btn-line w-full">
                <WhatsAppIcon /> {t('orderWhatsApp')}
              </a>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

export default Cart
