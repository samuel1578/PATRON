import Link from 'next/link'
import { Reveal } from '@/components/site/reveal'
import { Button } from '@/components/ui/button'
import { contact, ctaBand } from '@/lib/content/site'
import { cn } from '@/lib/utils'

/* A faint front elevation, drawn like a blueprint sheet (viewBox units). */
const FLOORS = [60, 120, 180]
const BAYS = [40, 140, 240, 340, 440]
const ELEVATION_PATHS: string[] = [
  'M0 300H520', // ground line
  'M40 300V60H440V300', // building outline
  'M20 60H460M20 44H460M20 44V60M460 44V60', // roof parapet
  ...FLOORS.slice(1).map((y) => `M40 ${y}H440`), // floor lines
  ...BAYS.slice(1, -1).map((x) => `M${x} 60V300`), // column lines
  // Windows: one per bay per upper floor.
  ...FLOORS.slice(0, 2).flatMap((y) => BAYS.slice(0, -1).map((x) => `M${x + 30} ${y + 18}h40v28h-40Z`)),
  'M215 300v-62h50v62', // entrance
  'M40 330H440M40 322v16M440 322v16M240 322v16', // dimension line with ticks
]

/**
 * Plan §4.1 #8: navy band with a faint blueprint elevation drawing behind the
 * heading; its lines draw in when the band enters. Shared by every page.
 */
type CtaBandProps = {
  /**
   * Page-specific heading and text in place of the global band copy (step 12:
   * /services only). Its heading is set in uppercase by CSS.
   */
  content?: { heading: string; text: string }
}

export function CtaBand({ content }: CtaBandProps = {}) {
  const heading = content?.heading ?? ctaBand.heading
  const text = content?.text ?? ctaBand.text

  return (
    <section aria-labelledby="cta-heading" className="relative overflow-hidden bg-navy text-white">
      <Reveal variant="draw" className="pointer-events-none absolute inset-y-0 right-0 w-full max-w-3xl opacity-25 md:w-2/3" threshold={0.3}>
        <svg
          viewBox="0 0 520 360"
          className="absolute bottom-0 right-0 h-[90%] w-auto"
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          aria-hidden="true"
          focusable="false"
        >
          {ELEVATION_PATHS.map((d, index) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              className="draw-path"
              style={{ '--draw-delay': `${Math.min(index, 12) * 40}ms` } as React.CSSProperties}
            />
          ))}
        </svg>
      </Reveal>
      <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-20 md:flex-row md:items-center md:justify-between md:px-8 md:py-24">
        <div className="max-w-2xl space-y-4">
          <h2
            id="cta-heading"
            className={cn(
              'font-expanded text-4xl font-extrabold tracking-tight text-balance md:text-5xl',
              content && 'uppercase tracking-[0.02em]',
            )}
          >
            {heading}
          </h2>
          <p className="text-lg leading-relaxed text-white/85">{text}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            render={<Link href="/contact" />}
            nativeButton={false}
            className="btn-art-primary h-12 bg-gold px-6 text-base font-semibold text-navy hover:bg-gold/90"
          >
            {ctaBand.quoteLabel}
          </Button>
          <Button
            render={<a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" />}
            nativeButton={false}
            variant="outline"
            className="btn-art-secondary h-12 border-white/40 bg-transparent px-6 text-base font-semibold text-white hover:bg-white/10 hover:text-white"
          >
            {ctaBand.whatsappLabel}
          </Button>
        </div>
      </div>
    </section>
  )
}
