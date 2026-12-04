import type { MetadataRoute } from 'next'
import { getPublishedProjects } from '@/lib/content/projects'
import { brand } from '@/lib/content/site'

const BASE = `https://${brand.domain}`

/** Public pages only; /admin is excluded. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/about', '/services', '/projects', '/contact'].map((path) => ({ url: `${BASE}${path === '/' ? '' : path}` }))
  const projects = getPublishedProjects().map((project) => ({ url: `${BASE}/projects/${project.slug}` }))
  return [...pages, ...projects]
}
