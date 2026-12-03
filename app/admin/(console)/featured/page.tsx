import type { Metadata } from 'next'
import { FeaturedManager } from '@/components/admin/featured-manager'

export const metadata: Metadata = {
  title: 'Featured on Home — PATRON Admin',
}

export default function AdminFeaturedPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight text-navy">Featured on Home</h1>
      <FeaturedManager />
    </div>
  )
}
