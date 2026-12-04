'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { ProjectCard } from '@/components/site/project-card'
import { ProjectsMap } from '@/components/site/projects-map'
import { Button } from '@/components/ui/button'
import { projectsPageContent } from '@/lib/content/site'
import type { Category, Project, ProjectStatus } from '@/lib/content/types'
import { placeIdOf, type PlaceId } from '@/lib/geo/ghana'
import { getProjectSites } from '@/lib/geo/project-sites'
import { DURATION, EASE_STANDARD_CSS, staggerDelay, STAGGER } from '@/lib/motion/tokens'
import { prefersReducedMotion } from '@/lib/motion/use-reduced-motion'
import { cn } from '@/lib/utils'

type StatusFilter = 'all' | ProjectStatus

type ProjectsBrowserProps = {
  projects: Project[]
  categories: Category[]
  /** Server-rendered SVG map poster. */
  mapPoster: React.ReactNode
}

function parseStatus(value: string | null): StatusFilter {
  return value === 'completed' || value === 'ongoing' ? value : 'all'
}

function parseCategory(value: string | null, categories: Category[]): string {
  return categories.some((category) => category.id === value) ? (value as string) : 'all'
}

/**
 * FLIP for the grid: record each card's box before a filter change, then
 * animate survivors from their old place and fade new ones in (WAAPI,
 * transform/opacity only). Skipped under reduced motion.
 */
function useFlip(list: React.RefObject<HTMLUListElement | null>, key: string) {
  const boxes = useRef<Map<string, DOMRect> | null>(null)

  function capture() {
    if (prefersReducedMotion() || !list.current) return
    boxes.current = new Map(
      Array.from(list.current.querySelectorAll<HTMLLIElement>('[data-flip]'), (item) => [item.dataset.flip ?? '', item.getBoundingClientRect()]),
    )
  }

  useLayoutEffect(() => {
    const before = boxes.current
    boxes.current = null
    if (!before || !list.current) return
    let entering = 0
    list.current.querySelectorAll<HTMLLIElement>('[data-flip]').forEach((item) => {
      const previous = before.get(item.dataset.flip ?? '')
      const now = item.getBoundingClientRect()
      if (previous) {
        const dx = previous.left - now.left
        const dy = previous.top - now.top
        if (dx === 0 && dy === 0) return
        item.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: DURATION.reveal, easing: EASE_STANDARD_CSS })
      } else {
        item.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], {
          duration: DURATION.reveal,
          easing: EASE_STANDARD_CSS,
          delay: staggerDelay(entering, STAGGER.items),
          fill: 'backwards',
        })
        entering += 1
      }
    })
  }, [key, list])

  return capture
}

export function ProjectsBrowser({ projects, categories, mapPoster }: ProjectsBrowserProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const grid = useRef<HTMLUListElement>(null)

  const sites = useMemo(() => getProjectSites(projects), [projects])
  const status = parseStatus(searchParams.get('status'))
  const category = parseCategory(searchParams.get('category'), categories)
  const locationParam = searchParams.get('location')
  const location: PlaceId | null = sites.find((site) => site.id === locationParam)?.id ?? null
  const { statusLabel, categoryLabel, locationLabel, statusOptions, emptyHeading, clearLabel } = projectsPageContent

  const visibleProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          (status === 'all' || project.status === status) &&
          (category === 'all' || project.categoryId === category) &&
          (location === null || placeIdOf(project.location) === location),
      ),
    [projects, status, category, location],
  )

  const capture = useFlip(grid, visibleProjects.map((project) => project.id).join())

  function updateFilters(changes: { status?: string; category?: string; location?: string }) {
    capture()
    const params = new URLSearchParams(searchParams.toString())
    for (const [key, value] of Object.entries(changes)) {
      if (value === undefined || value === 'all') params.delete(key)
      else params.set(key, value)
    }
    const query = params.toString()
    // Client-side only: Next.js syncs useSearchParams with history updates, no server round trip.
    window.history.replaceState(null, '', query ? `${pathname}?${query}` : pathname)
  }

  function selectFromMap(id: PlaceId) {
    updateFilters({ location: location === id ? 'all' : id })
    document.getElementById('projects-grid')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  const categoryOptions = [{ id: 'all', name: 'All' }, ...categories]
  const locationOptions = [{ id: 'all', name: 'All' }, ...sites.map((site) => ({ id: site.id, name: site.name }))]

  const tabClass = (isActive: boolean) =>
    cn(
      'relative h-11 px-4 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-gold transition-colors duration-[var(--duration-ui)]',
      'after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:bg-gold after:transition-[scale] after:duration-[var(--duration-ui)] after:ease-standard',
      isActive ? 'text-navy after:scale-x-100' : 'text-muted-foreground after:scale-x-0 hover:text-navy',
    )

  const filterRow = (
    label: string,
    options: readonly { id: string; name: string }[],
    active: string,
    key: 'status' | 'category' | 'location',
  ) => (
    <div className="flex flex-col gap-2 md:flex-row md:items-end md:gap-6">
      <span className="w-24 shrink-0 pb-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</span>
      <div role="group" aria-label={label} className="-mb-px flex flex-wrap border-b border-border">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={active === option.id}
            onClick={() => updateFilters({ [key]: option.id })}
            className={tabClass(active === option.id)}
          >
            {option.name}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <>
      <ProjectsMap sites={sites} activeLocation={location} onSelect={selectFromMap} poster={mapPoster} />
      <section id="projects-grid" aria-label={projectsPageContent.heading} className="scroll-mt-20 bg-background py-16 md:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 md:px-8">
          <div className="flex flex-col gap-5">
            {filterRow(statusLabel, statusOptions.map((option) => ({ id: option.value, name: option.label })), status, 'status')}
            {filterRow(categoryLabel, categoryOptions, category, 'category')}
            {filterRow(locationLabel, locationOptions, location ?? 'all', 'location')}
          </div>

          {visibleProjects.length === 0 ? (
            <div className="flex flex-col items-start gap-5 border border-dashed border-border p-10">
              <h2 className="font-heading text-2xl font-semibold text-navy">{emptyHeading}</h2>
              <Button
                variant="outline"
                onClick={() => updateFilters({ status: 'all', category: 'all', location: 'all' })}
                className="btn-art-secondary border-navy font-semibold text-navy hover:bg-navy hover:text-white"
              >
                {clearLabel}
              </Button>
            </div>
          ) : (
            <ul ref={grid} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((project) => (
                <li key={project.id} data-flip={project.id}>
                  <ProjectCard project={project} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}
