import type { Metadata } from 'next'
import { HomeBuildPoster } from '@/components/three/posters/home-build-poster'
import { AboutSection } from '@/components/site/about-section'
import { BuildSequence } from '@/components/site/build-sequence'
import { CtaBand } from '@/components/site/cta-band'
import { FeaturedProjects } from '@/components/site/featured-projects'
import { Hero } from '@/components/site/hero'
import { LeadershipSection } from '@/components/site/leadership-section'
import { ServicesOverview } from '@/components/site/services-overview'
import { TrustStrip } from '@/components/site/trust-strip'
import { seoContent } from '@/lib/content/site'

export const metadata: Metadata = {
  title: seoContent.home.title,
  description: seoContent.home.description,
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <BuildSequence poster={<HomeBuildPoster />} nextId="about" />
      <AboutSection />
      <LeadershipSection />
      <ServicesOverview />
      <FeaturedProjects />
      <CtaBand />
    </>
  )
}
