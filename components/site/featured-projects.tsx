import Link from 'next/link'
import { ProjectCard } from '@/components/site/project-card'
import { Button } from '@/components/ui/button'
import { getFeaturedProjects } from '@/lib/content/projects'
import { homeContent } from '@/lib/content/site'
import { cn } from '@/lib/utils'

export function FeaturedProjects() {
  const { featured: copy } = homeContent
  const projects = getFeaturedProjects()

  return (
    <section aria-labelledby="featured-heading" className="bg-stone py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="featured-heading" className="font-expanded text-4xl font-extrabold tracking-tight text-balance md:text-5xl">
            {copy.heading}
          </h2>
          <Button
            render={<Link href="/projects" />} nativeButton={false}
            variant="outline"
            className="btn-art-secondary h-11 self-start border-navy px-5 font-semibold text-navy hover:bg-navy hover:text-white"
          >
            {copy.linkLabel}
          </Button>
        </div>

        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <li key={project.id} className={cn(index === 0 && 'md:col-span-2 lg:row-span-2')}>
              <ProjectCard project={project} featured={index === 0} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
