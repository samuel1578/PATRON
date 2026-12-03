import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CtaBand } from '@/components/site/cta-band'
import { PageHeader } from '@/components/site/page-header'
import { ProjectsBrowser } from '@/components/site/projects-browser'
import { ProjectsMap } from '@/components/site/projects-map'
import { ProjectsMapPoster } from '@/components/three/posters/projects-map-poster'
import { Skeleton } from '@/components/ui/skeleton'
import { categories, getPublishedProjects } from '@/lib/content/projects'
import { projectsPageContent, seoContent } from '@/lib/content/site'
import { getProjectSites } from '@/lib/geo/project-sites'

export const metadata: Metadata = {
  title: seoContent.projects.title,
  description: seoContent.projects.description,
}

export default function ProjectsPage() {
  const projects = getPublishedProjects()

  return (
    <>
      <PageHeader heading={projectsPageContent.heading} intro={projectsPageContent.intro} compact />
      <Suspense
        fallback={
          <>
            {/* Static first paint: the map poster and pins, then grid skeletons. */}
            <ProjectsMap sites={getProjectSites(projects)} activeLocation={null} poster={<ProjectsMapPoster />} />
            <div className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:grid-cols-2 md:px-8 md:py-20 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="aspect-[4/3] w-full rounded-none" />
              ))}
            </div>
          </>
        }
      >
        <ProjectsBrowser projects={projects} categories={categories} mapPoster={<ProjectsMapPoster />} />
      </Suspense>
      <CtaBand />
    </>
  )
}
