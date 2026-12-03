'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ExternalIcon, FolderIcon, LogoutIcon, StarIcon, TagIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { endAdminSession } from '@/lib/admin/session'
import { brand } from '@/lib/content/site'
import { cn } from '@/lib/utils'

const navigationItems = [
  { label: 'Projects', href: '/admin', icon: FolderIcon },
  { label: 'Categories', href: '/admin/categories', icon: TagIcon },
  { label: 'Featured on Home', href: '/admin/featured', icon: StarIcon },
] as const

function isNavigationActive(pathname: string, href: string): boolean {
  if (href === '/admin') return pathname === '/admin' || pathname.startsWith('/admin/projects')
  return pathname.startsWith(href)
}

export function AdminShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname()
  const router = useRouter()

  function handleSignOut() {
    endAdminSession()
    router.replace('/admin/login')
  }

  return (
    <div className="flex min-h-svh flex-col md:flex-row">
      <aside className="bg-navy text-white md:sticky md:top-0 md:h-svh md:w-64 md:shrink-0">
        <div className="flex flex-col gap-6 p-6">
          <Image
            src={brand.logos.markReverse}
            alt="PATRON Construction Company Ltd. logo"
            width={787}
            height={414}
            className="h-10 w-auto self-start object-contain"
          />
          <nav aria-label="Admin">
            <ul className="flex flex-col gap-1">
              {navigationItems.map((item) => {
                const Icon = item.icon
                const isActive = isNavigationActive(pathname, item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 text-sm font-semibold transition-colors',
                        isActive ? 'bg-white/10 text-gold' : 'text-white/80 hover:bg-white/5 hover:text-white',
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
              <li>
                <Link
                  href="/"
                  className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                >
                  <ExternalIcon className="size-4" aria-hidden="true" />
                  View website
                </Link>
              </li>
            </ul>
          </nav>
          <Button
            type="button"
            variant="ghost"
            onClick={handleSignOut}
            className="justify-start gap-3 px-3 text-white/80 hover:bg-white/5 hover:text-white"
          >
            <LogoutIcon className="size-4" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div role="status" className="bg-gold px-4 py-2 text-center text-sm font-semibold text-navy md:px-10">
          Demo mode — changes are not saved.
        </div>
        <main id="admin-main" className="flex-1 px-4 py-8 md:px-10 md:py-12">
          {children}
        </main>
      </div>
    </div>
  )
}
