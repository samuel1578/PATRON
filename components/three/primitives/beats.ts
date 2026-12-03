import type { BuildWindow } from '@/components/three/primitives/build-instances'

/*
 * Build-sequence constants and shared types. Deliberately free of three.js
 * imports so eager (non-3D) code can use them without pulling the 3D chunk.
 */

export type Typology = 'house' | 'apartment' | 'hotel' | 'school' | 'factory'
export type Quality = 'high' | 'low'
export type LineTone = 'light' | 'dark'

/** The four beats as progress ranges. Every scene uses these. */
export const BUILD_BEATS = {
  setOut: [0, 0.22],
  foundation: [0.22, 0.48],
  structure: [0.48, 0.86],
  finish: [0.86, 1],
} as const satisfies Record<string, BuildWindow>

export type BeatName = keyof typeof BUILD_BEATS
