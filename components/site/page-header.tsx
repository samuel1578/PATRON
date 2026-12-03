import { cn } from '@/lib/utils'
import { GlowText } from '@/components/site/glow-text'

type PageHeaderProps = {
  heading: string
  intro?: string
  children?: React.ReactNode
  /** Shorter header for pages whose hero is a section below (e.g. /projects map). */
  compact?: boolean
}

/**
 * Inner-page header (plan §4.2 #1): navy, large expanded H1 that rises out
 * of a clip, and a blueprint grid that drifts slowly (transform only; static
 * under reduced motion).
 */
export function PageHeader({ heading, intro, children, compact = false }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="blueprint-grid blueprint-drift absolute -inset-12" aria-hidden="true" />
      <div className={cn('relative mx-auto flex max-w-7xl flex-col gap-6 px-4 md:px-8', compact ? 'pb-10 pt-12 md:pb-12 md:pt-16' : 'pb-16 pt-16 md:pb-20 md:pt-24')}>
        {children}
        <h1 className="page-title max-w-4xl overflow-hidden pb-[0.08em] font-expanded text-4xl font-extrabold leading-[1.05] tracking-tight text-balance md:text-6xl">
          <span className="block">{heading}</span>
        </h1>
        {intro ? <p className="max-w-2xl text-lg leading-relaxed text-white/85"><GlowText text={intro} surface="dark" /></p> : null}
      </div>
      <div className="h-px bg-gold" aria-hidden="true" />
    </section>
  )
}
