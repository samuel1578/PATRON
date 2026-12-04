import type { Service } from '@/lib/content/types'

export function stockImage(width: number, height: number, query: string) {
  return `/placeholder.svg?height=${height}&width=${width}&query=${encodeURIComponent(query)}`
}

/*
 * content.md §4 (client feedback 4 Dec 2026): six services, copy verbatim.
 * #5 absorbs the client's "Construction Supervision & Quality Assurance".
 *
 * PENDING CLIENT CONFIRMATION (do not add until confirmed):
 * - 7. Civil Engineering & Infrastructure: in-house or partner engineering capability?
 * - 8. Building Design & Consultancy: in-house or partner architects/designers?
 */
export const services: Service[] = [
  {
    id: 'residential-construction',
    title: 'Residential Construction',
    summary: 'Private homes and apartment buildings, built to last.',
    description:
      'We construct private residences and multi-unit apartment buildings from foundation to finishing. Every stage, from setting out and reinforced foundations to structure, roofing and finishes, is carried out to approved drawings and specifications under close supervision. The result is a durable, well-finished home delivered with care and accountability.',
    emphasis: ['foundation to finishing', 'durable'],
    icon: 'Home',
    image: {
      src: stockImage(800, 600, 'Residential Construction, Ghana, construction, professional photo'),
      alt: 'Residential Construction',
    },
  },
  {
    id: 'commercial-construction',
    title: 'Commercial Construction',
    summary: 'Hotels, offices and business premises delivered to a professional standard.',
    description:
      'We deliver commercial buildings, including hotels, office blocks and retail premises, where quality, durability and presentation matter to your business. Our team plans and sequences the work to protect timelines, coordinates materials and specialist trades, and maintains the finish quality your clients and guests expect.',
    emphasis: ['protect timelines', 'finish quality'],
    icon: 'Building2',
    image: {
      src: stockImage(800, 600, 'Commercial Construction, Ghana, construction, professional photo'),
      alt: 'Commercial Construction',
    },
  },
  {
    id: 'institutional-buildings',
    title: 'Institutional Buildings',
    summary: 'Schools and public facilities that meet public-sector requirements.',
    description:
      'We construct education and public facilities, including classroom blocks, dining halls and kitchens, for public and private institutions. We work to the specifications and documentation requirements of government-funded projects, including GETFund, with disciplined site management, quality checks and accountable reporting at every stage.',
    emphasis: ['GETFund', 'accountable reporting'],
    icon: 'School',
    image: {
      src: stockImage(800, 600, 'Institutional Buildings, Ghana, construction, professional photo'),
      alt: 'Institutional Buildings',
    },
  },
  {
    id: 'industrial-buildings',
    title: 'Industrial Buildings',
    summary: 'Factories and production facilities built around your operations.',
    description:
      'We build factories, warehouses and production facilities designed around how your operation works. Structural integrity, floor loads, layout and access are planned from the outset, so the finished building supports efficient, safe and reliable production.',
    emphasis: ['Structural integrity', 'reliable production'],
    icon: 'Factory',
    image: {
      src: stockImage(800, 600, 'Industrial Buildings, Ghana, construction, professional photo'),
      alt: 'Industrial Buildings',
    },
  },
  {
    id: 'project-management',
    title: 'Project Management, Supervision & Quality Assurance',
    summary: 'One accountable team from planning to handover.',
    description:
      'Our project manager and site supervisors plan, coordinate and inspect the work to keep every project on schedule, within scope and to standard. We check materials and workmanship at each stage, enforce site safety, and keep clients informed with clear progress updates through to handover.',
    emphasis: ['on schedule', 'within scope'],
    icon: 'ClipboardCheck',
    image: {
      src: stockImage(800, 600, 'Project Management, Supervision & Quality Assurance, Ghana, construction, professional photo'),
      alt: 'Project Management, Supervision & Quality Assurance',
    },
  },
  {
    id: 'renovation-extensions',
    title: 'Renovation & Extensions',
    summary: 'Upgrades, refurbishments and extensions to existing buildings.',
    description:
      'We renovate, refurbish and extend existing residential, commercial and institutional buildings. Each job starts with an assessment of the existing structure, followed by work planned to integrate new construction safely and to minimise disruption to occupants and operations.',
    emphasis: ['assessment', 'minimise disruption'],
    icon: 'Hammer',
    image: {
      src: stockImage(800, 600, 'Renovation & Extensions, Ghana, construction, professional photo'),
      alt: 'Renovation & Extensions',
    },
  },
]

export const serviceNames = services.map((service) => service.title)
