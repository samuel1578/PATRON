import type { Metadata } from 'next'
import { ProjectForm } from '@/components/admin/project-form'

export const metadata: Metadata = {
  title: 'Edit project — PATRON Admin',
}

type EditProjectPageProps = {
  params: Promise<{ id: string }>
}

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  const { id } = await params
  return <ProjectForm projectId={id} />
}
