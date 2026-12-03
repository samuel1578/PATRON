import type { CSSProperties } from 'react'
import { GlowText } from '@/components/site/glow-text'
import { Reveal } from '@/components/site/reveal'
import { RotatingImage, type RotatingImageItem } from '@/components/site/rotating-image'
import { SlideThrough } from '@/components/site/slide-through'
import { getPublishedProjects } from '@/lib/content/projects'
import { homeContent } from '@/lib/content/site'
import { staggerDelay } from '@/lib/motion/tokens'

/** Value title (content) → icon in public/icons. Unknown titles get no icon. */
const VALUE_ICONS: Record<string, string> = {
  Quality: '/icons/quality.png',
  Safety: '/icons/safety.png',
  Reliability: '/icons/reliable.png',
}

/** The PNG is used as a mask, so the glyph takes the navy fill (the file itself is black). */
function maskStyle(src: string): CSSProperties {
  const mask = `url(${src}) center / contain no-repeat`
  return { mask, WebkitMask: mask }
}

const CREW_PHOTO: RotatingImageItem = {
  src: '/images/projects/atiavi-shs-04-reinforcement-crew.jpg',
  alt: 'Three PATRON workers in helmets and vests setting steel reinforcement',
}

/** Every real site photo in the published projects (placeholder SVGs excluded), crew photo first. */
function aboutPhotos(): RotatingImageItem[] {
  const photos = getPublishedProjects()
    .flatMap((project) => project.gallery)
    .filter((image) => !(image.src.split('?')[0] ?? '').toLowerCase().endsWith('.svg') && image.src !== CREW_PHOTO.src)
  return [CREW_PHOTO, ...photos.filter((image, index) => photos.findIndex((other) => other.src === image.src) === index)]
}

/**
 * Plan §4.1 #4: asymmetric editorial layout. Tall photo bleeding off the left
 * edge (clip-path wipe on enter) that cross-fades through the site photos
 * every 3 s, text column on the right, and the three values sliding in from
 * the left as they come into view and out to the right as they leave.
 */
export function AboutSection() {
  const { about } = homeContent

  return (
    <section id="about" aria-labelledby="about-heading" className="overflow-x-clip bg-background py-20 md:py-28">
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <Reveal variant="clip-left" className="relative mr-4 aspect-[4/5] overflow-hidden bg-secondary md:mr-8 lg:mr-0 lg:aspect-[3/4]">
          <RotatingImage images={aboutPhotos()} sizes="(min-width: 1024px) 42vw, 100vw" />
        </Reveal>

        <div className="flex max-w-2xl flex-col gap-6 px-4 md:px-8 lg:pl-0">
          <h2 id="about-heading" className="font-expanded text-4xl font-extrabold tracking-tight text-balance md:text-5xl">
            {about.heading}
          </h2>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph} className="leading-relaxed text-muted-foreground">
              <GlowText text={paragraph} surface="light" />
            </p>
          ))}
          <ul className="mt-4 grid gap-8 border-t border-navy/20 pt-8 sm:grid-cols-3 sm:gap-6">
            {about.values.map((value, index) => {
              const icon = VALUE_ICONS[value.title]
              return (
                <SlideThrough as="li" key={value.title} delay={staggerDelay(index, 120)} className="flex flex-col gap-3">
                  {icon ? <span aria-hidden="true" className="block size-10 bg-navy" style={maskStyle(icon)} /> : null}
                  <h3 className="font-heading text-lg font-bold text-navy">{value.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{value.text}</p>
                </SlideThrough>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
