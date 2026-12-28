'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import api from '@/services/api'
import CategoryArt from '@/components/CategoryArt'
import CategoryTiles from '@/components/CategoryTiles'
import HeroArt from '@/components/HeroArt'
import { Icon, WhatsAppIcon } from '@/components/Icons'
import Notice from '@/components/Notice'
import ProductCard, { ProductGridSkeleton } from '@/components/ProductCard'
import { useLang } from '@/context/LangContext'
import { useStore } from '@/context/StoreContext'
import { DEFAULT_CATEGORIES, categoryInfo } from '@/lib/categories'

// Panel layout for the services mosaic
const SERVICES = [
  { key: 'customPrinting', art: 'Notebooks', panel: 'bg-[#2456d6] text-white sm:col-span-2 lg:row-span-2', size: 'text-4xl lg:text-6xl', drawing: 'h-[56%] w-[80%] lg:h-[66%]' },
  { key: 'bulkOrders', art: 'Desk Accessories', panel: 'bg-marigold sm:col-span-2', size: 'text-3xl lg:text-4xl', drawing: 'h-[88%] w-[46%]' },
  { key: 'fastDelivery', art: '', panel: 'bg-[#ff93b4]', size: 'text-2xl lg:text-3xl', drawing: 'h-[52%] w-[70%]' },
  { key: 'premiumQuality', desc: 'qualityDesc', art: 'Pens', panel: 'bg-[#bfeae4]', size: 'text-2xl lg:text-3xl', drawing: 'h-[52%] w-[70%]' },
]

function ShopPhoto({ name, alt, className, sizes }) {
  return (
    <img src={`/shop/${name}-1600.webp`} srcSet={`/shop/${name}-800.webp 800w, /shop/${name}-1600.webp 1600w`}
      sizes={sizes} alt={alt} width="1600" height="1200" loading="lazy"
      className={className} />
  )
}

