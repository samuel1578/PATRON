import { cn } from '@/lib/utils'
import { GlowText } from '@/components/site/glow-text'
import { PageHeaderMotion } from '@/components/site/page-header-motion'

type PageHeaderProps = {
  heading: string
  intro?: string
  /** Gold slogan under the H1 with a setting-out line beneath (e.g. /about). */
  tagline?: string
  children?: React.ReactNode
  /** Shorter header for pages whose hero is a section below (e.g. /projects map). */
  compact?: boolean
}

/**
 * Inner-page header (plan §4.2 #1): navy, large expanded H1 whose lines rise
 * out of a clip on load, and a blueprint grid that drifts slowly (transform
 * only; static under reduced motion). The markup is the final state; the
 * load-in lives in PageHeaderMotion.
 */
export function PageHeader({ heading, intro, tagline, children, compact = false }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="blueprint-grid blueprint-drift absolute -inset-12" aria-hidden="true" />
      <PageHeaderMotion
        className={cn('relative mx-auto flex max-w-7xl flex-col gap-6 px-4 md:px-8', compact ? 'pb-10 pt-12 md:pb-12 md:pt-16' : 'pb-16 pt-16 md:pb-20 md:pt-24')}
      >
        {children}
        <h1
          data-header-title=""
          data-motion-hold=""
          className="max-w-4xl font-expanded text-4xl font-extrabold leading-[1.05] tracking-tight text-balance md:text-6xl"
        >
          {heading}
        </h1>
        {tagline ? (
          <div className="flex flex-col gap-4">
            <p
              data-header-tagline=""
              data-motion-hold=""
              className="font-heading text-sm font-bold uppercase leading-normal tracking-[0.18em] text-gold sm:text-base md:text-lg"
            >
              {tagline}
            </p>
            <span data-header-line="" data-motion-hold="" aria-hidden="true" className="block h-px w-24 bg-gold md:w-40" />
          </div>
        ) : null}
        {intro ? (
          <p className="max-w-2xl text-lg leading-relaxed text-white/85">
            <GlowText text={intro} surface="dark" />
          </p>
        ) : null}
      </PageHeaderMotion>
      <div className="h-px bg-gold" aria-hidden="true" />
    </section>
  )
}
