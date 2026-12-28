'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import api from '@/services/api'
import Notice, { Spinner } from '@/components/Notice'
import ProductCard from '@/components/ProductCard'

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)
  const { isCustomer, loading: authLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (authLoading) return
    if (!isCustomer) {
      router.push('/customer-login')
      return
    }
    fetchWishlist()
  }, [authLoading, isCustomer, router])

  const fetchWishlist = async () => {
    try {
      const res = await api.get('/customers/wishlist')
      setWishlist(res.data)
    } catch (err) {
      console.error('Failed to fetch wishlist', err)
    } finally {
      setLoading(false)
    }
  }

  const handleWishlistChange = (id, inWishlist) => {
    if (!inWishlist) setWishlist(list => list.filter(p => p._id !== id))
  }

  if (loading) return <Spinner label="Loading wishlist" />

  return (
    <div className="wrap py-8 lg:py-12">
      <h1 className="sign mb-8 text-4xl lg:text-5xl">Wishlist</h1>
      {wishlist.length === 0 ? (
        <Notice art="notebooks" title="Nothing saved yet"
          action={<Link href="/products" className="btn btn-primary">See all products</Link>}>
          Tap the heart on a product to keep it here.
        </Notice>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {wishlist.map(product => (
            <ProductCard key={product._id} product={product} wished onWishlistChange={handleWishlistChange} />
          ))}
        </div>
      )}
    </div>
  )
}
