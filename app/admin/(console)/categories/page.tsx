import type { Metadata } from 'next'
import { CategoriesManager } from '@/components/admin/categories-manager'

export const metadata: Metadata = {
  title: 'Categories — PATRON Admin',
}

export default function AdminCategoriesPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight text-navy">Categories</h1>
      <CategoriesManager />
    </div>
  )
}
