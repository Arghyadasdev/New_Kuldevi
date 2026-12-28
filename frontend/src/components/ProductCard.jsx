'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import ProductImage from '@/components/ProductImage'
import { Icon } from '@/components/Icons'
import { useLang } from '@/context/LangContext'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { rupees } from '@/lib/format'
import api from '@/services/api'

function ProductCard({ product, wished = false, onWishlistChange }) {
  const { t } = useLang()
  const { addToCart } = useCart()
  const { isCustomer } = useAuth()
  const router = useRouter()
  const [added, setAdded] = useState(false)
  const [inWishlist, setInWishlist] = useState(wished)
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const isOutOfStock = product.stock === 0

  const toggleWishlist = async () => {
    if (!isCustomer) {
      router.push('/customer-login')
      return
    }
    setWishlistLoading(true)
    try {
      const { data } = await api.post(`/customers/wishlist/${product._id}`)
      const nowIn = data.wishlist.includes(product._id)
      setInWishlist(nowIn)
      onWishlistChange?.(product._id, nowIn)
    } catch (err) {
      console.error('Wishlist error', err)
    } finally {
      setWishlistLoading(false)
    }
  }

  const handleAdd = () => {
    addToCart(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <article className="group relative flex min-w-0 flex-col rounded-2xl bg-white p-2 shadow-[0_1px_2px_rgb(35_22_26/0.1),0_8px_24px_rgb(35_22_26/0.07)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_44px_rgb(35_22_26/0.17)] sm:p-2.5">
      <div className="relative aspect-square overflow-hidden rounded-xl">
        <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105">
          <ProductImage src={product.image} category={product.category} />
        </div>
        {isOutOfStock && (
          <span className="absolute bottom-3 left-3 rounded-full bg-ink px-2.5 py-1 text-sm font-semibold text-white">
            {t('outOfStock')}
          </span>
        )}
      </div>

      <button onClick={toggleWishlist} disabled={wishlistLoading} aria-pressed={inWishlist}
        aria-label={`${t('wishlist')}: ${product.name}`}
        className={`absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white hover:text-maroon ${
          inWishlist ? 'text-maroon' : 'text-ink'
        }`}>
        <Icon name="heart" filled={inWishlist} />
      </button>

      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3">
        <h3 className="line-clamp-2 text-[17px] font-semibold leading-snug group-hover:text-maroon">
          {/* Stretched link: the whole card opens the product */}
          <Link href={`/products/${product._id}`} className="after:absolute after:inset-0">{product.name}</Link>
        </h3>
        <p className="mt-0.5 text-[15px] text-ink-soft">
          {product.category}
          {product.numReviews > 0 && <span> · ★ {product.averageRating} ({product.numReviews})</span>}
        </p>
        <div className="mt-auto flex min-h-[56px] items-center justify-between gap-1.5 pt-3">
          <span className="price-tag">{rupees(product.price)}</span>
          {!isOutOfStock && (
            <button onClick={handleAdd} aria-label={`Add ${product.name} to cart`}
              className={`btn relative z-10 !min-h-[44px] !px-2.5 sm:!px-4 ${added ? 'bg-ink text-white' : 'btn-primary'}`}>
              {added ? <><Icon name="check" /> Added</> : 'Add'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export function ProductGridSkeleton({ count = 8 }) {
  return Array.from({ length: count }, (_, i) => (
    <div key={i} aria-hidden="true">
      <div className="shimmer aspect-square rounded-2xl" />
      <div className="shimmer mt-3 h-5 w-4/5 rounded" />
      <div className="shimmer mt-2 h-4 w-2/5 rounded" />
    </div>
  ))
}

export default ProductCard
