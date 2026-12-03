'use client'

import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '@/lib/motion/use-reduced-motion'
import { cn } from '@/lib/utils'

type ScrollDotsProps = {
  /** Id of the horizontal scroll-snap container this pages. */
  targetId: string
  /** Number of items and how many one page shows. */
  total: number
  perPage: number
  /** Accessible name of the dot group. */
  label: string
  /** Accessible name of each dot: `{from}`, `{to}` and `{total}` are filled in (a string, so server components can pass it). */
  pageLabel: string
  className?: string
}

/**
 * Pagination dots for a CSS scroll-snap swiper whose pages are one container
 * width wide. Scrolling (swipe, trackpad, keyboard) moves the active dot;
 * a dot scrolls to its page. The swiper itself works without this script.
 */
export function ScrollDots({ targetId, total, perPage, label, pageLabel, className }: ScrollDotsProps) {
  const [page, setPage] = useState(0)
  const pages = Math.ceil(total / Math.max(perPage, 1))
  const labelFor = (index: number) =>
    pageLabel
      .replace('{from}', String(index * perPage + 1))
      .replace('{to}', String(Math.min((index + 1) * perPage, total)))
      .replace('{total}', String(total))

  useEffect(() => {
    const scroller = document.getElementById(targetId)
    if (!scroller) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setPage(Math.round(scroller.scrollLeft / Math.max(scroller.clientWidth, 1))))
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [targetId])

  const goTo = (target: number) => {
    const scroller = document.getElementById(targetId)
    scroller?.scrollTo({ left: target * scroller.clientWidth, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <div role="group" aria-label={label} className={cn('flex justify-center', className)}>
      {Array.from({ length: pages }, (_, index) => (
        <button
          key={index}
          type="button"
          aria-label={labelFor(index)}
          aria-current={index === page ? 'true' : undefined}
          onClick={() => goTo(index)}
          className="flex size-11 items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <span
            aria-hidden="true"
            className={cn(
              'block h-2 transition-[width,background-color] duration-[var(--duration-ui)] ease-standard',
              index === page ? 'w-6 bg-gold' : 'w-2 bg-navy/25',
            )}
          />
        </button>
      ))}
    </div>
  )
}
