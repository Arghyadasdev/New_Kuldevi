'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import ProductImage from '@/components/ProductImage'
import { Icon } from '@/components/Icons'
import Notice, { Spinner } from '@/components/Notice'
import { slugify } from '@/lib/categories'
import { rupees } from '@/lib/format'
import api from '@/services/api'
import { useLang } from '@/context/LangContext'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'

function ProductDetails() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [submittingReview, setSubmittingReview] = useState(false)

  const { t } = useLang()
  const { addToCart } = useCart()
  const { isCustomer } = useAuth()
  const router = useRouter()

  useEffect(() => {
    fetchProductAndReviews()
  }, [id])

  const fetchProductAndReviews = async () => {
    try {
      const [prodRes, revRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/reviews/${id}`)
      ])
      setProduct(prodRes.data)
      setSelectedImage(prodRes.data.image)
      setReviews(revRes.data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    addToCart(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const handleBuyNow = () => {
    addToCart(product, qty)
    router.push('/cart')
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    setSubmittingReview(true)
    try {
      await api.post('/reviews', { productId: id, ...reviewForm })
      setReviewForm({ rating: 5, comment: '' })
      fetchProductAndReviews() // Refresh to show new review and updated average
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit review')
    } finally {
      setSubmittingReview(false)
    }
  }

  if (loading) return <Spinner label="Loading product" />

  if (!product) {
    return (
      <Notice title="Product not found" action={<Link href="/products" className="btn btn-primary">See all products</Link>}>
        It may have been removed, or the page did not load.
      </Notice>
    )
  }

  const isOutOfStock = product.stock === 0
  const galleryImages = [...new Set([product.image, ...(product.images || [])].filter(Boolean))]

  const renderStars = (rating) => (
    <span role="img" aria-label={`${rating} out of 5`} className="whitespace-nowrap text-lg tracking-wide text-maroon">
      {'★'.repeat(Math.round(rating))}{'☆'.repeat(5 - Math.round(rating))}
    </span>
  )

  const stepper = 'flex h-12 w-12 items-center justify-center text-2xl font-bold hover:bg-maroon-tint disabled:opacity-40'

  return (
    <div className="wrap py-6 lg:py-10">
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap gap-x-2 text-[15px] text-ink-soft">
        <Link href="/products" className="hover:text-maroon hover:underline">{t('products')}</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/categories/${slugify(product.category)}`} className="hover:text-maroon hover:underline">{product.category}</Link>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
        <div className="min-w-0">
          <div className="aspect-square overflow-hidden rounded-2xl">
            <ProductImage src={selectedImage} category={product.category} alt={product.name} artClassName="p-[12%]" />
          </div>
          {galleryImages.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto p-1">
              {galleryImages.map((url, index) => (
                <button key={url} onClick={() => setSelectedImage(url)} aria-label={`Photo ${index + 1}`}
                  aria-pressed={selectedImage === url}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-[3px] ${
                    selectedImage === url ? 'border-maroon' : 'border-transparent hover:border-line'
                  }`}>
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <h1 className="sign text-3xl lg:text-[2.75rem]">{product.name}</h1>
          {product.numReviews > 0 && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2">
              {renderStars(product.averageRating)}
              <span className="link">{product.numReviews} review{product.numReviews !== 1 ? 's' : ''}</span>
            </a>
          )}
          <p className="mt-5"><span className="price-tag !py-2 !pr-5 !text-3xl">{rupees(product.price)}</span></p>
          <p className={`mt-3 text-[17px] font-semibold ${isOutOfStock ? 'text-[#b3131f]' : 'text-[#0b6b3a]'}`}>
            {isOutOfStock ? t('outOfStock') : `${product.stock} ${t('inStock')}`}
          </p>
          <p className="mt-5 max-w-[60ch] whitespace-pre-line text-lg leading-relaxed">{product.description}</p>
          {product.sku && <p className="mt-4 text-[15px] text-ink-soft">{t('sku')}: {product.sku}</p>}

          {!isOutOfStock && (
            <div className="mt-8 border-t border-line pt-6">
              <div className="mb-4 flex items-center gap-4">
                <span className="font-semibold">Quantity</span>
                <div className="flex items-center overflow-hidden rounded-2xl border border-[#b9adb0]">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity" className={stepper}>−</button>
                  <span aria-live="polite" className="w-10 text-center text-lg font-bold tabular-nums">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} disabled={qty >= product.stock} aria-label="Increase quantity" className={stepper}>+</button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <button onClick={handleAddToCart} className={`btn text-lg ${added ? 'bg-ink text-white' : 'btn-accent'}`}>
                  {added ? <><Icon name="check" /> Added to cart</> : <><Icon name="cart" /> Add to cart</>}
                </button>
                <button onClick={handleBuyNow} className="btn btn-primary text-lg">Buy now</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <section id="reviews" className="mt-14 grid scroll-mt-24 gap-10 border-t border-line pt-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
        <div>
          <h2 className="sign text-3xl">Reviews</h2>
          {reviews.length === 0 ? (
            <p className="mt-4 text-lg text-ink-soft">No reviews yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {reviews.map(review => (
                <li key={review._id} className="py-5">
                  <div className="flex flex-wrap items-center gap-x-3">
                    {renderStars(review.rating)}
                    <span className="font-bold">{review.customerName}</span>
                    <span className="text-[15px] text-ink-soft">{new Date(review.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                  <p className="mt-2 max-w-[65ch] text-[17px] leading-relaxed">{review.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="h-fit rounded-2xl bg-maroon-tint p-6">
          <h3 className="mb-4 text-xl font-extrabold">Write a review</h3>
          {!isCustomer ? (
            <>
              <p className="mb-4 text-[17px]">Sign in to review this product.</p>
              <Link href="/customer-login" className="btn btn-primary w-full">{t('signIn')}</Link>
            </>
          ) : (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <fieldset>
                <legend className="field-label">Rating</legend>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button key={star} type="button" onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                      aria-label={`${star} star${star !== 1 ? 's' : ''}`} aria-pressed={star === reviewForm.rating}
                      className="h-11 w-11 text-3xl text-maroon">
                      {star <= reviewForm.rating ? '★' : '☆'}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div>
                <label htmlFor="review-comment" className="field-label">Your review</label>
                <textarea id="review-comment" required rows={4} value={reviewForm.comment} className="field"
                  onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} />
              </div>
              <button type="submit" disabled={submittingReview} className="btn btn-primary w-full">
                {submittingReview ? 'Posting…' : 'Post review'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}

export default ProductDetails
