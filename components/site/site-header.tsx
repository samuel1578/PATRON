'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PhoneIcon } from '@/components/icons'
import { useEffect, useState } from 'react'
import { MobileNav } from '@/components/site/mobile-nav'
import { Button } from '@/components/ui/button'
import { brand, contact, navItems } from '@/lib/content/site'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isTransparent = isHome && !scrolled
  const tone = isTransparent ? 'dark' : 'light'

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 h-16 transition-[background-color,box-shadow] duration-300 md:h-20',
        isTransparent ? 'bg-transparent' : 'bg-background shadow-md',
      )}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
        <Link href="/" className="flex shrink-0 items-center rounded-sm">
          <Image
            src={isTransparent ? brand.logos.fullReverse : brand.logos.full}
            alt={brand.logoAlt}
            width={1230}
            height={716}
            priority
            className="h-10 w-auto md:h-12"
          />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-6 lg:gap-8">
            {navItems.map((item) => {
              const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    // A pointer click (detail > 0; keyboard Enter is 0) drops focus
                    // from the link. Otherwise the link keeps focus after the client
                    // navigation, and Chrome turns on :focus-visible (the outline
                    // box) at the next key press, e.g. Space or arrows to scroll.
                    onClick={(event) => {
                      if (event.detail > 0) event.currentTarget.blur()
                    }}
                    className={cn(
                      // Active = gold underline only. The outline is for keyboard
                      // focus alone (:focus-visible), never for :focus or :active.
                      'rounded-sm font-sketch text-base font-bold tracking-wide underline-offset-8 outline-none transition-colors hover:underline hover:decoration-gold hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-4',
                      tone === 'dark' ? 'focus-visible:outline-white' : 'focus-visible:outline-navy',
                      tone === 'dark' ? 'text-white' : 'text-navy',
                      isActive && 'underline decoration-gold decoration-2',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={contact.phoneHref}
            className={cn(
              'hidden items-center gap-2 text-sm font-semibold lg:inline-flex',
              tone === 'dark' ? 'text-white' : 'text-navy',
            )}
          >
            <PhoneIcon className="size-4" aria-hidden="true" />
            {contact.phoneDisplay}
          </a>
          <Button
            render={<Link href="/contact" />} nativeButton={false}
            className="btn-art-primary hidden h-10 bg-gold px-5 font-semibold text-navy hover:bg-gold/90 md:inline-flex"
          >
            Get a Quote
          </Button>
          <MobileNav tone={tone} />
        </div>
      </div>
    </header>
  )
}
