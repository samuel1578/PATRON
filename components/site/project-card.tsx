import { MapPinIcon } from '@/components/icons'
import Link from 'next/link'
import { Reveal } from '@/components/site/reveal'
import { SafeImage } from '@/components/site/safe-image'
import {
  getCategoryById,
  getProjectStatusLabel,
  getProjectYearLabel,
} from '@/lib/content/projects'
import type { Project } from '@/lib/content/types'
import { cn } from '@/lib/utils'

type ProjectCardProps = {
  project: Project
  featured?: boolean
}

export function ProjectCard({ project, featured = false }: ProjectCardProps) {
  const category = getCategoryById(project.categoryId)
  const isOngoing = project.status === 'ongoing'

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden border-b-4 border-gold bg-card ring-1 ring-border transition-shadow duration-[var(--duration-ui)] hover:ring-navy/40"
    >
      {/* Image reveals by clip-path on enter; slow ken-burns on hover, no card lift. */}
      <Reveal variant="clip" className={cn('relative overflow-hidden bg-secondary', featured ? 'aspect-[16/10]' : 'aspect-[4/3]')}>
        <SafeImage
          src={project.cover.src}
          alt={project.cover.alt}
          sizes={featured ? '(min-width: 1024px) 66vw, 100vw' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'}
          className="object-cover [transition:scale_1200ms_var(--ease-standard),clip-path_var(--duration-reveal)_var(--ease-standard)] group-hover:scale-[1.04]"
        />
        <span
          className={cn(
            'absolute left-4 top-4 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em]',
            isOngoing ? 'pulse-once bg-gold text-navy' : 'bg-navy text-white',
          )}
        >
          {getProjectStatusLabel(project.status)}
        </span>
      </Reveal>

      <div className="flex flex-1 flex-col gap-3 p-6">
        {category ? (
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{category.name}</p>
        ) : null}
        <h3 className="font-heading text-xl font-semibold leading-snug text-navy text-balance">{project.title}</h3>
        <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <MapPinIcon className="size-4 shrink-0" aria-hidden="true" />
          {project.location}
        </p>
        <p className="mt-auto border-t border-border pt-4 text-sm font-semibold text-navy">
          {getProjectYearLabel(project)}
        </p>
      </div>
    </Link>
  )
}
