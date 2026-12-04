'use client'

import { useRef } from 'react'
import { useSectionMotion } from '@/lib/motion/use-section-motion'
import { cn } from '@/lib/utils'

type CommitmentWallProps = {
  items: readonly string[]
}

/** End blocks of each course; odd courses start with a half block, giving a running bond. */
const BOND = [
  { lead: null, tail: 'w-10 md:w-24' },
  { lead: 'w-6 md:w-12', tail: 'w-4 md:w-12' },
] as const

/**
 * "Our Commitment" as courses of a block wall: one item per course, white
 * blocks on a mortar ground, alternate courses offset like a running bond
 * (each course carries its own mortar), and a gold coping on top (the
 * finished line, as in the logo's roof).
 *
 * Reading order stays top-down. The wall is laid bottom-up, tied to scroll:
 * each course grows up from its bed (scaleY from the bottom edge) and fades
 * in, the coping last. Reduced motion / no JS: the finished wall.
 */
export function CommitmentWall({ items }: CommitmentWallProps) {
  const ref = useRef<HTMLDivElement>(null)

  useSectionMotion(ref, ({ gsap }, scope) => {
    // DOM order is coping, then courses top-down; lay them bottom-up.
    const courses = gsap.utils.toArray<HTMLElement>('[data-course]', scope).reverse()
    gsap.fromTo(
      courses,
      { scaleY: 0, opacity: 0, transformOrigin: '50% 100%' },
      {
        scaleY: 1,
        opacity: 1,
        ease: 'none',
        stagger: 0.6,
        scrollTrigger: { trigger: scope, start: 'top 80%', end: 'center 55%', scrub: true },
      },
    )
  })

  return (
    <div ref={ref}>
      <div aria-hidden="true" data-course="" className="h-1.5 bg-gold" />
      <ul className="flex flex-col">
        {items.map((item, index) => {
          const bond = BOND[index % 2] ?? BOND[0]
          return (
            <li key={item} data-course="" className="flex gap-1.5 bg-navy/15 px-1.5 pt-1.5 last:pb-1.5">
              {bond.lead ? <span aria-hidden="true" className={cn('shrink-0 bg-background', bond.lead)} /> : null}
              <span
                aria-hidden="true"
                className="font-expanded flex w-14 shrink-0 items-center justify-center bg-background text-sm font-bold tabular-nums text-navy/60 md:w-20"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex min-h-16 flex-1 items-center bg-background px-4 py-4 font-heading text-lg font-semibold leading-snug text-navy md:min-h-20 md:px-6 md:text-2xl">
                {item}
              </span>
              <span aria-hidden="true" className={cn('shrink-0 bg-background', bond.tail)} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
