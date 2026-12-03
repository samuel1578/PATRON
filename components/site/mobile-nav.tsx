'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef } from 'react'
import { MenuModal } from '@/components/site/menu/menu-modal'
import { MenuToggle } from '@/components/site/menu/menu-toggle'
import { useMenuState } from '@/components/site/menu/use-menu-state'
import { menuContent } from '@/lib/content/site'

type MobileNavProps = {
  tone: 'light' | 'dark'
}

/**
 * Mobile navigation (below md): the hamburger in the header and the
 * full-screen menu it opens. See components/site/menu/ for the parts.
 */
export function MobileNav({ tone }: MobileNavProps) {
  const pathname = usePathname()
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const { state, origin, close, toggle } = useMenuState({ trigger, dialog, initialFocus: closeButton })

  // Leaving the page by other means (back button) closes the menu.
  const lastPath = useRef(pathname)
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    close()
  }, [pathname, close])

  const isOpen = state === 'enter' || state === 'open'

  return (
    <>
      <MenuToggle
        ref={trigger}
        open={state !== 'closed'}
        onToggle={toggle}
        label={isOpen ? menuContent.closeLabel : menuContent.openLabel}
        controls={id}
        tone={tone}
        className="md:hidden"
      />
      <MenuModal id={id} state={state} origin={origin} pathname={pathname} onClose={close} dialogRef={dialog} closeRef={closeButton} />
    </>
  )
}
