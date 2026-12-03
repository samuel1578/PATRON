import { CountUp } from '@/components/site/count-up'
import { Reveal } from '@/components/site/reveal'
import { homeContent } from '@/lib/content/site'
import { staggerDelay } from '@/lib/motion/tokens'
import type { CSSProperties } from 'react'

/**
 * Plan §4.1 #2: large numerals on navy, survey-grid ticks between items.
 * Count-up is kept; the baseline and tick marks draw in on enter.
 */
export function TrustStrip() {
  return (
    <section aria-label="PATRON at a glance" className="bg-navy px-4 pb-16 pt-12 text-white md:px-8 md:pb-24">
      <Reveal variant="draw" className="relative mx-auto max-w-7xl">
        {/* Survey baseline. */}
        <span aria-hidden="true" className="draw-x absolute inset-x-0 top-0 h-px bg-white/25" />
        <dl className="grid grid-cols-2 md:grid-cols-4">
          {homeContent.trust.map((item, index) => (
            <div key={item.label} className="relative flex flex-col-reverse justify-end gap-3 px-4 pb-2 pt-8 md:px-6">
              {/* Tick mark at the start of every interval. */}
              <span
                aria-hidden="true"
                className="draw-y absolute left-0 top-0 h-5 w-px bg-white/60"
                style={{ '--draw-delay': `${staggerDelay(index)}ms` } as CSSProperties}
              />
              <dt className="max-w-[16ch] text-sm leading-snug text-white/70">{item.label}</dt>
              <dd className="font-expanded text-[2.75rem] font-extrabold tracking-tight sm:text-6xl md:text-7xl">
                <CountUp target={item.value} suffix={item.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}
