/**
 * Management team (content.md §4A.6), rendered on /about#management.
 * Photos are not supplied yet: `photo: null` renders the reserved 4:5
 * placeholder frame, and a real photo drops into the same frame later with
 * no layout change.
 */
export type TeamMember = {
  id: string
  order: number
  name: string
  title: string
  responsibilities: string
  initials: string
  photo: { src: string; alt: string } | null
}

export const team: TeamMember[] = [
  {
    id: 'patron',
    order: 1,
    name: 'Patron', // CONFIRM: full name
    title: 'Founder & Chief Executive Officer',
    responsibilities:
      'Leads the company’s direction and client relationships, and serves as main contractor on every project.', // CONFIRM
    initials: 'P',
    photo: null,
  },
  {
    id: 'peter-aziku',
    order: 2,
    name: 'Peter Aziku',
    title: 'Project Manager',
    responsibilities:
      'Plans and coordinates projects from mobilisation to handover, managing schedules, resources and site teams.', // CONFIRM
    initials: 'PA',
    photo: null,
  },
  {
    id: 'anthony-aziku',
    order: 3,
    name: 'Anthony Aziku',
    title: 'Project Supervisor',
    responsibilities:
      'Supervises daily site work, workmanship and safety to make sure every stage is built to standard.', // CONFIRM
    initials: 'AA',
    photo: null,
  },
  {
    id: 'john-aziku',
    order: 4,
    name: 'John Aziku',
    title: 'Accountant & Secretary',
    responsibilities: 'Manages company finances, project accounts, records and correspondence.', // CONFIRM
    initials: 'JA',
    photo: null,
  },
]

/** Team in display order. */
export function getTeam(): TeamMember[] {
  return [...team].sort((a, b) => a.order - b.order)
}
