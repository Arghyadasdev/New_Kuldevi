'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLang } from '@/context/LangContext'
import { useStore } from '@/context/StoreContext'
import { DEFAULT_CATEGORIES, categoryInfo, slugify } from '@/lib/categories'

function Footer() {
  const { t, lang } = useLang()
  const { address, email, phone, dialNumber, whatsAppLink } = useStore()
  const pathname = usePathname()

  if (pathname?.startsWith('/admin')) return null

  const link = 'inline-flex min-h-[36px] items-center text-white/85 hover:text-marigold hover:underline underline-offset-4'
  const heading = 'mb-2 text-lg font-bold text-marigold'

  return (
    <footer className="bg-maroon-deep text-white">
      <div aria-hidden="true" className="flex h-7 bg-white">
        <span className="w-[5vw] min-w-6 bg-[#f3a9bb]" />
        <span className="w-9 bg-[repeating-linear-gradient(90deg,#aeb6c0_0_4px,#d5dae0_4px_9px)]" />
        <span className="flex-1 bg-[linear-gradient(#f6c94f_0_30%,#f2b632_30%_68%,#d3961a_68%)]" />
        <span className="w-16 bg-[linear-gradient(90deg,#f7dcae_0_72%,#23161a_72%)] [clip-path:polygon(0_0,100%_50%,0_100%)]" />
        <span className="w-[5vw]" />
      </div>
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.6fr_1.4fr]">
        <div>
          <img src="/shop/logo-192.webp" alt="" width="88" height="88" className="mb-4 h-[88px] w-[88px]" />
          <p className="text-xl font-extrabold leading-snug">Kuldevi Stationery</p>
          <p lang="kn" className="text-lg font-semibold text-white/85">ಕುಲದೇವಿ ಸ್ಟೇಷನರಿ, ಬೆಂಗಳೂರು</p>
        </div>

        <nav aria-label={t('quickLinks')}>
          <h2 className={heading}>{t('quickLinks')}</h2>
          <ul>
            <li><Link href="/products" className={link}>{t('products')}</Link></li>
            <li><Link href="/cart" className={link}>{t('cart')}</Link></li>
            <li><Link href="/my-orders" className={link}>{t('orders')}</Link></li>
            <li><Link href="/login" className={link}>{t('adminLogin')}</Link></li>
          </ul>
        </nav>

        <nav aria-label={t('categories')}>
          <h2 className={heading}>{t('categories')}</h2>
          <ul className="grid grid-cols-2 gap-x-4">
            {DEFAULT_CATEGORIES.map(cat => (
              <li key={cat}>
                <Link href={`/categories/${slugify(cat)}`} className={link}>
                  {lang === 'kn' ? categoryInfo(cat).kn : cat}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={heading}>{t('contactUs')}</h2>
          <address className="not-italic leading-relaxed text-white/85">
            <p>{address}</p>
            {dialNumber && <p><a href={`tel:+${dialNumber}`} className={link}>{phone}</a></p>}
            {dialNumber && <p><a href={whatsAppLink()} target="_blank" rel="noopener noreferrer" className={link}>WhatsApp</a></p>}
            {email && <p><a href={`mailto:${email}`} className={`${link} break-all`}>{email}</a></p>}
          </address>
        </div>
      </div>

      <div className="border-t border-white/15">
        <p className="wrap py-5 text-[15px] text-white/75">© {new Date().getFullYear()} {t('copyright')}</p>
      </div>
    </footer>
  )
}

export default Footer
