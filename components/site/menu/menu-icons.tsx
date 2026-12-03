import type { CSSProperties } from 'react'
import { cueStyle, type Cue } from '@/components/site/menu/menu-timeline'
import { cn } from '@/lib/utils'

/*
 * Line icons for the full-screen menu: one 24-unit grid, 1.7 stroke, round
 * caps and joins (the menu's softer register; the site icons use square caps).
 * Every path has pathLength="1" so it can draw itself in (`data-anim="draw"`).
 * No vector-effect here: Chromium breaks dashes when it is combined with
 * pathLength.
 */

export type MenuIconName = 'home' | 'team' | 'hardhat' | 'building' | 'envelope'

const PATHS: Record<MenuIconName | 'chevron' | 'arrow' | 'quote', readonly string[]> = {
  home: ['M3.5 11.2 12 4l8.5 7.2', 'M5.8 9.6V20h12.4V9.6', 'M10 20v-5.2h4V20'],
  team: [
    'M9 4.8a3.1 3.1 0 1 1 0 6.2 3.1 3.1 0 1 1 0-6.2Z',
    'M3.4 19.4c0-3.2 2.5-5.5 5.6-5.5s5.6 2.3 5.6 5.5',
    'M15.6 5.6a2.7 2.7 0 1 1 0 5.4',
    'M17.4 13.9c2 .6 3.4 2.4 3.4 4.9',
  ],
  hardhat: ['M5.4 15.2a6.6 6.6 0 0 1 13.2 0', 'M3.4 15.2h17.2v2.9H3.4Z', 'M10.6 8.8v3.6', 'M13.4 8.8v3.6', 'M10.6 8.8c.3-.6.8-.9 1.4-.9s1.1.3 1.4.9'],
  building: ['M3.8 20.5h16.4', 'M6 20.5V6.6L12 4v16.5', 'M12 9.4h6v11.1', 'M8.5 9h1M8.5 12h1M8.5 15h1', 'M14.5 12.4h1M14.5 15.4h1'],
  envelope: ['M3.5 6.2h17v11.6h-17Z', 'M3.8 6.6 12 13.2l8.2-6.6'],
  chevron: ['M9.5 6.5 15 12l-5.5 5.5'],
  arrow: ['M4.5 12h14.5', 'M14 7l5 5-5 5'],
  quote: ['M4.4 5.4h15.2v10H11.8l-4.3 3.6v-3.6H4.4Z', 'M8.2 9.3h7.6M8.2 12.1h4.8'],
}

type MenuIconProps = {
  name: keyof typeof PATHS
  className?: string
  /** When given, the strokes draw in on this cue (staggered 60ms per path). */
  cue?: Cue
  strokeWidth?: number
  style?: CSSProperties
}

export function MenuIcon({ name, className, cue, strokeWidth = 1.7, style }: MenuIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0', className)}
      style={style}
    >
      {PATHS[name].map((d, index) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          data-anim={cue ? 'draw' : undefined}
          style={cue ? cueStyle({ ...cue, open: cue.open + index * 60 }) : undefined}
        />
      ))}
    </svg>
  )
}
