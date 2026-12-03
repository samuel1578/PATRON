import { CUES, cueStyle, offsetCue } from '@/components/site/menu/menu-timeline'

/*
 * Decorative SVG for the full-screen menu, all aria-hidden. Each stroke
 * carries a `data-anim` kind and its cue:
 * - `draw`: dash draw (pathLength = 1);
 * - `rise`: scales up from its base (structural columns);
 * - `span`: scales out from its left end (floor beams);
 * - `fade`: opacity.
 */

const GOLD_STROKE = 'url(#pm-gold-stroke)'

function GoldGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#8F6A1E" />
      <stop offset="0.35" stopColor="#D5A333" />
      <stop offset="0.7" stopColor="#F4BD42" />
      <stop offset="1" stopColor="#D5A333" />
    </linearGradient>
  )
}

const TOWER = { x0: 262, x1: 372, top: 156, base: 640 }
const TOWER_COLUMNS = [284, 306, 328, 350]
const TOWER_FLOORS = Array.from({ length: 12 }, (_, index) => TOWER.top + 40 * (index + 1)).filter((y) => y < TOWER.base)
const BLOCK = { x0: 18, x1: 150, top: 604, base: 716 }

/** Blueprint layer behind everything: grid, a tower and a low block in elevation, gold set-out lines. */
export function MenuBlueprint() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 390 844"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id="pm-grid-fine" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" stroke="#D9DEE7" strokeOpacity="0.05" strokeWidth="0.6" />
        </pattern>
        <pattern id="pm-grid-major" width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" fill="url(#pm-grid-fine)" />
          <path d="M96 0H0V96" stroke="#D9DEE7" strokeOpacity="0.08" strokeWidth="0.8" />
        </pattern>
      </defs>

      <rect width="390" height="844" fill="url(#pm-grid-major)" data-anim="fade" style={cueStyle(CUES.grid)} />

      {/* Tower elevation (right, behind the nav). */}
      <g stroke="#D9DEE7" strokeOpacity="0.13" strokeWidth="1">
        <path
          d={`M${TOWER.x0} ${TOWER.base}V${TOWER.top}H${TOWER.x1}V${TOWER.base}`}
          pathLength={1}
          data-anim="draw"
          style={cueStyle(CUES.outline)}
        />
        {TOWER_COLUMNS.map((x, index) => (
          <line key={x} x1={x} x2={x} y1={TOWER.top} y2={TOWER.base} data-anim="rise" style={cueStyle(offsetCue(CUES.structure, index * 70))} />
        ))}
        {TOWER_FLOORS.map((y, index) => (
          <line key={y} x1={TOWER.x0} x2={TOWER.x1} y1={y} y2={y} data-anim="span" style={cueStyle(offsetCue(CUES.beams, index * 35))} />
        ))}
      </g>

      {/* Low block (bottom left), fainter. */}
      <g stroke="#D9DEE7" strokeOpacity="0.09" strokeWidth="1">
        <path d={`M${BLOCK.x0} ${BLOCK.base}V${BLOCK.top}H${BLOCK.x1}V${BLOCK.base}`} pathLength={1} data-anim="draw" style={cueStyle(CUES.outline)} />
        {[51, 84, 117].map((x, index) => (
          <line key={x} x1={x} x2={x} y1={BLOCK.top} y2={BLOCK.base} data-anim="rise" style={cueStyle(offsetCue(CUES.structure, 200 + index * 70))} />
        ))}
        {[641, 678].map((y, index) => (
          <line key={y} x1={BLOCK.x0} x2={BLOCK.x1} y1={y} y2={y} data-anim="span" style={cueStyle(offsetCue(CUES.beams, 200 + index * 60))} />
        ))}
      </g>

      {/* Gold set-out: roof line over the tower, two construction diagonals, a slow survey line. */}
      <g stroke="#D5A333" strokeWidth="1" strokeLinecap="round">
        <path d={`M${TOWER.x0 - 8} ${TOWER.top}L317 ${TOWER.top - 40}L${TOWER.x1 + 8} ${TOWER.top}`} strokeOpacity="0.5" pathLength={1} data-anim="draw" style={cueStyle(CUES.goldLines)} />
        <path d="M390 262 228 424" strokeOpacity="0.22" pathLength={1} data-anim="draw" style={cueStyle(offsetCue(CUES.goldLines, 120))} />
        <path d="M0 528 132 472" strokeOpacity="0.18" pathLength={1} data-anim="draw" style={cueStyle(offsetCue(CUES.goldLines, 220))} />
      </g>
      <g data-anim="fade" style={cueStyle(offsetCue(CUES.goldLines, 300))}>
        <path className="pm-march" d="M0 134H390" stroke="#D5A333" strokeOpacity="0.28" strokeWidth="0.8" strokeDasharray="2 8" />
      </g>
    </svg>
  )
}

/** The brand curve under the logo, running up to the hard hat (from the logo's swoosh). */
export function MenuTopSweep() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 390 100" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <GoldGradient id="pm-gold-stroke" />
      </defs>
      <path
        d="M-6 94C80 66 170 44 262 44c56 0 98 12 134 30"
        stroke={GOLD_STROKE}
        strokeWidth="3.2"
        strokeLinecap="round"
        pathLength={1}
        data-anim="draw"
        style={cueStyle(CUES.sweep)}
      />
      <path
        d="M-6 100C84 76 176 56 266 56c54 0 96 10 130 26"
        stroke="#F4BD42"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeLinecap="round"
        pathLength={1}
        data-anim="draw"
        style={cueStyle(CUES.sweepHairline)}
      />
    </svg>
  )
}

/** Gold curve across the top of the photograph, rising to the right. */
export function MenuPhotoSweep() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 top-0 h-28 w-full" viewBox="0 0 390 112" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <GoldGradient id="pm-gold-stroke-photo" />
      </defs>
      <path
        d="M-6 108C110 96 248 62 396 6"
        stroke="url(#pm-gold-stroke-photo)"
        strokeWidth="2.6"
        strokeLinecap="round"
        pathLength={1}
        data-anim="draw"
        style={cueStyle(CUES.photoSweep)}
      />
      <path
        d="M-6 112C116 101 256 70 396 18"
        stroke="#F4BD42"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeLinecap="round"
        pathLength={1}
        data-anim="draw"
        style={cueStyle(offsetCue(CUES.photoSweep, 160))}
      />
    </svg>
  )
}

/** Gold line elevation of two buildings drawn over the photograph. */
export function MenuElevation() {
  const paths = [
    'M226 340V120H300V340',
    'M300 340V178H356V340',
    'M226 160H300M226 200H300M226 240H300M226 280H300M226 320H300',
    'M300 218H356M300 258H356M300 298H356',
    'M250 120V340M275 120V340',
    'M226 120 263 96 300 120',
  ]
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 390 360"
      preserveAspectRatio="xMaxYMin meet"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="#F4BD42" strokeOpacity="0.4" strokeWidth="1" strokeLinecap="round">
        {paths.map((d, index) => (
          <path key={d} d={d} pathLength={1} data-anim="draw" style={cueStyle(offsetCue(CUES.elevation, index * 110))} />
        ))}
      </g>
    </svg>
  )
}
