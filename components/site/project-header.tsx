import Link from 'next/link'
import { MapPinIcon } from '@/components/icons'
import { SafeImage } from '@/components/site/safe-image'
import { getProjectStatusLabel } from '@/lib/content/projects'
import { projectsPageContent } from '@/lib/content/site'
import type { Project } from '@/lib/content/types'
import { cn } from '@/lib/utils'

/**
 * Plan §4.4 #1: full-bleed cover with a navy gradient, breadcrumb, status
 * badge, title (clip rise) and location. The cover settles from a slight
 * scale; both are CSS only and static under reduced motion.
 */
export function ProjectHeader({ project }: { project: Project }) {
  const { detail } = projectsPageContent
  const ongoing = project.status === 'ongoing'

  return (
    <section className="relative isolate flex min-h-[60svh] items-end overflow-hidden bg-navy text-white md:min-h-[68svh]">
      <div className="hero-settle absolute inset-0 -z-20">
        <SafeImage src={project.cover.src} alt={project.cover.alt} sizes="100vw" priority />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(23_43_77/0.95)_0%,rgb(23_43_77/0.7)_40%,rgb(23_43_77/0.15)_75%),linear-gradient(to_bottom,rgb(23_43_77/0.55),transparent_30%)]"
      />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pb-12 pt-28 md:px-8 md:pb-16">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-white/75">
            <li>
              <Link href="/projects" className="underline-offset-4 hover:text-white hover:underline">
                {detail.breadcrumbRoot}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-white">
              {project.title}
            </li>
          </ol>
        </nav>
        <p
          className={cn(
            'self-start px-3 py-1 text-xs font-bold uppercase tracking-[0.16em]',
            ongoing ? 'bg-gold text-navy' : 'bg-white text-navy',
          )}
        >
          {getProjectStatusLabel(project.status)}
        </p>
        <h1 className="page-title max-w-5xl overflow-hidden pb-[0.08em] font-expanded text-4xl font-extrabold leading-[1.05] tracking-tight text-balance md:text-6xl">
          <span className="block">{project.title}</span>
        </h1>
        <p className="flex items-center gap-2 text-lg text-white/85">
          <MapPinIcon className="size-5 text-gold" />
          {project.location}
        </p>
        <p className="max-w-2xl text-lg leading-relaxed text-white/85">{project.summary}</p>
      </div>
    </section>
  )
}
