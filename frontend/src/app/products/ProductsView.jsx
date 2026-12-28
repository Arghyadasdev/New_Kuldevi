'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import Notice from '@/components/Notice'
import ProductCard, { ProductGridSkeleton } from '@/components/ProductCard'
import api from '@/services/api'
import { useLang } from '@/context/LangContext'
import { DEFAULT_CATEGORIES, categoryInfo, slugify } from '@/lib/categories'

function ProductsView() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)

  const searchParams = useSearchParams()
  const router = useRouter()
  const { t, lang } = useLang()

  // The category comes from /categories/[category] or from ?category=
  const { category: routeCategory } = useParams()
  const activeCategory = routeCategory || searchParams.get('category')
  const search = searchParams.get('search') || ''
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const sort = searchParams.get('sort') || 'newest'

  useEffect(() => {
    let cancelled = false
    const fetchData = async () => {
      setStatus('loading')
      try {
        const { data: cats } = await api.get('/categories')
        const params = new URLSearchParams()
        if (activeCategory) {
          // URLs carry a slug; the API matches the stored category name
          const name = [...cats, ...DEFAULT_CATEGORIES].find(c => slugify(c) === slugify(activeCategory))
          params.set('category', name || activeCategory)
        }
        if (search) params.set('search', search)
        if (minPrice) params.set('minPrice', minPrice)
        if (maxPrice) params.set('maxPrice', maxPrice)
        params.set('sort', sort)
        const { data } = await api.get(`/products?${params}`)
        if (cancelled) return
        setCategories(cats)
        setProducts(data)
        setStatus('ready')
      } catch (error) {
        console.error('Error fetching data:', error)
        if (!cancelled) setStatus('error')
      }
    }
    fetchData()
    return () => { cancelled = true }
  }, [activeCategory, search, minPrice, maxPrice, sort, attempt])

  const navigate = (changes) => {
    const next = new URLSearchParams(searchParams)
    if (activeCategory) next.set('category', activeCategory)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    const qs = next.toString()
    router.push(qs ? `/products?${qs}` : '/products')
  }

  const handlePriceFilter = (e) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    navigate({ minPrice: fd.get('minPrice'), maxPrice: fd.get('maxPrice') })
  }

  const list = categories.length > 0 ? categories : DEFAULT_CATEGORIES
  const label = (cat) => (lang === 'kn' && categoryInfo(cat).kn) || cat
  const activeName = activeCategory
    ? label(list.find(c => slugify(c) === slugify(activeCategory)) || activeCategory.replace(/-/g, ' '))
    : null
  const hasFilters = activeCategory || search || minPrice || maxPrice

  const chip = (active) => `flex min-h-[44px] shrink-0 items-center rounded-2xl px-3.5 text-left text-[17px] font-semibold lg:w-full ${
    active ? 'bg-maroon text-white' : 'bg-maroon-tint hover:text-maroon lg:bg-transparent lg:hover:bg-maroon-tint'
  }`

  return (
    <div className="wrap py-8 lg:py-12">
      <h1 className="sign text-3xl first-letter:uppercase lg:text-5xl">{activeName || t('products')}</h1>
      {search && <p className="mt-2 text-lg text-ink-soft">Results for “{search}”</p>}

      <div className="mt-6 lg:mt-8 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
        <aside>
          <nav aria-label={t('categories')}
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:block lg:space-y-1 lg:overflow-visible lg:p-0">
            <button onClick={() => navigate({ category: null })} aria-pressed={!activeCategory} className={chip(!activeCategory)}>
              {lang === 'kn' ? 'ಎಲ್ಲ ಉತ್ಪನ್ನಗಳು' : 'All products'}
            </button>
            {list.map(cat => {
              const active = !!activeCategory && slugify(cat) === slugify(activeCategory)
              return (
                <button key={cat} onClick={() => navigate({ category: slugify(cat) })} aria-pressed={active} className={chip(active)}>
                  {label(cat)}
                </button>
              )
            })}
          </nav>

          <form key={`${minPrice}-${maxPrice}`} onSubmit={handlePriceFilter}
            className="mt-4 flex items-end gap-2 lg:mt-8 lg:grid lg:grid-cols-2 lg:border-t lg:border-line lg:pt-6">
            <div className="min-w-0 flex-1">
              <label htmlFor="min-price" className="field-label">Min ₹</label>
              <input id="min-price" name="minPrice" type="number" min="0" inputMode="numeric" defaultValue={minPrice} className="field" />
            </div>
            <div className="min-w-0 flex-1">
              <label htmlFor="max-price" className="field-label">Max ₹</label>
              <input id="max-price" name="maxPrice" type="number" min="0" inputMode="numeric" defaultValue={maxPrice} className="field" />
            </div>
            <button type="submit" className="btn btn-line lg:col-span-2">Set price</button>
          </form>
        </aside>

        <div className="mt-6 min-w-0 lg:mt-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-[17px] text-ink-soft">
              {status === 'ready' && `${products.length} product${products.length !== 1 ? 's' : ''}`}
              {hasFilters && (
                <button onClick={() => router.push('/products')} className="link ml-3 min-h-[44px]">Clear filters</button>
              )}
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="font-semibold">Sort</label>
              <select id="sort" value={sort} onChange={(e) => navigate({ sort: e.target.value })} className="field !w-auto">
                <option value="newest">Newest first</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
              </select>
            </div>
          </div>

          {status === 'error' ? (
            <Notice art={activeCategory} title="Products did not load"
              action={<button onClick={() => setAttempt(a => a + 1)} className="btn btn-primary">Try again</button>}>
              Check your connection and try again.
            </Notice>
          ) : status === 'ready' && products.length === 0 ? (
            <Notice art={activeCategory} title="No products found"
              action={hasFilters && <button onClick={() => router.push('/products')} className="btn btn-primary">See all products</button>}>
              Try another word, category or price.
            </Notice>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:gap-5 xl:grid-cols-4">
              {status === 'loading'
                ? <ProductGridSkeleton />
                : products.map(product => <ProductCard key={product._id} product={product} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductsView
