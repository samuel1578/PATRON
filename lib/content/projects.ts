import { stockImage } from '@/lib/content/services'
import type { Category, Project, ProjectStatus } from '@/lib/content/types'

export const categories: Category[] = [
  { id: 'commercial', name: 'Commercial', slug: 'commercial' },
  { id: 'industrial', name: 'Industrial', slug: 'industrial' },
  { id: 'residential', name: 'Residential', slug: 'residential' },
  { id: 'institutional', name: 'Institutional', slug: 'institutional' },
]

const demoHotelAlt = 'Hotel building (demo image)'
const demoFactoryAlt = 'Factory building (demo image)'
const demoApartmentAlt = 'Apartment building (demo image)'

export const projects: Project[] = [
  {
    id: 'prj-atiavi-shs',
    slug: 'atiavi-shs-dining-hall-kitchen',
    title: 'Atiavi Senior High School Dining Hall & Kitchen',
    summary:
      'A new dining hall and kitchen for Atiavi Senior High School, funded by GETFund and currently under construction.',
    description: [
      'PATRON is building a new dining hall and kitchen for Atiavi Senior High School under the Ghana Education Trust Fund (GETFund).',
      'Work is currently at foundation stage. Our crew has set out the site, prepared materials and is fixing the column reinforcement ahead of concreting.',
      'Our crew works in helmets and high-visibility vests, in line with our commitment to safety.',
    ],
    location: 'Atiavi, Volta Region',
    status: 'ongoing',
    year: null,
    categoryId: 'institutional',
    client: 'Ghana Education Trust Fund (GETFund)',
    cover: {
      src: '/images/projects/atiavi-shs-03-column-reinforcement.jpg',
      alt: 'Workers fixing column reinforcement cages at the Atiavi SHS site',
    },
    gallery: [
      {
        src: '/images/projects/atiavi-shs-03-column-reinforcement.jpg',
        alt: 'Workers fixing column reinforcement cages at the Atiavi SHS site',
      },
      {
        src: '/images/projects/atiavi-shs-04-reinforcement-crew.jpg',
        alt: 'Three PATRON workers in helmets and vests setting steel reinforcement',
      },
      {
        src: '/images/projects/atiavi-shs-05-foundation-works.jpg',
        alt: 'Foundation works with reinforcement cages along the excavated slope',
      },
      {
        src: '/images/projects/atiavi-shs-01-materials-on-site.jpg',
        alt: 'Cement bags and a concrete mixer ready on the Atiavi SHS site',
      },
      {
        src: '/images/projects/atiavi-shs-02-site-setting-out.jpg',
        alt: 'Site setting out with concrete blocks stacked on the Atiavi SHS site',
      },
    ],
    isPublished: true,
    isFeatured: true,
    featuredOrder: 1,
  },
  {
    id: 'prj-miklin-accra',
    slug: 'miklin-hotel-accra',
    title: 'Miklin Hotel, Accra',
    summary: 'Construction of the Miklin Hotel in Accra, delivered by PATRON.',
    description: [
      'PATRON built the Miklin Hotel in Accra, a hospitality project delivered to a standard fit for guests.',
    ],
    location: 'Accra, Greater Accra Region',
    status: 'completed',
    year: null,
    categoryId: 'commercial',
    cover: {
      src: stockImage(1200, 800, 'modern hotel building exterior Accra Ghana'),
      alt: demoHotelAlt,
    },
    gallery: [
      { src: stockImage(1200, 800, 'modern hotel building exterior Accra Ghana'), alt: demoHotelAlt },
      { src: stockImage(1200, 800, 'hotel lobby interior'), alt: demoHotelAlt },
      { src: stockImage(1200, 800, 'hotel building at dusk'), alt: demoHotelAlt },
    ],
    isPublished: true,
    isFeatured: true,
    featuredOrder: 2,
  },
  {
    id: 'prj-miklin-kumasi',
    slug: 'miklin-hotel-kumasi',
    title: 'Miklin Hotel, Kumasi',
    summary: 'Construction of the Miklin Hotel in Kumasi, delivered by PATRON.',
    description: [
      'PATRON built the Miklin Hotel in Kumasi, our second project for the Miklin brand.',
    ],
    location: 'Kumasi, Ashanti Region',
    status: 'completed',
    year: null,
    categoryId: 'commercial',
    cover: {
      src: stockImage(1200, 800, 'hotel building exterior Kumasi Ghana'),
      alt: demoHotelAlt,
    },
    gallery: [
      { src: stockImage(1200, 800, 'hotel building exterior Kumasi Ghana'), alt: demoHotelAlt },
      { src: stockImage(1200, 800, 'hotel facade with balconies'), alt: demoHotelAlt },
      { src: stockImage(1200, 800, 'hotel entrance'), alt: demoHotelAlt },
    ],
    isPublished: true,
    isFeatured: true,
    featuredOrder: 3,
  },
  {
    id: 'prj-valley-fresh',
    slug: 'valley-fresh-water-dodowa',
    title: 'Valley Fresh Water Factory, Dodowa',
    summary: 'Construction of the Valley Fresh Water production facility in Dodowa.',
    description: [
      'PATRON built the production facility for Valley Fresh Water company in Dodowa.',
    ],
    location: 'Dodowa, Greater Accra Region',
    status: 'completed',
    year: null,
    categoryId: 'industrial',
    cover: {
      src: stockImage(1200, 800, 'water bottling factory building Ghana'),
      alt: demoFactoryAlt,
    },
    gallery: [
      { src: stockImage(1200, 800, 'water bottling factory building Ghana'), alt: demoFactoryAlt },
      { src: stockImage(1200, 800, 'industrial warehouse exterior'), alt: demoFactoryAlt },
      { src: stockImage(1200, 800, 'factory production hall'), alt: demoFactoryAlt },
    ],
    isPublished: true,
    isFeatured: true,
    featuredOrder: 4,
  },
  {
    id: 'prj-apartments-japan',
    slug: 'apartments-japan-embassy-accra',
    title: 'Apartments Opposite the Embassy of Japan, Accra',
    summary: 'A residential apartment building in Accra, located opposite the Embassy of Japan.',
    description: [
      'PATRON built this apartment building in Accra, directly opposite the Embassy of Japan.',
    ],
    location: 'Accra, Greater Accra Region',
    status: 'completed',
    year: null,
    categoryId: 'residential',
    cover: {
      src: stockImage(1200, 800, 'modern apartment building Accra'),
      alt: demoApartmentAlt,
    },
    gallery: [
      { src: stockImage(1200, 800, 'modern apartment building Accra'), alt: demoApartmentAlt },
      { src: stockImage(1200, 800, 'apartment balcony facade'), alt: demoApartmentAlt },
      { src: stockImage(1200, 800, 'residential building courtyard'), alt: demoApartmentAlt },
    ],
    isPublished: true,
    isFeatured: true,
    featuredOrder: 5,
  },
]

const statusRank: Record<ProjectStatus, number> = { ongoing: 0, completed: 1 }

export function sortProjects(list: Project[]): Project[] {
  return [...list].sort((a, b) => statusRank[a.status] - statusRank[b.status])
}

export function getPublishedProjects(list: Project[] = projects): Project[] {
  return sortProjects(list.filter((project) => project.isPublished))
}

export function getFeaturedProjects(list: Project[] = projects): Project[] {
  return list
    .filter((project) => project.isPublished && project.isFeatured)
    .sort((a, b) => (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0))
}

export function getProjectBySlug(slug: string, list: Project[] = projects): Project | undefined {
  return list.find((project) => project.isPublished && project.slug === slug)
}

export function getCategoryById(id: string, list: Category[] = categories): Category | undefined {
  return list.find((category) => category.id === id)
}

export function getProjectStatusLabel(status: ProjectStatus): string {
  return status === 'ongoing' ? 'Ongoing' : 'Completed'
}

export function getProjectYearLabel(project: Pick<Project, 'status' | 'year'>): string {
  if (project.status === 'ongoing') return 'Ongoing'
  return project.year ? String(project.year) : 'Completed'
}