function Home() {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading')
  const [category, setCategory] = useState('')
  const { t, lang } = useLang()
  const { address, email, phone, dialNumber, whatsAppLink } = useStore()

  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    api.get(`/products?limit=8${category ? `&category=${encodeURIComponent(category)}` : ''}`)
      .then(r => { if (!cancelled) { setProducts(r.data); setStatus('ready') } })
      .catch(err => { console.error(err); if (!cancelled) setStatus('error') })
    return () => { cancelled = true }
  }, [category, attempt])

  // Feeds the hero drawing's depth effect; -1 to 1 from the section centre
  const handlePointer = (e) => {
    if (e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', (((e.clientX - box.left) / box.width) * 2 - 1).toFixed(3))
    e.currentTarget.style.setProperty('--my', (((e.clientY - box.top) / box.height) * 2 - 1).toFixed(3))
  }

  const handleMessage = (e) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const text = `Hi! I'm ${fd.get('name')} (${fd.get('email')}).\n\n${fd.get('message')}`
    window.open(whatsAppLink(text), '_blank', 'noopener')
  }

  return (
    <>
      <section onPointerMove={handlePointer} className="desk overflow-hidden text-white">
        <div className="wrap grid grid-cols-1 items-center pt-10 lg:min-h-[620px] lg:grid-cols-[1.1fr_1fr] lg:pt-4">
          <div className="lg:py-10">
            <h1 className="sign text-[clamp(2.9rem,6.3vw,5.9rem)] [&:lang(kn)]:text-[clamp(2.4rem,4.8vw,4.5rem)]">{t('heroTitle')}</h1>
            <p className="mt-6 max-w-[36ch] text-xl leading-relaxed text-white/90">{t('shopSub')}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/products" className="btn btn-accent !min-h-[58px] !px-8 text-lg">{t('startBrowsing')}</Link>
              {dialNumber && (
                <a href={whatsAppLink()} target="_blank" rel="noopener noreferrer"
                  className="btn !min-h-[58px] bg-white/15 !px-7 text-lg text-white hover:bg-white hover:text-maroon">
                  <WhatsAppIcon /> {t('orderWhatsApp')}
                </a>
              )}
            </div>
          </div>
          <HeroArt className="mx-auto mt-8 w-full max-w-[440px] lg:mt-0 lg:max-w-none" />
        </div>
      </section>

      {/* Notebooks stand across the edge of the desk */}
      <section className="bg-[linear-gradient(theme(colors.maroon.DEFAULT)_58%,#fff_58%)] pb-14 pt-10 lg:pb-20 lg:pt-6">
        <div className="wrap">
          <h2 className="sign mb-7 text-3xl text-white lg:text-4xl">{t('shopByCategory')}</h2>
          <CategoryTiles categories={DEFAULT_CATEGORIES} />
        </div>
      </section>

      <section id="products" className="bg-[linear-gradient(#fff,#faf3f0_30%)] pb-16 lg:pb-24">
        <div className="wrap">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 className="sign text-4xl lg:text-6xl">{t('newInShop')}</h2>
          <Link href="/products" className="link text-lg">{t('viewAllProducts')}</Link>
        </div>
        <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {['', ...DEFAULT_CATEGORIES].map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} aria-pressed={category === cat}
              className={`min-h-[44px] shrink-0 rounded-full px-5 font-semibold transition-colors ${
                category === cat ? 'bg-ink text-white' : 'bg-white shadow-[inset_0_0_0_1px_#e4dcde] hover:bg-maroon-tint hover:text-maroon'
              }`}>
              {cat ? (lang === 'kn' ? categoryInfo(cat).kn : cat) : (lang === 'kn' ? 'ಎಲ್ಲ' : 'All')}
            </button>
          ))}
        </div>
        {status === 'error' ? (
          <Notice art="" title="Products did not load"
            action={<button onClick={() => setAttempt(a => a + 1)} className="btn btn-primary">Try again</button>}>
            Check your connection and try again.
          </Notice>
        ) : status === 'ready' && products.length === 0 ? (
          <Notice art={category} title="No products yet">New stock will appear here.</Notice>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {status === 'loading'
              ? <ProductGridSkeleton />
              : products.map(product => <ProductCard key={product._id} product={product} />)}
          </div>
        )}
        </div>
      </section>

      <section className="desk py-16 text-white lg:py-24">
        <div className="wrap">
          <h2 className="sign mb-14 text-4xl lg:text-6xl">{t('visitStore')}</h2>
          <div className="grid gap-10 sm:grid-cols-3 sm:gap-6 lg:gap-10">
            {[
              ['shelves', 'Shelves and counter stacked with pens, colours and boxes', '-rotate-2'],
              ['wall', 'Wall display of pens, stickers and craft items', 'rotate-1 sm:translate-y-5'],
              ['books', 'Book rack at the shop entrance', '-rotate-1'],
            ].map(([name, alt, tilt]) => (
              <div key={name} className={`print transition-transform duration-300 hover:rotate-0 ${tilt}`}>
                <ShopPhoto name={name} alt={alt} sizes="(min-width: 640px) 33vw, 100vw" className="aspect-[4/3] w-full object-cover sm:aspect-[4/5]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="wrap py-16 lg:py-24">
        <h2 className="sign max-w-[16ch] text-4xl lg:text-6xl">{t('servicesTitle')}</h2>
        <p className="mb-9 mt-4 max-w-[60ch] text-lg leading-relaxed text-ink-soft">{t('aboutShort')}</p>
        <div className="grid auto-rows-[260px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ key, desc, art, panel, size, drawing }) => (
            <div key={key} className={`group relative overflow-hidden rounded-3xl p-6 lg:p-8 ${panel}`}>
              <h3 className={`font-extrabold leading-[1.05] tracking-tight [&:lang(kn)]:leading-tight ${size}`}>{t(key)}</h3>
              <p className="mt-2 max-w-[24ch] text-lg leading-snug">{t(desc || `${key}Desc`)}</p>
              <CategoryArt category={art} align="xMaxYMax"
                className={`absolute bottom-0 right-3 transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-105 ${drawing}`} />
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="wrap pb-16 lg:pb-24">
        <div className="airmail">
          <div className="grid grid-cols-1 gap-8 rounded-2xl bg-white p-5 sm:p-8 lg:grid-cols-2 lg:gap-0 lg:p-12">
            <div className="lg:border-r lg:border-line lg:pr-12">
              <h2 className="sign text-4xl lg:text-5xl">{t('contactTitle')}</h2>
              <p className="mt-4 max-w-[44ch] text-lg text-ink-soft">{t('contactSub')}</p>
              <address className="mt-6 text-lg not-italic">
                <p className="flex min-h-[48px] items-center gap-3 border-b border-line"><Icon name="pin" className="h-5 w-5 shrink-0 text-maroon" />{address}</p>
                {dialNumber && (
                  <p className="flex min-h-[48px] items-center gap-3 border-b border-line">
                    <Icon name="phone" className="h-5 w-5 shrink-0 text-maroon" />
                    <a href={`tel:+${dialNumber}`} className="link">{phone}</a>
                  </p>
                )}
                {email && (
                  <p className="flex min-h-[48px] items-center gap-3 border-b border-line">
                    <Icon name="mail" className="h-5 w-5 shrink-0 text-maroon" />
                    <a href={`mailto:${email}`} className="link break-all">{email}</a>
                  </p>
                )}
              </address>
            </div>

            <div className="lg:pl-12">
              {dialNumber ? (
                <form onSubmit={handleMessage} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="field-label">Name</label>
                      <input id="contact-name" name="name" autoComplete="name" required className="field" />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="field-label">Email</label>
                      <input id="contact-email" name="email" type="email" autoComplete="email" required className="field" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="field-label">Message</label>
                    <textarea id="contact-message" name="message" rows={4} required className="field" />
                  </div>
                  <button type="submit" className="btn btn-primary w-full sm:w-auto"><WhatsAppIcon /> Send on WhatsApp</button>
                </form>
              ) : (
                <ShopPhoto name="counter" sizes="(min-width: 1024px) 45vw, 100vw" alt="Front counter of the shop"
                  className="aspect-[16/10] w-full rounded-sm object-cover" />
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Home
