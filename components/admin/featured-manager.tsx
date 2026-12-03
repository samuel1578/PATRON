'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, CloseIcon } from '@/components/icons'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useAdminStore } from '@/lib/admin/admin-store'
import { DURATION, EASE_STANDARD_CSS } from '@/lib/motion/tokens'
import { prefersReducedMotion } from '@/lib/motion/use-reduced-motion'
import {
  FEATURED_LIMIT_MESSAGE,
  MAX_FEATURED_PROJECTS,
  getFeaturedProjects,
  moveItem,
  setProjectFeatured,
} from '@/lib/admin/project-utils'

export function FeaturedManager() {
  const { projects, categories, setProjects } = useAdminStore()
  const [candidateId, setCandidateId] = useState('')
  const list = useRef<HTMLOListElement>(null)
  // Reorder feedback: the moved row flashes gold once it lands in its new place.
  const [moved, setMoved] = useState<{ id: string; count: number } | null>(null)

  useEffect(() => {
    if (!moved || prefersReducedMotion()) return
    const row = list.current?.querySelector<HTMLLIElement>(`[data-id="${moved.id}"]`)
    row?.animate(
      [
        { backgroundColor: 'color-mix(in srgb, var(--gold) 18%, transparent)', boxShadow: 'inset 3px 0 0 var(--gold)' },
        { backgroundColor: 'transparent', boxShadow: 'inset 3px 0 0 transparent' },
      ],
      { duration: DURATION.reveal * 1.5, easing: EASE_STANDARD_CSS },
    )
  }, [moved])

  const featured = getFeaturedProjects(projects)
  const isFull = featured.length >= MAX_FEATURED_PROJECTS
  const candidates = projects.filter((project) => project.isPublished && !project.isFeatured)

  const categoryNameById = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  )

  function handleAdd() {
    if (!candidateId) return
    if (isFull) {
      toast.error(FEATURED_LIMIT_MESSAGE)
      return
    }
    setProjects((current) => setProjectFeatured(current, candidateId, true))
    setCandidateId('')
  }

  function handleMove(index: number, direction: -1 | 1) {
    const reordered = moveItem(featured, index, direction)
    const target = featured[index]
    if (target) setMoved((last) => ({ id: target.id, count: (last?.count ?? 0) + 1 }))
    const orderById = new Map(reordered.map((project, position) => [project.id, position + 1]))
    setProjects((current) =>
      current.map((project) => {
        const order = orderById.get(project.id)
        return order === undefined ? project : { ...project, featuredOrder: order }
      }),
    )
  }

  function handleRemove(id: string) {
    setProjects((current) => setProjectFeatured(current, id, false))
  }

  return (
    <div className="flex flex-col gap-8">
      <p className="text-muted-foreground">
        Choose up to {MAX_FEATURED_PROJECTS} projects to show on the Home page. Use the arrows to set their order.
      </p>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-64 flex-1 flex-col gap-2">
          <label htmlFor="featured-candidate" className="text-sm font-semibold text-navy">
            Add a published project
          </label>
          <select
            id="featured-candidate"
            value={candidateId}
            onChange={(event) => setCandidateId(event.target.value)}
            disabled={isFull}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground disabled:opacity-50"
          >
            <option value="">Select a project</option>
            {candidates.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </div>
        <Button type="button" onClick={handleAdd} disabled={!candidateId || isFull} className="bg-navy font-semibold text-white hover:bg-navy/90">
          Add to Home
        </Button>
      </div>

      {isFull ? (
        <p role="status" className="font-semibold text-navy">
          {FEATURED_LIMIT_MESSAGE}
        </p>
      ) : null}

      {featured.length === 0 ? (
        <p className="border border-dashed border-border p-8 text-center text-muted-foreground">
          No projects are featured on the Home page yet.
        </p>
      ) : (
        <ol ref={list} className="flex flex-col border border-border bg-background">
          {featured.map((project, index) => (
            <li key={project.id} data-id={project.id} className="flex flex-wrap items-center gap-4 border-b border-border p-4 last:border-b-0">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="font-semibold text-navy">{project.title}</p>
                <p className="text-sm text-muted-foreground">
                  {categoryNameById.get(project.categoryId) ?? 'Uncategorised'} · {project.location}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`Move ${project.title} up`}
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                >
                  <ArrowUpIcon aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`Move ${project.title} down`}
                  disabled={index === featured.length - 1}
                  onClick={() => handleMove(index, 1)}
                >
                  <ArrowDownIcon aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`Remove ${project.title} from Home`}
                  onClick={() => handleRemove(project.id)}
                >
                  <CloseIcon aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
