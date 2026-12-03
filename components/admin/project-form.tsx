'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { ArrowDownIcon, ArrowUpIcon, TrashIcon } from '@/components/icons'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useAdminStore } from '@/lib/admin/admin-store'
import {
  FEATURED_LIMIT_MESSAGE,
  GALLERY_LIMIT_MESSAGE,
  MAX_FEATURED_PROJECTS,
  MAX_GALLERY_IMAGES,
  getFeaturedProjects,
  moveItem,
  renumberFeatured,
  slugify,
} from '@/lib/admin/project-utils'
import { getProjectStatusLabel } from '@/lib/content/projects'
import type { Project, ProjectImage, ProjectStatus } from '@/lib/content/types'

const SUMMARY_MAX_LENGTH = 200
const PROJECT_STATUSES: ProjectStatus[] = ['ongoing', 'completed']
const selectClassName = 'h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground'

type ProjectFormField = 'title' | 'summary' | 'description' | 'location' | 'cover' | 'gallery'
type FormErrors = Partial<Record<ProjectFormField, string>>

type ProjectFormProps = {
  projectId?: string
}

export function ProjectForm({ projectId }: ProjectFormProps) {
  const { projects, categories } = useAdminStore()

  if (!projectId) {
    return <ProjectEditor key="new-project" defaultCategoryId={categories[0]?.id ?? ''} />
  }

  const existing = projects.find((project) => project.id === projectId)
  if (!existing) {
    return (
      <div className="flex flex-col items-start gap-4">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-navy">Project not found</h1>
        <p className="text-muted-foreground">This project may have been deleted.</p>
        <Button render={<Link href="/admin" />} nativeButton={false} className="bg-navy text-white hover:bg-navy/90">
          Back to projects
        </Button>
      </div>
    )
  }

  return <ProjectEditor key={existing.id} existing={existing} defaultCategoryId={existing.categoryId} />
}

type ProjectEditorProps = {
  existing?: Project
  defaultCategoryId: string
}

