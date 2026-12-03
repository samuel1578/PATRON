'use client'

import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

type MenuToggleProps = {
  open: boolean
  onToggle: () => void
  label: string
  controls: string
  tone: 'light' | 'dark'
  className?: string
}

/**
 * Hamburger whose three lines fold into an X while the menu is open (the
 * middle line collapses, the outer two meet and cross). The menu's own close
 * button sits exactly over it, so the X carries straight into the menu.
 */
export const MenuToggle = forwardRef<HTMLButtonElement, MenuToggleProps>(function MenuToggle(
  { open, onToggle, label, controls, tone, className },
  ref,
) {
  const line = 'absolute left-0 h-[2px] w-full rounded-full bg-current transition-[translate,rotate,opacity,scale] duration-300 ease-standard'
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className={cn(
        'relative flex size-11 items-center justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-gold',
        tone === 'dark' ? 'text-white' : 'text-navy',
        className,
      )}
    >
      <span aria-hidden="true" className="relative block h-4 w-6">
        <span className={cn(line, 'top-0', open && 'translate-y-[7px] rotate-45')} />
        <span className={cn(line, 'top-[7px]', open && 'scale-x-0 opacity-0')} />
        <span className={cn(line, 'top-[14px]', open && '-translate-y-[7px] -rotate-45')} />
      </span>
    </button>
  )
})
