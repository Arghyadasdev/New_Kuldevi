'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { Icon } from '@/components/Icons'
import { useAuth } from '@/context/AuthContext'
import { useLang } from '@/context/LangContext'
import { useCart } from '@/context/CartContext'

const NAV_LINKS = [
  { key: 'home', path: '/' },
  { key: 'products', path: '/products' },
  { key: 'categories', path: '/categories' },
]

function SearchForm({ id, className = '' }) {
  const { t } = useLang()
  const router = useRouter()

  const handleSubmit = (e) => {
    e.preventDefault()
    const term = new FormData(e.currentTarget).get('search').trim()
    router.push(term ? `/products?search=${encodeURIComponent(term)}` : '/products')
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">{t('search')}</label>
      <input id={id} name="search" type="search" placeholder={t('searchPlaceholder')} className="field !rounded-full !border-transparent !bg-[#f4eff0] !pl-5 pr-12 focus:!border-maroon focus:!bg-white" />
      <button type="submit" aria-label={t('search')}
        className="absolute right-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded text-maroon hover:bg-maroon-tint">
        <Icon name="search" />
      </button>
    </form>
  )
}

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { isAdmin, username, logout, isCustomer, customerName, customerLogout } = useAuth()
  const { t, lang, toggle } = useLang()
  const { totalItems } = useCart()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => { setIsMenuOpen(false) }, [pathname])

  // The admin area has its own sidebar and top bar
  if (pathname?.startsWith('/admin')) return null

  const handleLogout = () => {
    if (isAdmin) logout()
    if (isCustomer) customerLogout()
    router.push('/')
  }

  const isActive = (path) => path === '/' ? pathname === '/' : pathname?.startsWith(path)
  const iconBtn = 'flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-maroon-tint hover:text-maroon'
  const menuItem = 'flex min-h-[48px] items-center rounded-full px-3 text-lg font-semibold hover:bg-maroon-tint'

  const accountLinks = isAdmin
    ? [{ href: '/admin', label: t('dashboard') }]
    : isCustomer
      ? [{ href: '/my-orders', label: t('orders') }, { href: '/wishlist', label: t('wishlist') }]
      : [{ href: '/customer-login', label: t('signIn') }, { href: '/login', label: t('adminLogin') }]

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur-md">
      <div className="wrap">
        <div className="flex h-[76px] items-center gap-3 lg:gap-6">
          <Link href="/" className="flex min-w-0 items-center lg:shrink-0 gap-2.5">
            <img src="/shop/logo-192.webp" alt="" width="48" height="48" className="h-12 w-12 shrink-0" />
            <span className="min-w-0 font-display text-lg font-extrabold sm:text-xl leading-none text-maroon">
              {lang === 'kn' ? 'ಕುಲದೇವಿ ಸ್ಟೇಷನರಿ' : 'Kuldevi Stationery'}
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center lg:flex">
            {NAV_LINKS.slice(1).map(({ key, path }) => (
              <Link key={key} href={path} aria-current={isActive(path) ? 'page' : undefined}
                className={`flex h-11 items-center rounded-full px-3 text-[17px] font-semibold hover:text-maroon ${
                  isActive(path) ? 'text-maroon underline decoration-marigold decoration-4 underline-offset-8' : ''
                }`}>
                {t(key)}
              </Link>
            ))}
          </nav>

          <SearchForm id="nav-search" className="hidden min-w-0 flex-1 md:block" />

          <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
            <button onClick={toggle} lang={lang === 'en' ? 'kn' : 'en'}
              className="hidden h-11 items-center rounded-full px-3 font-semibold hover:bg-maroon-tint hover:text-maroon sm:flex">
              {lang === 'en' ? 'ಕನ್ನಡ' : 'English'}
            </button>

            {isCustomer && (
              <Link href="/wishlist" aria-label={t('wishlist')} className={`${iconBtn} hidden lg:flex`}>
                <Icon name="heart" />
              </Link>
            )}

            {isAdmin || isCustomer ? (
              <>
                <Link href={isAdmin ? '/admin' : '/my-orders'}
                  className="hidden h-11 max-w-[160px] items-center gap-2 rounded-full px-3 font-semibold hover:bg-maroon-tint hover:text-maroon lg:flex">
                  <Icon name="user" className="h-5 w-5 shrink-0" />
                  <span className="truncate">{isAdmin ? username : customerName}</span>
                </Link>
                <button onClick={handleLogout}
                  className="hidden h-11 items-center rounded-full px-3 font-semibold text-ink-soft hover:bg-maroon-tint hover:text-maroon lg:flex">
                  {t('logout')}
                </button>
              </>
            ) : (
              <Link href="/customer-login"
                className="hidden h-11 items-center gap-2 whitespace-nowrap rounded-full px-3 font-semibold hover:bg-maroon-tint hover:text-maroon lg:flex">
                <Icon name="user" /> {t('signIn')}
              </Link>
            )}

            <Link href="/cart" aria-label={`${t('cart')}: ${totalItems}`}
              className="flex h-11 items-center gap-2 rounded-full bg-maroon px-4 font-bold text-white hover:bg-maroon-deep">
              <Icon name="cart" />
              <span className="tabular-nums">{totalItems}</span>
            </Link>

            <button onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Menu" aria-expanded={isMenuOpen}
              aria-controls="mobile-menu" className={`${iconBtn} lg:hidden`}>
              <Icon name={isMenuOpen ? 'close' : 'menu'} className="h-6 w-6" />
            </button>
          </div>
        </div>

        <SearchForm id="nav-search-mobile" className="pb-3 md:hidden" />

        {isMenuOpen && (
          <nav id="mobile-menu" aria-label="Menu" className="border-t border-line py-2 lg:hidden">
            {[...NAV_LINKS.map(l => ({ href: l.path, label: t(l.key) })), ...accountLinks].map(({ href, label }) => (
              <Link key={href} href={href} className={`${menuItem} ${isActive(href) ? 'text-maroon' : ''}`}>
                {label}
              </Link>
            ))}
            <button onClick={toggle} lang={lang === 'en' ? 'kn' : 'en'} className={`${menuItem} w-full sm:hidden`}>
              {lang === 'en' ? 'ಕನ್ನಡದಲ್ಲಿ ನೋಡಿ' : 'View in English'}
            </button>
            {(isAdmin || isCustomer) && (
              <button onClick={handleLogout} className={`${menuItem} w-full text-ink-soft`}>{t('logout')}</button>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}

export default Navbar
