'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

type SlideThroughProps = {
  children: ReactNode
  className?: string
  as?: 'div' | 'li'
  /** Side it slides in from; it leaves towards the other side. */
  from?: 'left' | 'right'
  /** Delay for the slide in, in ms (use `staggerDelay()` for lists). */
  delay?: number
}

/** Share of the element (or of the viewport, for tall elements) that must show before it slides in. */
const IN_AT = 0.4

/**
 * Two-way slide (see docs/ANIMATION-PLAN.md): slides in from `from` when it
 * comes into view, slides out to the opposite side as it leaves, and resets
 * (without animating) once fully off-screen, so every entry, scrolling up or
 * down, comes from the same side.
 *
 * States (`data-slide`): none = final state (server render, no JS, reduced
 * motion), `reset` = hidden on the entry side, `in`, `out` = hidden on the
 * exit side. The hidden states only exist inside the motion media query in
 * app/globals.css. The parent should clip horizontal overflow.
 */
export function SlideThrough({ children, className, as: Tag = 'div', from = 'left', delay = 0 }: SlideThroughProps) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        const viewport = entry.rootBounds?.height ?? window.innerHeight
        const shown = Math.max(entry.intersectionRatio, entry.intersectionRect.height / Math.max(viewport, 1))
        if (!entry.isIntersecting) element.dataset.slide = 'reset'
        else if (shown >= IN_AT) element.dataset.slide = 'in'
        else if (element.dataset.slide === 'in') element.dataset.slide = 'out'
        else element.dataset.slide = 'reset'
      },
      { threshold: [0, 0.05, IN_AT, 0.6] },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const style = {
    '--slide-dir': from === 'left' ? -1 : 1,
    ...(delay > 0 ? { '--slide-delay': `${delay}ms` } : {}),
  } as CSSProperties

  return (
    <Tag ref={ref} className={cn(className)} style={style}>
      {children}
    </Tag>
  )
}
