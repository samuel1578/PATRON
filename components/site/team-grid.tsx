'use client'

import { useRef, type ReactNode } from 'react'
import { DURATION, STAGGER } from '@/lib/motion/tokens'
import { useSectionMotion } from '@/lib/motion/use-section-motion'

/**
 * Management team grid motion (one context for the section):
 * - cards clip-reveal from the bottom, 80 ms apart, once;
 * - each portrait's gold frame line draws round (stroke-dashoffset), once;
 * - the placeholder logo mark drifts ±12px, scrubbed with scroll.
 * Clip-path, stroke and transforms only, so the grid never shifts.
 */
export function TeamGrid({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null)

  useSectionMotion(ref, ({ gsap, EASE_STANDARD }, scope) => {
    const cards = gsap.utils.toArray<HTMLElement>('[data-team-card]', scope)
    const frames = gsap.utils.toArray<SVGRectElement>('[data-team-frame]', scope)
    const lengths = frames.map((frame) => frame.getTotalLength())

    const timeline = gsap.timeline({
      defaults: { ease: EASE_STANDARD },
      scrollTrigger: { trigger: scope, start: 'top 80%', once: true },
    })
    timeline.fromTo(
      cards,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: DURATION.reveal / 1000,
        stagger: STAGGER.items / 1000,
        clearProps: 'clipPath',
      },
      0,
    )
    timeline.fromTo(
      frames,
      { strokeDasharray: (index: number) => lengths[index] ?? 0, strokeDashoffset: (index: number) => lengths[index] ?? 0 },
      { strokeDashoffset: 0, duration: 1.2, stagger: STAGGER.items / 1000, clearProps: 'strokeDasharray,strokeDashoffset' },
      0.3,
    )

    gsap.utils.toArray<HTMLElement>('[data-team-mark]', scope).forEach((mark) => {
      gsap.fromTo(
        mark,
        { y: 12 },
        { y: -12, ease: 'none', scrollTrigger: { trigger: mark, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    })
  })

  return (
    <ul ref={ref} className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
      {children}
    </ul>
  )
}
