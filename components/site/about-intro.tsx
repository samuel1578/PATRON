import Link from 'next/link'
import { ChevronRightIcon } from '@/components/icons'
import { GlowText } from '@/components/site/glow-text'
import { Reveal } from '@/components/site/reveal'
import { homeContent } from '@/lib/content/site'

/**
 * Home "About intro" (content.md §3.3, step 12): a short statement that hands
 * off to /about. One-line H2, lead paragraph, two links whose gold underline
 * draws on hover/focus. Only the setting-out hairline moves on enter.
 */
export function AboutIntro() {
  const { about } = homeContent

  return (
    <section id="about" aria-labelledby="about-heading" className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal variant="draw" className="mb-10 md:mb-14">
          <span aria-hidden="true" className="draw-x block h-px w-full bg-navy/20">
            <span className="block h-px w-24 bg-gold" />
          </span>
        </Reveal>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <h2
            id="about-heading"
            className="font-expanded text-3xl font-extrabold leading-[1.05] tracking-tight text-balance md:text-5xl lg:col-span-7"
          >
            {about.heading}
          </h2>
          <div className="flex flex-col gap-8 lg:col-span-5">
            <p className="text-lg leading-relaxed text-muted-foreground md:text-xl">
              <GlowText text={about.text} surface="light" />
            </p>
            <ul className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-x-8">
              {about.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="link-draw group inline-flex min-h-11 items-center gap-2 font-heading text-base font-bold text-navy">
                    {link.label}
                    <ChevronRightIcon className="size-4 transition-transform duration-[var(--duration-ui)] ease-standard group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
