import { BUILD_BEATS, type Typology } from '@/components/three/primitives/beats'
import type { Project } from '@/lib/content/types'

/*
 * Three-free mapping from a project to its build-status model (plan §4.4 #2).
 */

export type ProjectStage = 'complete' | 'foundation'

const CATEGORY_TYPOLOGY: Record<string, Typology> = {
  commercial: 'hotel',
  industrial: 'factory',
  residential: 'apartment',
  institutional: 'school',
}

export function projectTypology(project: Pick<Project, 'categoryId'>): Typology {
  return CATEGORY_TYPOLOGY[project.categoryId] ?? 'apartment'
}

/**
 * Ongoing projects are shown at foundation stage: the only ongoing project
 * (Atiavi SHS) is "at foundation stage … fixing the column reinforcement
 * ahead of concreting" (lib/content/projects.ts).
 */
export function projectStage(project: Pick<Project, 'status'>): ProjectStage {
  return project.status === 'ongoing' ? 'foundation' : 'complete'
}

/** Build progress the model stops at: foundation = pads and cages up, slab not yet poured. */
export const STAGE_PROGRESS: Record<ProjectStage, number> = {
  foundation: BUILD_BEATS.foundation[0] + (BUILD_BEATS.foundation[1] - BUILD_BEATS.foundation[0]) * 0.85,
  complete: 1,
}
