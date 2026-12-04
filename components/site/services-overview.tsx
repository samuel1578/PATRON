import Link from 'next/link'
import type { CSSProperties } from 'react'
import { Reveal } from '@/components/site/reveal'
import { ScrollDots } from '@/components/site/scroll-dots'
import { ServiceIcon } from '@/components/site/service-icon'
import { Button } from '@/components/ui/button'
import { homeContent } from '@/lib/content/site'
import { services } from '@/lib/content/services'
import { staggerDelay } from '@/lib/motion/tokens'

/**
 * Plan §4.1 #6 "What we build": six tiles, each with a bespoke isometric
 * pictogram. Strokes draw in once on enter (80ms stagger, max 6) and again on
 * hover/focus. Below `sm` the tiles become a CSS scroll-snap swiper: each
 * page is one column of two stacked tiles (1 × 2), with pagination dots.
 */

const PER_PAGE = 2
const TILES_ID = 'services-tiles'
export function ServicesOverview() {
  const { services: copy } = homeContent

  return (
    <section aria-labelledby="services-heading" className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
          <h2
            id="services-heading"
            className="font-expanded max-w-3xl text-4xl font-extrabold tracking-tight text-balance md:text-5xl"
          >
            {copy.heading}
          </h2>
          <Button
            render={<Link href="/services" />}
            nativeButton={false}
            variant="outline"
            className="btn-art-secondary h-11 self-start border-navy px-5 font-semibold text-navy hover:bg-navy hover:text-white md:self-auto"
          >
            {copy.linkLabel}
          </Button>
        </div>

        <Reveal variant="draw" className="border-l border-t border-navy/20">
          <ul
            id={TILES_ID}
            className="snap-scroller grid auto-cols-[100%] grid-flow-col grid-rows-2 snap-x snap-mandatory overflow-x-auto overscroll-x-contain sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:grid-rows-none sm:overflow-visible lg:grid-cols-3"
          >
            {services.map((service, index) => (
              <li key={service.id} className="border-b border-r border-navy/20 odd:snap-start">
                <Link
                  href={`/services#${service.id}`}
                  className="redraw-on-hover group flex h-full flex-col gap-4 p-5 transition-colors duration-[var(--duration-ui)] hover:bg-stone focus-visible:bg-stone sm:gap-5 sm:p-6 md:p-8"
                  style={{ '--draw-delay': `${staggerDelay(index)}ms` } as CSSProperties}
                >
                  <ServiceIcon name={service.icon} draw className="size-16 text-navy sm:size-20" />
                  <h3 className="font-heading text-lg font-bold leading-snug text-navy sm:text-xl">{service.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{service.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
        <ScrollDots
          targetId={TILES_ID}
          total={services.length}
          perPage={PER_PAGE}
          label={copy.pagerLabel}
          pageLabel={copy.pageLabel}
          className="mt-4 sm:hidden"
        />
      </div>
    </section>
  )
}
