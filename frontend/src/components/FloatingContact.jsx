'use client'

import { usePathname } from 'next/navigation'
import { WhatsAppIcon } from '@/components/Icons'
import { useStore } from '@/context/StoreContext'

export default function FloatingContact() {
  const pathname = usePathname()
  const { whatsAppLink } = useStore()
  const href = whatsAppLink()

  if (pathname?.startsWith('/admin') || !href) return null

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
      className="fixed bottom-4 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#128c4b] text-white shadow-lg hover:bg-[#0e6f3b]">
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  )
}
