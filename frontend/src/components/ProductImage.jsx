'use client'

import { useState } from 'react'
import CategoryArt from '@/components/CategoryArt'
import { categoryInfo } from '@/lib/categories'

// Fills its parent. Shows the category drawing when the photo is missing or fails to load.
export default function ProductImage({ src, category, alt = '', artClassName = 'p-[14%]' }) {
  const [failedSrc, setFailedSrc] = useState(null)

  if (!src || failedSrc === src) {
    return (
      <div className="h-full w-full" style={{ background: `radial-gradient(circle at 32% 24%, #fff, ${categoryInfo(category).tint} 72%)` }}>
        <CategoryArt category={category} className={`h-full w-full ${artClassName}`} />
      </div>
    )
  }
  return (
    <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)}
      className="h-full w-full bg-[#f3eff0] object-cover" />
  )
}
