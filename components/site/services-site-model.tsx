'use client'

import { useEffect, useRef } from 'react'
import { GlowText } from '@/components/site/glow-text'
import { Reveal } from '@/components/site/reveal'
import { ServiceIcon } from '@/components/site/service-icon'
import { SceneShell } from '@/components/three/scene-shell'
import { siteProgress } from '@/components/three/scenes/services-site-model-data'
import type { MountScene } from '@/components/three/types'
import { services } from '@/lib/content/services'
import { servicesPageContent } from '@/lib/content/site'

// Module-level so it is stable (SceneShell contract).
const loadScene = (): Promise<MountScene> => import('@/components/three/scenes/services-site-model').then((module) => module.mount)

type ServicesSiteModelProps = {
  /** Server-rendered SVG poster (fallback and first paint). */
  poster: React.ReactNode
}

/** Selection line: the middle of the viewport on desktop, 70% down on mobile (below the pinned band). */
const SELECT_LINE = { desktop: '-50% 0px -50% 0px', mobile: '-70% 0px -30% 0px' } as const

/**
 * Plan §4.2 #2–3. Desktop: the site model sits sticky on the left while the
 * six service blocks scroll on the right; the block crossing the middle of
 * the viewport selects the service (progress ref, no React state). Mobile:
 * the same single canvas is pinned as a band under the header and the
 * blocks scroll beneath it; the selection line moves down to 70% so it sits
 * in the visible text below the band. Reduced motion: no sticky, poster only.
 */
export function ServicesSiteModel({ poster }: ServicesSiteModelProps) {
  const list = useRef<HTMLOListElement>(null)
  const progress = useRef(0)

  useEffect(() => {
    const items = list.current?.querySelectorAll<HTMLLIElement>('[data-service]')
    if (!items?.length) return
    const desktop = window.matchMedia('(min-width: 768px)')
    let observer: IntersectionObserver | undefined

    const observe = () => {
      observer?.disconnect()
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return
            const item = entry.target as HTMLLIElement
            const value = siteProgress(item.dataset.service ?? '')
            if (value !== null) progress.current = value
            items.forEach((other) => other.toggleAttribute('data-active', other === item))
          })
        },
        // A one-pixel band across the viewport.
        {
          rootMargin: desktop.matches ? SELECT_LINE.desktop : SELECT_LINE.mobile,
        },
      )
      items.forEach((item) => observer?.observe(item))
    }

    observe()
    desktop.addEventListener('change', observe)
    return () => {
      desktop.removeEventListener('change', observe)
      observer?.disconnect()
    }
  }, [])

  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-4 md:grid md:grid-cols-12 md:gap-12 md:px-8">
        {/* One canvas for both layouts: a pinned band under the header on mobile, a sticky column on desktop. */}
        <div className="sticky top-16 z-10 -mx-4 flex h-[42svh] items-center border-b-2 border-gold bg-navy motion-reduce:static motion-reduce:h-auto md:top-20 md:z-auto md:col-span-6 md:mx-0 md:h-[calc(100svh-5rem)] md:self-start md:border-b-0 md:bg-transparent md:py-8 md:motion-reduce:py-20 lg:col-span-7">
          <SceneShell
            className="h-full w-full bg-navy text-white motion-reduce:aspect-[4/3] motion-reduce:h-auto"
            label={servicesPageContent.siteModel.sceneLabel}
            poster={poster}
            load={loadScene}
            progress={progress}
          />
        </div>

        <ol ref={list} className="md:col-span-6 lg:col-span-5">
          {services.map((service, index) => (
            <li
              key={service.id}
              id={service.id}
              data-service={service.id}
              className="group flex scroll-mt-[calc(4rem+42svh)] flex-col justify-center gap-5 border-b border-border py-16 last:border-b-0 md:min-h-[70svh] md:scroll-mt-20 md:py-20"
            >
              <Reveal variant="draw" className="flex items-end justify-between gap-6">
                <ServiceIcon name={service.icon} draw className="size-16 text-navy md:size-20" />
                <span aria-hidden="true" className="font-expanded text-sm font-bold tabular-nums text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </Reveal>
              <span
                aria-hidden="true"
                className="block h-px w-12 bg-border transition-[background-color,width] duration-[var(--duration-ui)] ease-standard group-data-active:w-20 group-data-active:bg-gold"
              />
              <Reveal className="flex flex-col gap-4">
                <h2 className="font-expanded text-3xl font-extrabold tracking-tight text-balance md:text-4xl">{service.title}</h2>
                <p className="text-lg font-semibold text-navy">{service.summary}</p>
                <p className="leading-relaxed text-muted-foreground">
                  <GlowText text={service.description} highlights={service.emphasis} surface="light" />
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
