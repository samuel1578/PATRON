'use client'

import { WhatsAppIcon } from '@/components/icons'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { contact } from '@/lib/content/site'
import { cn } from '@/lib/utils'

export function WhatsAppButton() {
  const pathname = usePathname()
  const [hiddenByForm, setHiddenByForm] = useState(false)

  useEffect(() => {
    const form = document.getElementById('quote-form')
    if (!form) {
      setHiddenByForm(false)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setHiddenByForm(entry.isIntersecting), {
      threshold: 0.05,
    })
    observer.observe(form)
    return () => observer.disconnect()
  }, [pathname])

  return (
    <a
      href={contact.whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with PATRON on WhatsApp"
      className={cn(
        'fixed bottom-4 right-4 z-40 flex size-14 items-center justify-center bg-navy text-white shadow-lg ring-2 ring-gold transition-opacity md:hidden',
        hiddenByForm && 'pointer-events-none opacity-0',
      )}
    >
      <WhatsAppIcon className="size-6" aria-hidden="true" />
    </a>
  )
}
