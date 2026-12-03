import type { CSSProperties } from 'react'

/*
 * Choreography for the full-screen menu. Every animated element carries a
 * cue: when it starts on open, when it starts on close (the close sequence
 * runs roughly in reverse), and how long it takes. The cue becomes three CSS
 * custom properties (--o, --c, --t); the CSS in app/globals.css (`.pm`)
 * picks the right delay for the menu's current state, so the whole sequence
 * runs on the compositor with no per-frame JavaScript.
 *
 * Open (ms):   0 backdrop + reveal │ 120 blueprint │ 260 logo │ 420 gold sweep
 *              │ 480+ nav items │ 560 hard hat │ 640 active pill │ 700 photo
 *              │ 950 photo sweep │ 1000 slogan │ 1150 contact │ 1250 CTA
 * Close (ms):  0 CTA │ 40+ items (reverse) │ 160 hat │ 180 photo │ 200 sweeps
 *              │ 240 blueprint │ 340 logo/close │ 420 reveal shrinks
 */

export type Cue = { open: number; close: number; duration: number }

export const CUES = {
  backdrop: { open: 0, close: 520, duration: 320 },
  shell: { open: 0, close: 420, duration: 720 },
  grid: { open: 120, close: 300, duration: 800 },
  outline: { open: 240, close: 260, duration: 1200 },
  structure: { open: 320, close: 240, duration: 900 },
  beams: { open: 520, close: 220, duration: 700 },
  goldLines: { open: 640, close: 200, duration: 1300 },
  logo: { open: 260, close: 340, duration: 650 },
  closeButton: { open: 360, close: 320, duration: 550 },
  sweep: { open: 420, close: 240, duration: 1100 },
  sweepHairline: { open: 620, close: 220, duration: 1100 },
  hat: { open: 560, close: 160, duration: 1000 },
  pill: { open: 640, close: 100, duration: 650 },
  photo: { open: 700, close: 180, duration: 1100 },
  photoZoom: { open: 700, close: 180, duration: 2200 },
  photoSweep: { open: 950, close: 200, duration: 1200 },
  elevation: { open: 1050, close: 190, duration: 1400 },
  slogan: { open: 1000, close: 60, duration: 750 },
  contact: { open: 1150, close: 30, duration: 550 },
  cta: { open: 1250, close: 0, duration: 600 },
} as const satisfies Record<string, Cue>

export type CueName = keyof typeof CUES

/** Close runs at half the open duration; this is the longest close cue plus a margin. */
export const CLOSE_TOTAL_MS = 820

/** Nav items enter top-down (80ms apart) and leave bottom-up (40ms apart). */
export function navItemCue(index: number, count: number): Cue {
  return { open: 480 + index * 80, close: 40 + (count - 1 - index) * 40, duration: 560 }
}

/** Icon strokes draw just after their item starts moving. */
export function navIconCue(index: number, count: number): Cue {
  const item = navItemCue(index, count)
  return { open: item.open + 120, close: item.close, duration: 700 }
}

/** Slogan lines rise one after the other. */
export function lineCue(index: number): Cue {
  return { open: CUES.slogan.open + index * 110, close: CUES.slogan.close, duration: CUES.slogan.duration }
}

/** Offset a named cue (e.g. staggered strokes within one group). */
export function offsetCue(cue: Cue, openOffset: number, closeOffset = 0): Cue {
  return { open: cue.open + openOffset, close: cue.close + closeOffset, duration: cue.duration }
}

export function cueStyle(cue: Cue): CSSProperties {
  return { '--o': `${cue.open}ms`, '--c': `${cue.close}ms`, '--t': `${cue.duration}ms` } as CSSProperties
}
