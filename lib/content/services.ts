import type { Service } from '@/lib/content/types'

export function stockImage(width: number, height: number, query: string) {
  return `/placeholder.svg?height=${height}&width=${width}&query=${encodeURIComponent(query)}`
}

export const services: Service[] = [
  {
    id: 'residential-construction',
    title: 'Residential Construction',
    summary: 'Homes and apartment buildings built to last.',
    description:
      'We build private homes and multi-unit apartment buildings, from foundation to finishing, with close supervision at every stage.',
    icon: 'Home',
    image: {
      src: stockImage(800, 600, 'Residential Construction, Ghana, construction, professional photo'),
      alt: 'Residential Construction',
    },
  },
  {
    id: 'commercial-construction',
    title: 'Commercial Construction',
    summary: 'Hotels, offices and business premises.',
    description:
      'We deliver commercial buildings such as hotels and office blocks, built to the standard your business and your guests expect.',
    icon: 'Building2',
    image: {
      src: stockImage(800, 600, 'Commercial Construction, Ghana, construction, professional photo'),
      alt: 'Commercial Construction',
    },
  },
  {
    id: 'institutional-buildings',
    title: 'Institutional Buildings',
    summary: 'Schools and public facilities.',
    description:
      'We construct education and public facilities, including dining halls and kitchens, meeting the requirements of government-funded projects.',
    icon: 'School',
    image: {
      src: stockImage(800, 600, 'Institutional Buildings, Ghana, construction, professional photo'),
      alt: 'Institutional Buildings',
    },
  },
  {
    id: 'industrial-buildings',
    title: 'Industrial Buildings',
    summary: 'Factories and production facilities.',
    description:
      'We build factory and production buildings designed around how your operation works.',
    icon: 'Factory',
    image: {
      src: stockImage(800, 600, 'Industrial Buildings, Ghana, construction, professional photo'),
      alt: 'Industrial Buildings',
    },
  },
  {
    id: 'project-management',
    title: 'Project Management & Supervision',
    summary: 'One team accountable from start to finish.',
    description:
      'Our project manager and supervisors plan, coordinate and inspect the work so it stays on schedule and on standard.',
    icon: 'ClipboardCheck',
    image: {
      src: stockImage(800, 600, 'Project Management & Supervision, Ghana, construction, professional photo'),
      alt: 'Project Management & Supervision',
    },
  },
  {
    id: 'renovation-extensions',
    title: 'Renovation & Extensions',
    summary: 'Upgrades to existing buildings.',
    description:
      'We renovate, extend and refurbish existing buildings with minimal disruption.',
    icon: 'Hammer',
    image: {
      src: stockImage(800, 600, 'Renovation & Extensions, Ghana, construction, professional photo'),
      alt: 'Renovation & Extensions',
    },
  },
]

export const serviceNames = services.map((service) => service.title)
