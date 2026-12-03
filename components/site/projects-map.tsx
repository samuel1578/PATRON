'use client'

import { useCallback, useEffect, useRef } from 'react'
import { SceneShell } from '@/components/three/scene-shell'
import type { MountScene, ScreenAnchor } from '@/components/three/types'
import { getProjectStatusLabel } from '@/lib/content/projects'
import { projectsPageContent } from '@/lib/content/site'
import { framePercent, MAP_FRAME, type PlaceId } from '@/lib/geo/ghana'
import type { ProjectSite } from '@/lib/geo/project-sites'
import { cn } from '@/lib/utils'

// Module-level so it is stable (SceneShell contract).
const loadScene = (): Promise<MountScene> => import('@/components/three/scenes/projects-ghana-map').then((module) => module.mount)

/** Which side of the pin the town name sits on (Accra and Dodowa are close). */
const LABEL_SIDE: Record<PlaceId, 'left' | 'right' | 'above' | 'below'> = {
  accra: 'left',
  dodowa: 'above',
  kumasi: 'right',
  atiavi: 'below',
}

function countLabel(count: number): string {
  const { countOne, countMany } = projectsPageContent.map
  return count === 1 ? countOne : countMany.replace('{count}', String(count))
}

type ProjectsMapProps = {
  sites: readonly ProjectSite[]
  /** Currently filtered town, if any. */
  activeLocation: PlaceId | null
  /** Omitted in the server-rendered Suspense fallback. */
  onSelect?: (location: PlaceId) => void
  poster: React.ReactNode
}

/**
 * Plan §4.3 #2 "Where we've built". The map (3D scene or SVG poster) with
 * one DOM pin per town. Pins are real buttons: hover or focus shows a card,
 * click filters the grid. While the scene runs, pins follow the projected
 * column tops through `onAnchors` (direct DOM writes, no React state).
 */
export function ProjectsMap({ sites, activeLocation, onSelect, poster }: ProjectsMapProps) {
  const { heading, caption, sceneLabel, showLabel } = projectsPageContent.map
  const frame = useRef<HTMLDivElement>(null)
  const pins = useRef<(HTMLLIElement | null)[]>([])
  const progress = useRef(0)

  // Start the enter animation (tilt + columns) once the map is mostly in view.
  useEffect(() => {
    const element = frame.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          progress.current = 1
          observer.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const onAnchors = useCallback(
    (anchors: readonly ScreenAnchor[]) => {
      pins.current.forEach((pin, index) => {
        if (!pin) return
        const anchor = anchors[index]
        const site = sites[index]
        if (anchor && Number.isFinite(anchor.x)) {
          pin.style.left = `${anchor.x}px`
          pin.style.top = `${anchor.y}px`
        } else if (site) {
          const [left, top] = framePercent(site.lonLat)
          pin.style.left = `${left}%`
          pin.style.top = `${top}%`
        }
      })
    },
    [sites],
  )

  const legend = (['completed', 'ongoing'] as const).map((status) => ({ status, label: getProjectStatusLabel(status) }))

  return (
    <section aria-labelledby="map-heading" className="overflow-x-clip border-b border-border bg-stone">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-12 md:items-center md:gap-12 md:px-8 md:py-20">
        <div className="flex flex-col gap-5 md:col-span-5">
          <h2 id="map-heading" className="font-expanded text-4xl font-extrabold tracking-tight text-balance md:text-5xl">
            {heading}
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-muted-foreground">{caption}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-navy">
            {legend.map(({ status, label }) => (
              <li key={status} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn('block h-3.5 w-2', status === 'completed' ? 'bg-gold' : 'border-x-2 border-dotted border-navy/70')}
                />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-7 md:flex md:justify-center">
          <div
            ref={frame}
            className="relative mx-auto w-full max-w-[min(100%,calc(70svh*var(--map-aspect)))]"
            style={{ aspectRatio: `${MAP_FRAME.width} / ${MAP_FRAME.height}`, '--map-aspect': MAP_FRAME.width / MAP_FRAME.height } as React.CSSProperties}
          >
            <SceneShell
              className="absolute inset-0"
              label={sceneLabel}
              poster={poster}
              load={loadScene}
              progress={progress}
              onAnchors={onAnchors}
            />
            <ul className="pointer-events-none absolute inset-0">
              {sites.map((site, index) => {
                const [left, top] = framePercent(site.lonLat)
                const count = countLabel(site.projects.length)
                const isActive = activeLocation === site.id
                const side = LABEL_SIDE[site.id]
                return (
                  <li
                    key={site.id}
                    ref={(element) => {
                      pins.current[index] = element
                    }}
                    className="group absolute z-10 has-[:hover]:z-20 has-[:focus-visible]:z-20"
                    style={{ left: `${left}%`, top: `${top}%` }}
                  >
                    <button
                      type="button"
                      aria-pressed={isActive}
                      aria-label={`${site.name}: ${count}. ${showLabel.replace('{place}', site.name)}`}
                      onClick={() => onSelect?.(site.id)}
                      className={cn(
                        'pointer-events-auto absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center outline-none',
                        'focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'block size-3 border-2 border-white bg-gold transition-[scale] duration-[var(--duration-ui)] ease-standard group-hover:scale-125',
                          isActive && 'scale-150',
                        )}
                      />
                    </button>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute whitespace-nowrap border border-navy/15 bg-white px-1.5 py-0.5 text-xs font-bold text-navy',
                        side === 'left' && 'right-4 top-0 -translate-y-1/2',
                        side === 'right' && 'left-4 top-0 -translate-y-1/2',
                        side === 'above' && 'bottom-3 left-0 -translate-x-1/2',
                        side === 'below' && 'left-0 top-3 -translate-x-1/2',
                      )}
                    >
                      {site.name}
                    </span>
                    {/* Hover / focus card. */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        // Cards open towards the middle of the map so they never stick out of it.
                        'pointer-events-none absolute bottom-6 flex w-56 max-w-[70vw] flex-col gap-1 border border-border bg-white p-3 text-left opacity-0 shadow-lg',
                        left < 35 ? '-left-4' : left > 65 ? '-right-4' : 'left-1/2 -translate-x-1/2',
                        'translate-y-1 transition-[opacity,translate] duration-[var(--duration-ui)] ease-standard',
                        'group-hover:translate-y-0 group-hover:opacity-100 group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:opacity-100',
                      )}
                    >
                      <span className="font-heading text-sm font-bold text-navy">{site.name}</span>
                      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{count}</span>
                      {site.projects.map((project) => (
                        <span key={project.id} className="text-xs leading-snug text-foreground">
                          {project.title}
                        </span>
                      ))}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
