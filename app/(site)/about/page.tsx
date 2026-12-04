import type { Metadata } from 'next'
import Image from 'next/image'
import { CommitmentWall } from '@/components/site/commitment-wall'
import { CtaBand } from '@/components/site/cta-band'
import { IntroMotion, StatementsMotion } from '@/components/site/about-motion'
import { GlowText } from '@/components/site/glow-text'
import { PageHeader } from '@/components/site/page-header'
import { TeamCard } from '@/components/site/team-card'
import { TeamGrid } from '@/components/site/team-grid'
import { aboutPageContent, seoContent } from '@/lib/content/site'
import { getTeam } from '@/lib/content/team'

export const metadata: Metadata = {
  title: seoContent.about.title,
  description: seoContent.about.description,
}

/** Ghost word behind each statement heading (decorative, hidden from assistive tech). */
const STATEMENT_GHOSTS = [
  { word: 'Vision', from: 'left', tone: 'text-gold/14' },
  { word: 'Mission', from: 'right', tone: 'text-white/10' },
] as const

/**
 * /about: About Us + Our Management Team. No WebGL on this page. Motion is
 * GSAP + ScrollTrigger, one context per section (components/site/
 * about-motion.tsx, commitment-wall.tsx, team-grid.tsx, page-header-motion.tsx);
 * the server markup is always the final state.
 */
export default function AboutPage() {
  const { intro, introImage, vision, mission, commitment, management } = aboutPageContent
  const [lead, ...rest] = intro
  const team = getTeam()
  // The CEO card is the 2×2 feature on desktop; if that leaves an odd number
  // of cards, the last one runs two columns wide so the grid closes.
  const lastWide = (team.length - 1) % 2 === 1

  return (
    <>
      <PageHeader heading={aboutPageContent.heading} tagline={aboutPageContent.tagline} />

      {/* Introduction */}
      <section aria-label="Introduction" className="bg-background py-20 md:py-28">
        <IntroMotion className="mx-auto grid max-w-7xl gap-12 px-4 md:px-8 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col gap-6 lg:col-span-7">
            {lead ? (
              <p data-word-scrub="" className="font-heading text-xl font-semibold leading-snug text-navy text-pretty md:text-3xl">
                <GlowText text={lead} surface="light" />
              </p>
            ) : null}
            {rest.map((paragraph) => (
              <p key={paragraph} className="text-lg leading-relaxed text-muted-foreground">
                <GlowText text={paragraph} surface="light" />
              </p>
            ))}
          </div>
          <div data-intro-photo="" data-motion-hold="" className="relative aspect-[4/5] overflow-hidden bg-secondary lg:col-span-5 lg:aspect-[3/4]">
            {/* 110% tall so the -6% parallax never shows an edge. */}
            <div data-intro-photo-image="" className="absolute inset-x-0 top-0 h-[110%]">
              <Image src={introImage.src} alt={introImage.alt} fill sizes="(min-width: 1280px) 500px, (min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
          </div>
        </IntroMotion>
      </section>

      {/* Vision & Mission */}
      <section aria-label={`${vision.heading} and ${mission.heading}`} className="overflow-hidden bg-navy py-20 text-white md:py-28">
        <StatementsMotion className="mx-auto grid max-w-7xl gap-16 px-4 md:px-8 lg:grid-cols-2 lg:gap-20">
          {[vision, mission].map((statement, index) => {
            const ghost = STATEMENT_GHOSTS[index] ?? STATEMENT_GHOSTS[0]
            return (
              <div key={statement.heading} data-statement="" className="relative">
                <span
                  aria-hidden="true"
                  data-ghost={ghost.from}
                  className={`pointer-events-none absolute -left-[0.04em] -top-[0.5em] select-none whitespace-nowrap font-heading text-[clamp(4.5rem,10vw,9rem)] font-extrabold leading-[0.9] ${ghost.tone}`}
                >
                  {ghost.word}
                </span>
                <h2 className="relative z-10 font-heading text-[clamp(2rem,3.5vw,3rem)] font-bold leading-tight text-white">{statement.heading}</h2>
                <p className="relative z-10 mt-5 max-w-[38rem] text-lg leading-[1.7] text-white/80 lg:text-xl">{statement.text}</p>
              </div>
            )
          })}
        </StatementsMotion>
      </section>

      {/* Our Commitment */}
      <section aria-labelledby="commitment-heading" className="bg-stone py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 md:px-8 lg:grid-cols-12 lg:gap-16">
          <h2 id="commitment-heading" className="font-expanded text-4xl font-extrabold tracking-tight text-balance md:text-5xl lg:col-span-4">
            {commitment.heading}
          </h2>
          <div className="lg:col-span-8">
            <CommitmentWall items={commitment.items} />
          </div>
        </div>
      </section>

      {/* Our Management Team */}
      <section id="management" aria-labelledby="management-heading" className="scroll-mt-16 bg-background py-20 md:scroll-mt-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-12 flex max-w-2xl flex-col gap-4 md:mb-16">
            <h2 id="management-heading" className="font-expanded text-4xl font-extrabold tracking-tight text-balance md:text-5xl">
              {management.heading}
            </h2>
            <p className="text-lg leading-relaxed text-muted-foreground">{management.intro}</p>
          </div>
          <TeamGrid>
            {team.map((member, index) => (
              <TeamCard
                key={member.id}
                member={member}
                layout={index === 0 ? 'feature' : lastWide && index === team.length - 1 ? 'wide' : 'card'}
              />
            ))}
          </TeamGrid>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
