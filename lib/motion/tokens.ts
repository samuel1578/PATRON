/**
 * Motion tokens (REDESIGN-PLAN §5). Mirrored as CSS custom properties in
 * app/globals.css (`--ease-standard`, `--duration-*`); keep both in step.
 */

/** Standard ease as cubic-bezier control points. */
export const EASE_STANDARD_POINTS = [0.22, 1, 0.36, 1] as const

export const EASE_STANDARD_CSS = `cubic-bezier(${EASE_STANDARD_POINTS.join(', ')})`

/** Durations in milliseconds. */
export const DURATION = {
  micro: 150,
  ui: 250,
  reveal: 600,
  heroMin: 900,
  heroMax: 1200,
} as const

/** Stagger in milliseconds. Never stagger more than `maxItems` elements. */
export const STAGGER = {
  lines: 60,
  items: 80,
  maxItems: 6,
} as const

/** Maximum translate distance for any reveal, in px. */
export const MAX_DISTANCE = 16

/** Stagger delay for the item at `index`, capped so item 7+ starts with item 6. */
export function staggerDelay(index: number, step: number = STAGGER.items): number {
  return Math.min(index, STAGGER.maxItems - 1) * step
}
