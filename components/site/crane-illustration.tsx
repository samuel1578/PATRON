/*
 * 404 illustration (plan §4.6): SVG + CSS only. A tower crane lowers the
 * missing block towards the gap in a wall, slowly and forever, and never
 * quite sets it down. Under reduced motion the block simply hangs over the
 * gap (the CSS animation only exists inside the motion media query).
 */

const GROUND = 300
const COURSE = 18
const BLOCK = 40
const WALL_X = 196
const COURSES = 5
const GAP = { course: COURSES - 1, index: 2 } // top course, third block
const TROLLEY_X = WALL_X + GAP.index * BLOCK + BLOCK / 2

type Block = { x: number; y: number; width: number }

function wallBlocks(): Block[] {
  const blocks: Block[] = []
  for (let course = 0; course < COURSES; course += 1) {
    const offset = course % 2 === 0 ? 0 : BLOCK / 2
    const y = GROUND - (course + 1) * COURSE
    for (let x = WALL_X - offset; x < WALL_X + 5 * BLOCK; x += BLOCK) {
      const left = Math.max(x, WALL_X)
      const right = Math.min(x + BLOCK, WALL_X + 5 * BLOCK)
      const isGap = course === GAP.course && x === WALL_X + GAP.index * BLOCK
      if (right - left > 0 && !isGap) blocks.push({ x: left, y, width: right - left })
    }
  }
  return blocks
}

const BLOCKS = wallBlocks()
const MAST = { x: 64, width: 14, top: 56 }
const JIB_Y = 50
const GAP_TOP = GROUND - COURSES * COURSE

// Lattice: zigzag braces up the mast and along the jib.
const MAST_LATTICE = Array.from({ length: Math.floor((GROUND - MAST.top) / 14) }, (_, i) => {
  const y = GROUND - i * 14
  return i % 2 === 0 ? `M${MAST.x} ${y}L${MAST.x + MAST.width} ${y - 14}` : `M${MAST.x + MAST.width} ${y}L${MAST.x} ${y - 14}`
}).join('')
const JIB_LATTICE = Array.from({ length: 22 }, (_, i) => {
  const x = MAST.x + MAST.width + i * 14
  return `M${x} ${JIB_Y + 10}L${x + 7} ${JIB_Y}L${x + 14} ${JIB_Y + 10}`
}).join('')

export function CraneIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 320"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id="crane-below-jib">
          <rect x="0" y={JIB_Y + 10} width="420" height={320 - JIB_Y} />
        </clipPath>
      </defs>

      {/* Ground. */}
      <path d={`M0 ${GROUND}H420`} />
      <path d={`M0 ${GROUND + 8}H420`} strokeOpacity={0.25} strokeDasharray="4 6" />

      {/* Wall with one block missing. */}
      {BLOCKS.map((block) => (
        <rect key={`${block.x}-${block.y}`} x={block.x} y={block.y} width={block.width} height={COURSE} className="fill-stone" />
      ))}
      <rect
        x={WALL_X + GAP.index * BLOCK}
        y={GAP_TOP}
        width={BLOCK}
        height={COURSE}
        strokeDasharray="3 3"
        strokeOpacity={0.5}
      />

      {/* Tower crane. */}
      <path d={`M${MAST.x} ${GROUND}V${MAST.top}M${MAST.x + MAST.width} ${GROUND}V${MAST.top}`} />
      <path d={MAST_LATTICE} strokeWidth={1} strokeOpacity={0.6} />
      <path d={`M${MAST.x - 6} ${GROUND}h${MAST.width + 12}`} strokeWidth={3} />
      {/* Jib, counter-jib, apex and ties. */}
      <path d={`M14 ${JIB_Y}H${MAST.x + MAST.width + 22 * 14}M${MAST.x + MAST.width} ${JIB_Y + 10}H${MAST.x + MAST.width + 22 * 14}`} />
      <path d={JIB_LATTICE} strokeWidth={1} strokeOpacity={0.6} />
      <path d={`M${MAST.x + MAST.width / 2} ${JIB_Y - 30}L${MAST.x + MAST.width + 22 * 14} ${JIB_Y}M${MAST.x + MAST.width / 2} ${JIB_Y - 30}L14 ${JIB_Y}`} strokeWidth={1} />
      <path d={`M${MAST.x} ${JIB_Y}L${MAST.x + MAST.width / 2} ${JIB_Y - 30}L${MAST.x + MAST.width} ${JIB_Y}`} />
      <rect x="16" y={JIB_Y} width="26" height="16" className="fill-navy" />
      <rect x={MAST.x - 4} y={JIB_Y + 10} width={MAST.width + 8} height="14" />
      {/* Trolley. */}
      <rect x={TROLLEY_X - 8} y={JIB_Y + 10} width="16" height="6" className="fill-navy" />

      {/* Hook load: rope + block, moving together; the rope is clipped at the jib. */}
      <g clipPath="url(#crane-below-jib)">
        <g className="crane-load">
          <path d={`M${TROLLEY_X} ${GAP_TOP - 300}V${GAP_TOP - 8}`} strokeWidth={1} />
          <path d={`M${TROLLEY_X - 10} ${GAP_TOP}L${TROLLEY_X} ${GAP_TOP - 8}L${TROLLEY_X + 10} ${GAP_TOP}`} strokeWidth={1} />
          <rect x={TROLLEY_X - BLOCK / 2} y={GAP_TOP} width={BLOCK} height={COURSE} className="fill-gold" stroke="var(--navy)" />
        </g>
      </g>
    </svg>
  )
}
