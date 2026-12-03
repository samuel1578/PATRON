import type { Project } from '@/lib/content/types'

export const MAX_FEATURED_PROJECTS = 6
export const MAX_GALLERY_IMAGES = 20
export const FEATURED_LIMIT_MESSAGE = 'You can feature up to 6 projects.'
export const GALLERY_LIMIT_MESSAGE = 'You can add up to 20 photos.'

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function getFeaturedProjects(projects: Project[]): Project[] {
  return projects
    .filter((project) => project.isFeatured)
    .sort((a, b) => (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0))
}

export function setProjectFeatured(projects: Project[], id: string, featured: boolean): Project[] {
  const updated = projects.map((project) =>
    project.id === id
      ? {
          ...project,
          isFeatured: featured,
          featuredOrder: featured ? (project.featuredOrder ?? Number.MAX_SAFE_INTEGER) : null,
        }
      : project,
  )

  return renumberFeatured(updated)
}

export function renumberFeatured(projects: Project[]): Project[] {
  const orderById = new Map(getFeaturedProjects(projects).map((project, index) => [project.id, index + 1]))

  return projects.map((project) => {
    const order = orderById.get(project.id)
    return order === undefined
      ? { ...project, isFeatured: false, featuredOrder: null }
      : { ...project, isFeatured: true, featuredOrder: order }
  })
}

export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction
  if (target < 0 || target >= items.length) return items

  const next = [...items]
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}
