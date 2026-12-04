import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { Button } from '@/components/ui/button'
import { homeContent } from '@/lib/content/site'

/** Split copy into display lines after the given word counts (copy itself unchanged). */
function splitLines(text: string, breaksAfter: readonly number[]): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let start = 0
  for (const end of [...breaksAfter, words.length]) {
    if (end > start) lines.push(words.slice(start, end).join(' '))
    start = end
  }
  return lines
}

// "Building Ghana’s / homes, businesses / and institutions for / over 20 years."
const HEADING_BREAKS = [2, 4, 7] as const

/**
 * Plan §4.1 #1: full-bleed photo (LCP, priority) with a navy gradient from the
 * bottom-left, oversized expanded H1 whose lines rise in behind a clip mask
 * (60ms stagger), a slow 1.06 → 1 photo settle and a gold setting-out line
 * drawn along the bottom edge. CSS only; no 3D here, to protect LCP.
 * Reduced motion: everything renders in its final state.
 */
export function Hero() {
  const { hero } = homeContent
  const lines = splitLines(hero.heading, HEADING_BREAKS)

  return (
    <section className="relative -mt-16 flex min-h-[100svh] flex-col justify-end overflow-hidden bg-navy text-white md:-mt-20">
      <div className="absolute inset-0">
        <Image
          src={hero.imageSrc}
          alt={hero.imageAlt}
          fill
          priority
          sizes="100vw"
          className="hero-settle object-cover object-[center_60%]"
        />
      </div>
      {/* Late-afternoon light: deep navy from the bottom-left, a soft top band for the header. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_top_right,rgb(23_43_77/0.96)_0%,rgb(23_43_77/0.82)_38%,rgb(23_43_77/0.25)_72%,rgb(23_43_77/0.05)_100%)]"
      />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-navy/70 to-transparent" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-16 pt-32 md:px-8 md:pb-20">
        <h1 className="font-expanded text-[clamp(2rem,10.5vw,2.5rem)] font-extrabold md:text-[clamp(2.5rem,6.4vw,6.5rem)] leading-[0.95] tracking-tight">
          {lines.map((line, index) => (
            <span key={line} className="hero-line block overflow-hidden pb-[0.06em]" style={{ '--line': index } as CSSProperties}>
              <span className="block">{line}</span>
            </span>
          ))}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-white/85 md:text-xl">{hero.text}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            render={<Link href="/contact" />}
            nativeButton={false}
            className="btn-art-primary h-12 bg-gold px-6 text-base font-semibold text-navy hover:bg-gold/90"
          >
            {hero.primaryLabel}
          </Button>
          <Button
            render={<Link href="/projects" />}
            nativeButton={false}
            variant="outline"
            className="btn-art-secondary h-12 border-white/50 bg-transparent px-6 text-base font-semibold text-white hover:bg-white/10 hover:text-white"
          >
            {hero.secondaryLabel}
          </Button>
        </div>
      </div>

      {/* Setting-out line: a gold string line with survey pegs at each end. */}
      <div aria-hidden="true" className="hero-setting-out relative h-px w-full bg-gold">
        <span className="absolute -top-2 left-4 h-4 w-px bg-gold md:left-8" />
        <span className="absolute -top-2 right-4 h-4 w-px bg-gold md:right-8" />
      </div>
    </section>
  )
}
