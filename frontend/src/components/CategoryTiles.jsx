'use client'

import Link from 'next/link'
import CategoryArt from '@/components/CategoryArt'
import { useLang } from '@/context/LangContext'
import { categoryInfo, slugify } from '@/lib/categories'

// Each category is a school notebook: coloured cover, dark spine, white name label.
export default function CategoryTiles({ categories, large = false }) {
  const { lang } = useLang()

  return (
    <ul className={`grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 lg:gap-x-7 ${large ? 'lg:gap-y-10' : 'lg:grid-cols-6'}`}>
      {categories.map(cat => {
        const info = categoryInfo(cat)
        return (
          <li key={cat} className="min-w-0">
            <Link href={`/categories/${slugify(cat)}`} className="block">
              <span className="notebook">
                <span className="notebook-cover flex flex-col py-[9%] pl-[17%] pr-[9%]" style={{ backgroundColor: info.bg }}>
                <span className={`flex flex-col rounded-md bg-white shadow-sm px-2.5 pb-2.5 pt-2 text-ink ${large ? 'sm:px-4 sm:pb-4 sm:pt-3' : ''}`}>
                  <span className={`flex min-h-[2.4em] items-end border-b border-[#a9cbe6] pb-1 font-bold leading-[1.15] ${large ? 'text-lg sm:text-2xl' : 'text-[17px]'}`}>
                    {lang === 'kn' && info.kn ? info.kn : cat}
                  </span>
                  {large && lang === 'en' && info.desc
                    ? <span className="hidden border-b border-[#a9cbe6] py-1.5 text-base sm:block">{info.desc}</span>
                    : <span className="mt-2.5 border-b border-[#a9cbe6]" />}
                </span>
                <CategoryArt category={cat} className="mt-[8%] min-h-0 w-full flex-1" />
                </span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
