export type ProjectStatus = 'completed' | 'ongoing'

export type ProjectImage = {
  src: string
  alt: string
}

export type Category = {
  id: string
  name: string
  slug: string
}

export type Project = {
  id: string
  slug: string
  title: string
  summary: string
  description: string[]
  location: string
  status: ProjectStatus
  year: number | null
  categoryId: string
  client?: string
  cover: ProjectImage
  gallery: ProjectImage[]
  isPublished: boolean
  isFeatured: boolean
  featuredOrder: number | null
}

export type ServiceIconName =
  | 'Home'
  | 'Building2'
  | 'School'
  | 'Factory'
  | 'ClipboardCheck'
  | 'Hammer'

export type Service = {
  id: string
  title: string
  summary: string
  description: string
  /**
   * Exact phrases from `description` that glow for emphasis on /services
   * (<GlowText>). 3 to 5 words in total per service.
   */
  emphasis: readonly string[]
  icon: ServiceIconName
  image: ProjectImage
}
