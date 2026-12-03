'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAdminStore } from '@/lib/admin/admin-store'
import {
  FEATURED_LIMIT_MESSAGE,
  MAX_FEATURED_PROJECTS,
  getFeaturedProjects,
  setProjectFeatured,
} from '@/lib/admin/project-utils'
import { getProjectStatusLabel } from '@/lib/content/projects'
import type { Project } from '@/lib/content/types'

export function ProjectsTable() {
  const { projects, categories, setProjects } = useAdminStore()
  const [query, setQuery] = useState('')

  const visibleProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return projects.filter((project) => project.title.toLowerCase().includes(normalizedQuery))
  }, [projects, query])

  const categoryNameById = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  )

  function updateProject(id: string, patch: Partial<Project>) {
    setProjects((current) => current.map((project) => (project.id === id ? { ...project, ...patch } : project)))
  }

  function handleFeaturedChange(project: Project, featured: boolean) {
    const featuredCount = getFeaturedProjects(projects).length
    if (featured && !project.isFeatured && featuredCount >= MAX_FEATURED_PROJECTS) {
      toast.error(FEATURED_LIMIT_MESSAGE)
      return
    }
    setProjects((current) => setProjectFeatured(current, project.id, featured))
  }

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 border border-dashed border-border p-10">
        <p className="text-lg font-semibold text-navy">No projects yet.</p>
        <Link href="/admin/projects/new" className="font-semibold text-navy underline underline-offset-4">
          Add your first project
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-sm">
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by title"
          aria-label="Search projects by title"
        />
      </div>
      {visibleProjects.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">No projects match your search.</p>
      ) : (
        <div className="overflow-x-auto border border-border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Cover</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Published</TableHead>
                <TableHead>Featured</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleProjects.map((project, index) => (
                <TableRow key={project.id} className="admin-row-enter" style={{ '--i': index } as React.CSSProperties}>
                  <TableCell>
                    <div className="relative h-12 w-16 overflow-hidden bg-secondary">
                      <Image
                        src={project.cover.src}
                        alt={project.cover.alt}
                        fill
                        unoptimized
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Link href={`/admin/projects/${project.id}`} className="font-semibold text-navy underline-offset-4 hover:underline">
                      {project.title}
                    </Link>
                  </TableCell>
                  <TableCell>{categoryNameById.get(project.categoryId) ?? 'Uncategorised'}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        project.status === 'ongoing'
                          ? 'border-gold text-navy'
                          : 'border-navy text-navy'
                      }
                    >
                      {getProjectStatusLabel(project.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={project.isPublished}
                      onCheckedChange={(checked) => updateProject(project.id, { isPublished: checked })}
                      aria-label={`Published: ${project.title}`}
                    />
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={project.isFeatured}
                      onCheckedChange={(checked) => handleFeaturedChange(project, checked)}
                      aria-label={`Featured on Home: ${project.title}`}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
