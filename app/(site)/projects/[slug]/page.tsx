import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CtaBand } from '@/components/site/cta-band'
import { ProjectBuildStatus } from '@/components/site/project-build-status'
import { ProjectCard } from '@/components/site/project-card'
import { ProjectGallery } from '@/components/site/project-gallery'
import { ProjectHeader } from '@/components/site/project-header'
import { ProjectTitleBlock } from '@/components/site/project-title-block'
import { ProjectProgressPoster } from '@/components/three/posters/project-progress-poster'
import { projectStage, projectTypology } from '@/components/three/scenes/project-progress-data'
import {
  getCategoryById,
  getProjectBySlug,
  getProjectYearLabel,
  getPublishedProjects,
  getProjectStatusLabel,
} from '@/lib/content/projects'
import { projectsPageContent } from '@/lib/content/site'

type ProjectPageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getPublishedProjects().map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) return { title: 'Project not found' }

  return {
    title: `${project.title} — PATRON Construction Company Ltd.`,
    description: project.summary,
    openGraph: { images: [project.cover.src] },
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) notFound()

  const category = getCategoryById(project.categoryId)
  const related = getPublishedProjects()
    .filter((candidate) => candidate.id !== project.id)
    .slice(0, 3)
  const { detail } = projectsPageContent

  const facts = [
    { label: 'Location', value: project.location },
    { label: 'Status', value: getProjectStatusLabel(project.status) },
    { label: 'Year', value: getProjectYearLabel(project) },
    ...(category ? [{ label: 'Category', value: category.name }] : []),
    ...(project.client ? [{ label: 'Client', value: project.client }] : []),
  ]

  const typology = projectTypology(project)
  const stage = projectStage(project)

  return (
    <>
      <ProjectHeader project={project} />

      <section aria-label={detail.factsHeading} className="bg-stone py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 md:px-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-7">
            <ProjectBuildStatus
              typology={typology}
              stage={stage}
              stageLabel={stage === 'complete' ? getProjectStatusLabel(project.status) : detail.currentStageFoundation}
              sceneLabel={stage === 'complete' ? detail.sceneLabelComplete : detail.sceneLabelFoundation}
              poster={<ProjectProgressPoster typology={typology} stage={stage} />}
            />
          </div>
          <div className="lg:col-span-5">
            <ProjectTitleBlock facts={facts} />
          </div>
        </div>
      </section>

      <section className="bg-background py-16 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 md:px-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <ProjectGallery images={project.gallery} title={project.title} />
          </div>
          <div className="flex flex-col gap-5 lg:col-span-5">
            <h2 className="font-expanded text-2xl font-extrabold tracking-tight text-navy md:text-3xl">{detail.aboutHeading}</h2>
            {project.description.map((paragraph) => (
              <p key={paragraph} className="text-lg leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section aria-labelledby="more-projects-heading" className="bg-stone py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <h2 id="more-projects-heading" className="mb-10 font-expanded text-3xl font-extrabold tracking-tight text-navy">
              {detail.moreHeading}
            </h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.id}>
                  <ProjectCard project={item} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand />
    </>
  )
}
