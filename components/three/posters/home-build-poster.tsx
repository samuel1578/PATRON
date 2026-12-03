import { isoPaths, type IsoStroke, type Point3 } from '@/components/icons/iso'

/*
 * Static fallback for the home build sequence (plan §4.1 #3): the four beats
 * as a strip of blueprint drawings, the last one finished in gold. Same
 * composition as the 3D scene (a framed block of 3 × 2 bays, 3 floors).
 * Server-rendered; also the permanent fallback on gated devices.
 */

const BAYS_X = [0, 4, 8, 12]
const BAYS_Y = [0, 4, 8]
const FLOOR = 3
const TOP = 9
const POINTS = BAYS_X.flatMap((x) => BAYS_Y.map((y) => [x, y] as const))

function box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): IsoStroke[] {
  return [
    { points: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], closed: true },
    { points: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], closed: true },
    { points: [[x0, y0, z0], [x0, y0, z1]] },
    { points: [[x1, y0, z0], [x1, y0, z1]] },
    { points: [[x1, y1, z0], [x1, y1, z1]] },
    { points: [[x0, y1, z0], [x0, y1, z1]] },
  ]
}

const rect = (z: number): IsoStroke => ({ points: [[0, 0, z], [12, 0, z], [12, 8, z], [0, 8, z]], closed: true })

const settingOut: IsoStroke[] = [
  ...BAYS_X.map((x): IsoStroke => ({ points: [[x, -2.5, 0], [x, 10.5, 0]] })),
  ...BAYS_Y.map((y): IsoStroke => ({ points: [[-2.5, y, 0], [14.5, y, 0]] })),
]

const foundation: IsoStroke[] = [
  ...settingOut,
  ...POINTS.flatMap(([x, y]) => box(x - 0.6, y - 0.6, 0, x + 0.6, y + 0.6, 0.4)),
  ...POINTS.map(([x, y]): IsoStroke => ({ points: [[x, y, 0.4], [x, y, 2.6]] })),
]

const structure: IsoStroke[] = [
  rect(0),
  ...POINTS.map(([x, y]): IsoStroke => ({ points: [[x, y, 0], [x, y, FLOOR * 2 + 1.5]] })),
  rect(FLOOR),
  rect(FLOOR * 2),
  // Blockwork courses on the front face of the ground floor.
  ...[0.75, 1.5, 2.25].map((z): IsoStroke => ({ points: [[0, 8, z], [12, 8, z]] })),
]

const finishBody: IsoStroke[] = [
  ...box(0, 0, 0, 12, 8, TOP),
  ...[FLOOR, FLOOR * 2].map((z): IsoStroke => ({ points: [[12, 0, z], [12, 8, z], [0, 8, z]] })),
]

const finishRoof: IsoStroke[] = [
  { points: [[-0.3, -0.3, TOP], [12.3, -0.3, TOP], [12.3, 8.3, TOP], [-0.3, 8.3, TOP]], closed: true },
  { points: [[-0.3, -0.3, TOP + 0.8], [12.3, -0.3, TOP + 0.8], [12.3, 8.3, TOP + 0.8], [-0.3, 8.3, TOP + 0.8]], closed: true },
  { points: [[12.3, 8.3, TOP], [12.3, 8.3, TOP + 0.8]] },
  { points: [[-0.3, 8.3, TOP], [-0.3, 8.3, TOP + 0.8]] },
  { points: [[12.3, -0.3, TOP], [12.3, -0.3, TOP + 0.8]] },
]

// Shared frame so every stage is drawn at the same scale.
const FRAME: Point3[] = [
  [-2.5, -2.5, 0],
  [14.5, 10.5, 0],
  [-2.5, 10.5, 0],
  [14.5, -2.5, 0],
  [0, 0, TOP + 0.8],
  [12, 8, TOP + 0.8],
]

const fit = (strokes: IsoStroke[]) => isoPaths(strokes, 48, 3, FRAME)

const STAGES = [
  { lines: fit(settingOut), gold: [] },
  { lines: fit(foundation), gold: [] },
  { lines: fit(structure), gold: [] },
  { lines: fit(finishBody), gold: fit(finishRoof) },
]

export function HomeBuildPoster() {
  return (
    <div className="grid h-full grid-cols-2 place-content-center gap-4 p-4 md:grid-cols-4 md:gap-6 md:p-8">
      {STAGES.map((stage, index) => (
        <svg
          key={index}
          viewBox="0 0 48 48"
          className="aspect-square w-full"
          fill="none"
          strokeLinecap="square"
          aria-hidden="true"
          focusable="false"
        >
          {stage.lines.map((path, pathIndex) => (
            <path key={pathIndex} d={path.d} stroke="currentColor" strokeOpacity={0.7} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          ))}
          {stage.gold.map((path, pathIndex) => (
            <path key={`g${pathIndex}`} d={path.d} stroke="var(--gold)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      ))}
    </div>
  )
}
