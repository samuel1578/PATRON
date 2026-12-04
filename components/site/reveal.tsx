'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * One-shot reveal on enter (plan §5).
 * - `rise`: opacity + 8px translate.
 * - `clip`: clip-path wipe upwards (bottom → top).
 * - `clip-left`: clip-path wipe from the left edge.
 * - `draw`: no change to the wrapper; descendant `.draw-path` (SVG with
 *   pathLength="1"), `.draw-x` and `.draw-y` elements draw themselves in.
 *
 * Hidden states live in CSS and only apply when scripting is on and the user
 * has not asked for reduced motion, so no-JS and reduced-motion visitors get
 * the final state immediately.
 */
export type RevealVariant = 'rise' | 'clip' | 'clip-left' | 'draw'

type RevealProps = {
  children: ReactNode
  className?: string
  /** Wrapper element; use 'li' inside lists. */
  as?: 'div' | 'li' | 'ul'
  variant?: RevealVariant
  /** Delay in ms; use `staggerDelay()` from lib/motion/tokens for lists. */
  delay?: number
  /** Fraction of the element visible before revealing. */
  threshold?: number
}

export function Reveal({ children, className, as: Tag = 'div', variant = 'rise', delay = 0, threshold = 0.15 }: RevealProps) {
  const ref = useRef<HTMLDivElement & HTMLLIElement & HTMLUListElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          element.dataset.revealed = ''
          observer.disconnect()
        }
      },
      { threshold },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [threshold])

  const style: CSSProperties | undefined = delay > 0 ? { transitionDelay: `${delay}ms` } : undefined

  return (
    <Tag ref={ref} data-reveal={variant} className={cn(className)} style={style}>
      {children}
    </Tag>
  )
}
