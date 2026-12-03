import { BUILD_BEATS } from '@/components/three/primitives/beats'

/*
 * Three-free data for the contact "Blueprint to build" model (plan §4.5 #2).
 * Each valid required field adds one stage: foundation → walls → slab → gold roof.
 */

/** Number of build stages (= required fields: name, phone, message, consent). */
export const CONTACT_STAGES = 4

/** Build progress for 0…4 valid fields. 0 shows the setting-out lines. */
export const CONTACT_STAGE_PROGRESS: readonly number[] = [
  BUILD_BEATS.setOut[1],
  BUILD_BEATS.foundation[1],
  BUILD_BEATS.structure[0] + (BUILD_BEATS.structure[1] - BUILD_BEATS.structure[0]) * 0.6,
  BUILD_BEATS.structure[1],
  1,
]

/** Mutable signal shared by the form and the scene (read every frame, never React state). */
export type ContactSignal = { success: boolean }