function ProjectEditor({ existing, defaultCategoryId }: ProjectEditorProps) {
  const router = useRouter()
  const { projects, categories, setProjects } = useAdminStore()
  const isNew = !existing

  const [draft, setDraft] = useState<Project>(
    () =>
      existing ?? {
        id: `project-${crypto.randomUUID()}`,
        slug: '',
        title: '',
        summary: '',
        description: [],
        location: '',
        status: 'ongoing',
        year: null,
        categoryId: defaultCategoryId,
        client: '',
        cover: { src: '', alt: '' },
        gallery: [],
        isPublished: true,
        isFeatured: false,
        featuredOrder: null,
      },
  )
  const [descriptionText, setDescriptionText] = useState(() => draft.description.join('\n\n'))
  const [baseline] = useState(() => JSON.stringify({ draft, descriptionText: draft.description.join('\n\n') }))
  const [errors, setErrors] = useState<FormErrors>({})
  const [galleryNotice, setGalleryNotice] = useState<string | null>(null)

  const isDirty = JSON.stringify({ draft, descriptionText }) !== baseline

  useEffect(() => {
    function warnBeforeUnload(event: BeforeUnloadEvent) {
      if (isDirty) event.preventDefault()
    }
    window.addEventListener('beforeunload', warnBeforeUnload)
    return () => window.removeEventListener('beforeunload', warnBeforeUnload)
  }, [isDirty])

  function updateDraft(patch: Partial<Project>) {
    setDraft((current) => ({ ...current, ...patch }))
  }

  function handleCoverChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setDraft((current) => ({ ...current, cover: { src: URL.createObjectURL(file), alt: current.cover.alt } }))
    setErrors((current) => ({ ...current, cover: undefined }))
  }

  function handleGalleryChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    const availableSlots = Math.max(MAX_GALLERY_IMAGES - draft.gallery.length, 0)
    if (files.length > availableSlots) setGalleryNotice(GALLERY_LIMIT_MESSAGE)

    const added: ProjectImage[] = files
      .slice(0, availableSlots)
      .map((file) => ({ src: URL.createObjectURL(file), alt: '' }))
    if (added.length > 0) updateDraft({ gallery: [...draft.gallery, ...added] })
  }

  function updateGalleryImage(index: number, patch: Partial<ProjectImage>) {
    setDraft((current) => ({
      ...current,
      gallery: current.gallery.map((image, imageIndex) => (imageIndex === index ? { ...image, ...patch } : image)),
    }))
  }

  function removeGalleryImage(index: number) {
    setDraft((current) => ({ ...current, gallery: current.gallery.filter((_, imageIndex) => imageIndex !== index) }))
  }

  function moveGalleryImage(index: number, direction: -1 | 1) {
    setDraft((current) => ({ ...current, gallery: moveItem(current.gallery, index, direction) }))
  }

  function handleFeaturedChange(checked: boolean) {
    const otherFeaturedCount = getFeaturedProjects(projects).filter((project) => project.id !== draft.id).length
    if (checked && otherFeaturedCount >= MAX_FEATURED_PROJECTS) {
      toast.error(FEATURED_LIMIT_MESSAGE)
      return
    }
    updateDraft({ isFeatured: checked })
  }

  function validate(): FormErrors {
    const nextErrors: FormErrors = {}
    if (!draft.title.trim()) nextErrors.title = 'Enter a project title.'
    if (!draft.summary.trim()) nextErrors.summary = 'Enter a short summary.'
    if (!descriptionText.trim()) nextErrors.description = 'Enter a project description.'
    if (!draft.location.trim()) nextErrors.location = 'Enter a project location.'
    if (!draft.cover.src) nextErrors.cover = 'Add a cover image.'
    else if (!draft.cover.alt.trim()) nextErrors.cover = 'Add alt text for the cover image.'
    if (draft.gallery.some((image) => !image.alt.trim())) {
      nextErrors.gallery = 'Add alt text for every gallery photo.'
    }
    return nextErrors
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Check the highlighted fields and try again.')
      return
    }

    const saved: Project = {
      ...draft,
      title: draft.title.trim(),
      slug: slugify(draft.title),
      summary: draft.summary.trim(),
      description: descriptionText
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
      location: draft.location.trim(),
      year: draft.status === 'completed' ? draft.year : null,
      client: draft.client?.trim() || undefined,
    }

    setProjects((current) =>
      renumberFeatured(
        isNew ? [...current, saved] : current.map((project) => (project.id === saved.id ? saved : project)),
      ),
    )
    toast.success(isNew ? 'Project added' : 'Project saved')
    router.push('/admin')
  }

  function handleCancel() {
    if (isDirty && !window.confirm('You have unsaved changes. Leave without saving?')) return
    router.push('/admin')
  }

  function handleDelete() {
    if (!existing) return
    setProjects((current) => renumberFeatured(current.filter((project) => project.id !== existing.id)))
    toast.success('Project deleted')
    router.push('/admin')
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <Link href="/admin" className="text-sm font-semibold text-navy underline-offset-4 hover:underline">
            Back to projects
          </Link>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-navy">
            {isNew ? 'Add project' : 'Edit project'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" className="bg-gold font-semibold text-navy hover:bg-gold/90">
            Save project
          </Button>
          <Button type="button" variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
        </div>
      </header>

      <div className="grid gap-10 xl:grid-cols-3">
        <div className="flex flex-col gap-8 xl:col-span-2">
          <FormField id="project-title" label="Title" error={errors.title}>
            <Input
              id="project-title"
              value={draft.title}
              onChange={(event) => updateDraft({ title: event.target.value })}
              aria-invalid={errors.title ? true : undefined}
            />
            <p className="text-sm text-muted-foreground">
              Slug: <span className="font-mono">{slugify(draft.title) || 'generated from the title'}</span>
            </p>
          </FormField>

          <FormField
            id="project-summary"
            label="Summary"
            error={errors.summary}
            hint={`${draft.summary.length}/${SUMMARY_MAX_LENGTH} characters`}
          >
            <Textarea
              id="project-summary"
              rows={3}
              maxLength={SUMMARY_MAX_LENGTH}
              value={draft.summary}
              onChange={(event) => updateDraft({ summary: event.target.value })}
              aria-invalid={errors.summary ? true : undefined}
            />
          </FormField>

          <FormField
            id="project-description"
            label="Description"
            error={errors.description}
            hint="Separate paragraphs with a blank line."
          >
            <Textarea
              id="project-description"
              rows={8}
              value={descriptionText}
              onChange={(event) => setDescriptionText(event.target.value)}
              aria-invalid={errors.description ? true : undefined}
            />
          </FormField>

          <div className="grid gap-8 md:grid-cols-2">
            <FormField id="project-location" label="Location" error={errors.location}>
              <Input
                id="project-location"
                value={draft.location}
                onChange={(event) => updateDraft({ location: event.target.value })}
                aria-invalid={errors.location ? true : undefined}
              />
            </FormField>
            <FormField id="project-client" label="Client / funder (optional)">
              <Input
                id="project-client"
                value={draft.client ?? ''}
                onChange={(event) => updateDraft({ client: event.target.value })}
              />
            </FormField>
            <FormField id="project-status" label="Status">
              <select
                id="project-status"
                className={selectClassName}
                value={draft.status}
                onChange={(event) => updateDraft({ status: event.target.value as ProjectStatus })}
              >
                {PROJECT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {getProjectStatusLabel(status)}
                  </option>
                ))}
              </select>
            </FormField>
            {draft.status === 'completed' ? (
              <FormField id="project-year" label="Year completed">
                <Input
                  id="project-year"
                  type="number"
                  inputMode="numeric"
                  min={1900}
                  max={2100}
                  value={draft.year ?? ''}
                  onChange={(event) =>
                    updateDraft({ year: event.target.value === '' ? null : Number(event.target.value) })
                  }
                />
              </FormField>
            ) : null}
            <FormField id="project-category" label="Category">
              <select
                id="project-category"
                className={selectClassName}
                value={draft.categoryId}
                onChange={(event) => updateDraft({ categoryId: event.target.value })}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField
            id="project-gallery-upload"
            label="Gallery"
            error={errors.gallery}
            hint="Add up to 20 photos. Photos from your phone are fine. Previews stay in this browser session only."
          >
            <Input
              id="project-gallery-upload"
              type="file"
              accept="image/*"
              multiple
              onChange={handleGalleryChange}
              disabled={draft.gallery.length >= MAX_GALLERY_IMAGES}
            />
            {galleryNotice ? (
              <p role="status" className="text-sm text-navy">
                {galleryNotice}
              </p>
            ) : null}
            {draft.gallery.length > 0 ? (
              <ul className="flex flex-col gap-3">
                {draft.gallery.map((image, index) => (
                  <li key={`${image.src}-${index}`} className="flex flex-wrap items-center gap-4 border border-border bg-background p-3">
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden bg-secondary">
                      <Image src={image.src} alt="" fill unoptimized sizes="96px" className="object-cover" />
                    </div>
                    <div className="flex min-w-48 flex-1 flex-col gap-2">
                      <Label htmlFor={`gallery-alt-${index}`} className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                        Alt text, photo {index + 1}
                      </Label>
                      <Input
                        id={`gallery-alt-${index}`}
                        value={image.alt}
                        onChange={(event) => updateGalleryImage(index, { alt: event.target.value })}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Move photo ${index + 1} up`}
                        disabled={index === 0}
                        onClick={() => moveGalleryImage(index, -1)}
                      >
                        <ArrowUpIcon aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Move photo ${index + 1} down`}
                        disabled={index === draft.gallery.length - 1}
                        onClick={() => moveGalleryImage(index, 1)}
                      >
                        <ArrowDownIcon aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Remove photo ${index + 1}`}
                        onClick={() => removeGalleryImage(index)}
                      >
                        <TrashIcon aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </FormField>
        </div>

        <aside className="flex flex-col gap-8">
          <FormField id="project-cover-upload" label="Cover image" error={errors.cover}>
            <Input id="project-cover-upload" type="file" accept="image/*" onChange={handleCoverChange} />
            {draft.cover.src ? (
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
                <Image src={draft.cover.src} alt="" fill unoptimized sizes="360px" className="object-cover" />
              </div>
            ) : null}
            <FormField id="project-cover-alt" label="Cover alt text">
              <Input
                id="project-cover-alt"
                value={draft.cover.alt}
                onChange={(event) => updateDraft({ cover: { ...draft.cover, alt: event.target.value } })}
              />
            </FormField>
          </FormField>

          <div className="flex flex-col gap-5 border-t border-border pt-6">
            <SwitchRow
              id="project-published"
              label="Published"
              description="Show this project on the public site."
              checked={draft.isPublished}
              onCheckedChange={(checked) => updateDraft({ isPublished: checked })}
            />
            <SwitchRow
              id="project-featured"
              label="Featured on Home"
              description={`Up to ${MAX_FEATURED_PROJECTS} projects appear on the home page.`}
              checked={draft.isFeatured}
              onCheckedChange={handleFeaturedChange}
            />
          </div>

          {existing ? (
            <div className="border-t border-border pt-6">
              <AlertDialog>
                <AlertDialogTrigger render={<Button type="button" variant="destructive" className="w-full" />}>
                  Delete project
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this project?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This removes the project and all its photos. This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={handleDelete}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ) : null}
        </aside>
      </div>
    </form>
  )
}

type FormFieldProps = {
  id: string
  label: string
  error?: string
  hint?: string
  children: ReactNode
}

function FormField({ id, label, error, hint, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="font-semibold text-navy">
        {label}
      </Label>
      {children}
      {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

type SwitchRowProps = {
  id: string
  label: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

function SwitchRow({ id, label, description, checked, onCheckedChange }: SwitchRowProps) {
  return (
    <div className="flex items-center justify-between gap-6">
      <div className="flex flex-col gap-1">
        <Label htmlFor={id} className="font-semibold text-navy">
          {label}
        </Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  )
}
