import type { Metadata } from 'next'
import Link from 'next/link'
import { ProjectsTable } from '@/components/admin/projects-table'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Projects — PATRON Admin',
}

export default function AdminProjectsPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-navy">Projects</h1>
        <Button render={<Link href="/admin/projects/new" />} nativeButton={false} className="bg-gold font-semibold text-navy hover:bg-gold/90">
          Add project
        </Button>
      </header>
      <ProjectsTable />
    </div>
  )
}
