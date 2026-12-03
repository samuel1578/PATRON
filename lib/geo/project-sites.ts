import { PLACES, placeIdOf, type LonLat, type PlaceId } from '@/lib/geo/ghana'
import type { Project } from '@/lib/content/types'

export type ProjectSite = {
  id: PlaceId
  /** Display name: the town as written in the project's location. */
  name: string
  lonLat: LonLat
  projects: readonly Project[]
  /** Every project here is still under construction. */
  ongoing: boolean
}

const ORDER: readonly PlaceId[] = ['accra', 'dodowa', 'kumasi', 'atiavi']

/** Group projects by town, in a fixed order shared by the map scene and its pins. */
export function getProjectSites(projects: readonly Project[]): ProjectSite[] {
  return ORDER.flatMap((id): ProjectSite[] => {
    const here = projects.filter((project) => placeIdOf(project.location) === id)
    const first = here[0]
    if (!first) return []
    return [
      {
        id,
        name: first.location.split(',')[0]?.trim() ?? id,
        lonLat: PLACES[id],
        projects: here,
        ongoing: here.every((project) => project.status === 'ongoing'),
      },
    ]
  })
}
