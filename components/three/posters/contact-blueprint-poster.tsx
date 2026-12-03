import { isoPaths, type IsoStroke, type Point3 } from '@/components/icons/iso'
import { typologySpec } from '@/components/three/primitives/building-geometry'

/*
 * Poster for the contact "Blueprint to build" model: the house as an
 * isometric blueprint whose parts fill in by stage. The stage comes from a
 * `data-stage` attribute (0…4) on an ancestor, written by the form, so the
 * poster stays a server component (rules in app/globals.css, `.bp-*`).
 */

const spec = typologySpec('house')
const W = spec.baysX * spec.spanX
const D = spec.baysZ * spec.spanZ
const H = spec.floors * spec.floorHeight
const RISE = D * 0.38

const ring = (z: number): Point3[] => [
  [0, 0, z],
  [W, 0, z],
  [W, D, z],
  [0, D, z],
]
const columns = Array.from({ length: spec.baysX + 1 }, (_, i) => i * spec.spanX).flatMap((x) =>
  Array.from({ length: spec.baysZ + 1 }, (_, j): readonly [number, number] => [x, j * spec.spanZ]),
)

type Part = { stage: 0 | 1 | 2 | 3 | 4; strokes: IsoStroke[] }

const PARTS: Part[] = [
  {
    stage: 0,
    strokes: [
      ...Array.from({ length: spec.baysX + 1 }, (_, i): IsoStroke => ({ points: [[i * spec.spanX, -1.5, 0], [i * spec.spanX, D + 1.5, 0]], dashed: true })),
      ...Array.from({ length: spec.baysZ + 1 }, (_, j): IsoStroke => ({ points: [[-1.5, j * spec.spanZ, 0], [W + 1.5, j * spec.spanZ, 0]], dashed: true })),
    ],
  },
  {
    stage: 1,
    strokes: [
      { points: ring(0), closed: true },
      ...columns.map(([x, y]): IsoStroke => ({ points: [[x - 0.5, y - 0.5, 0.3], [x + 0.5, y - 0.5, 0.3], [x + 0.5, y + 0.5, 0.3], [x - 0.5, y + 0.5, 0.3]], closed: true })),
    ],
  },
  {
    stage: 2,
    strokes: [
      ...ring(0).map(([x, y]): IsoStroke => ({ points: [[x, y, 0], [x, y, H]] })),
      ...[0.6, 1.2, 1.8, 2.4].map((z): IsoStroke => ({ points: [[W, 0, z], [W, D, z], [0, D, z]] })),
    ],
  },
  {
    stage: 3,
    strokes: [
      { points: ring(spec.floorHeight), closed: true },
      { points: ring(H), closed: true },
    ],
  },
  {
    stage: 4,
    strokes: [
      { points: [[0, D / 2, H + RISE], [W, D / 2, H + RISE]] },
      { points: [[0, 0, H], [0, D / 2, H + RISE], [0, D, H]] },
      { points: [[W, 0, H], [W, D / 2, H + RISE], [W, D, H]] },
    ],
  },
]

const FRAME: Point3[] = [
  [-1.5, -1.5, 0],
  [W + 1.5, D + 1.5, 0],
  [-1.5, D + 1.5, 0],
  [W + 1.5, -1.5, 0],
  [0, 0, H + RISE],
  [W, D, H + RISE],
]

const flat = PARTS.flatMap((part) => part.strokes.map((stroke) => ({ stroke, stage: part.stage })))
const PATHS = isoPaths(
  flat.map((item) => item.stroke),
  100,
  10,
  FRAME,
).map((path, index) => ({ ...path, stage: flat[index]?.stage ?? 0 }))

export function ContactBlueprintPoster() {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <svg viewBox="0 0 100 100" className="h-full w-full" fill="none" strokeLinecap="square" aria-hidden="true" focusable="false">
        {PATHS.map((path, index) => (
          <path
            key={index}
            d={path.d}
            vectorEffect="non-scaling-stroke"
            className={path.stage === 0 ? undefined : `bp-part bp-${path.stage}`}
            stroke={path.stage === 4 ? 'var(--gold)' : 'currentColor'}
            strokeOpacity={path.stage === 0 ? 0.35 : 0.85}
            strokeWidth={path.stage === 4 ? 1.75 : 1.25}
            strokeDasharray={path.dashed ? '2 3' : undefined}
          />
        ))}
      </svg>
    </div>
  )
}
