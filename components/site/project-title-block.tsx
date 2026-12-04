import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { brand, projectsPageContent } from '@/lib/content/site'
import { cn } from '@/lib/utils'
import { GlowText } from '@/components/site/glow-text'

type Fact = { label: string; value: string }

type ProjectTitleBlockProps = {
  facts: readonly Fact[]
}

/**
 * Plan §4.4 #4: project facts drawn as the title block in the corner of an
 * architectural sheet: a ruled grid with a heavy outer border, the practice
 * name in the head row and the CTA in the foot.
 */
export function ProjectTitleBlock({ facts }: ProjectTitleBlockProps) {
  const { detail } = projectsPageContent

  return (
    <div className="flex flex-col border-2 border-navy bg-white text-navy">
      <div className="flex items-end justify-between gap-4 border-b-2 border-navy px-4 py-3">
        <h2 className="font-expanded text-lg font-extrabold uppercase tracking-tight">{detail.factsHeading}</h2>
        <span aria-hidden="true" className="h-1 w-10 bg-gold" />
      </div>
      <dl className="grid grid-cols-2">
        {facts.map((fact, index) => (
          <div
            key={fact.label}
            className={cn(
              'flex flex-col gap-1 border-b border-navy/30 px-4 py-3',
              index % 2 === 0 && 'border-r',
              // A last fact on its own row spans the full width.
              index === facts.length - 1 && index % 2 === 0 && 'col-span-2 border-r-0',
            )}
          >
            <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{fact.label}</dt>
            <dd className="font-semibold leading-snug">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="border-b-2 border-navy px-4 py-2 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        <GlowText text={brand.legalName} surface="light" />
      </p>
      <div className="p-4">
        <Button
          render={<Link href="/contact" />}
          nativeButton={false}
          className="btn-art-primary h-12 w-full bg-gold text-base font-semibold text-navy hover:bg-gold/90"
        >
          {detail.ctaLabel}
        </Button>
      </div>
    </div>
  )
}
