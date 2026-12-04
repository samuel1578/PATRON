'use client'

import { useRef, type ReactNode } from 'react'
import { DURATION, STAGGER } from '@/lib/motion/tokens'
import { releaseHold, useSectionMotion } from '@/lib/motion/use-section-motion'

const FONT_WAIT_MS = 800

/**
 * Load-in for the inner-page header (components/site/page-header.tsx):
 * - H1 visual lines rise out of a clip, 60 ms apart (SplitText line masks,
 *   reverted when done so the title reflows normally on resize).
 * - The gold setting-out line under the tagline draws from the left.
 * - The tagline's letter-spacing settles from 0.3em to its final 0.18em.
 *
 * The server markup is the final state. The title, tagline and line carry
 * `data-motion-hold` so they are not seen jumping back to a start state
 * after hydration; the hold ends as soon as GSAP has set the start states,
 * or after 1.5 s by CSS if scripts never run.
 */
export function PageHeaderMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useSectionMotion(ref, ({ gsap, EASE_STANDARD }, scope, context) => {
    let cancelled = false

    const fontsReady = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((resolve) => window.setTimeout(resolve, FONT_WAIT_MS)),
    ])

    void Promise.all([fontsReady, import('gsap/SplitText')]).then(([, { SplitText }]) => {
      if (cancelled) return
      gsap.registerPlugin(SplitText)

      context.add(() => {
        const title = scope.querySelector<HTMLElement>('[data-header-title]')
        const tagline = scope.querySelector<HTMLElement>('[data-header-tagline]')
        const line = scope.querySelector<HTMLElement>('[data-header-line]')
        const timeline = gsap.timeline({ defaults: { ease: EASE_STANDARD } })

        if (title) {
          // aria 'auto': the H1 keeps its full text as its accessible name.
          const split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'header-line' })
          timeline.from(
            split.lines,
            { yPercent: 105, duration: DURATION.heroMin / 1000, stagger: STAGGER.lines / 1000, onComplete: () => split.revert() },
            0,
          )
        }

        if (line) {
          timeline.from(line, { scaleX: 0, transformOrigin: 'left center', duration: 0.8 }, 0.35)
        }

        // Letter-spacing is the one non-transform property here (by spec). It
        // only runs when the tagline is a single line at its final spacing;
        // `nowrap` holds it on that line while wider, so its height never
        // changes and nothing below moves (no layout shift).
        if (tagline && tagline.getClientRects().length > 0) {
          const lineHeight = parseFloat(getComputedStyle(tagline).lineHeight)
          const singleLine = !Number.isNaN(lineHeight) && tagline.offsetHeight <= lineHeight * 1.5
          if (singleLine) {
            gsap.set(tagline, { whiteSpace: 'nowrap' })
            timeline.from(
              tagline,
              { letterSpacing: '0.3em', duration: DURATION.heroMin / 1000, clearProps: 'letterSpacing,whiteSpace' },
              0.25,
            )
          }
        }

        releaseHold(scope)
      })
    })

    return () => {
      cancelled = true
    }
  })

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
