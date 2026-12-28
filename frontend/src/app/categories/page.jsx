'use client'

import { useEffect, useState } from 'react'
import api from '@/services/api'
import CategoryTiles from '@/components/CategoryTiles'
import { useLang } from '@/context/LangContext'
import { DEFAULT_CATEGORIES } from '@/lib/categories'

function Categories() {
  const [categories, setCategories] = useState(null)
  const { t } = useLang()

  useEffect(() => {
    api.get('/categories')
      .then(r => setCategories(r.data.length ? r.data : DEFAULT_CATEGORIES))
      .catch(err => { console.error(err); setCategories(DEFAULT_CATEGORIES) })
  }, [])

  return (
    <div className="wrap py-10 lg:py-14">
      <h1 className="sign mb-8 text-3xl lg:text-5xl">{t('shopByCategory')}</h1>
      {categories ? (
        <CategoryTiles categories={categories} large />
      ) : (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="shimmer aspect-[3/4] rounded-2xl" />)}
        </div>
      )}
    </div>
  )
}

export default Categories
