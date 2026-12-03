import { isoPaths, type IsoStroke, type Point3 } from '@/components/icons/iso'

/*
 * Poster for the services site model: the same plot drawn as an isometric
 * blueprint (survey grid, four massing models, tower crane). Server-rendered;
 * it is the first paint, the reduced-motion view and the low-end fallback.
 * Plot units match components/three/scenes/services-site-model.ts, with the
 * scene's z axis mapped to the drawing's y axis.
 */

type Volume = { center: readonly [number, number]; size: readonly [number, number, number]; lift?: number }

const VOLUMES: readonly Volume[] = [
  { center: [-11, 6], size: [6, 3, 5] },
  { center: [-11, 6], size: [6.6, 0.35, 5.6], lift: 3 },
  { center: [8, -6], size: [10, 3, 8] },
  { center: [8.5, -6.5], size: [5, 16, 5] },
  { center: [-10, -7], size: [10, 4, 6] },
  { center: [-3.5, -7.5], size: [3.5, 3, 4] },
  { center: [10, 7], size: [11, 5, 8] },
  { center: [3, 8.5], size: [3, 3, 4] },
]

const PLOT = { width: 40, depth: 30, grid: 4 }

function boxStrokes({ center: [cx, cz], size: [w, h, d], lift = 0 }: Volume): IsoStroke[] {
  const x0 = cx - w / 2
  const x1 = cx + w / 2
  const y0 = cz - d / 2
  const y1 = cz + d / 2
  const top = lift + h
  const ring = (z: number): Point3[] => [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ]
  return [
    { points: ring(lift), closed: true },
    { points: ring(top), closed: true },
    ...ring(lift).map(([x, y]): IsoStroke => ({ points: [[x, y, lift], [x, y, top]] })),
  ]
}

const GRID: IsoStroke[] = [
  ...Array.from({ length: PLOT.width / PLOT.grid + 1 }, (_, index): IsoStroke => {
    const x = -PLOT.width / 2 + index * PLOT.grid
    return { points: [[x, -PLOT.depth / 2, 0], [x, PLOT.depth / 2, 0]], dashed: true }
  }),
  ...Array.from({ length: Math.floor(PLOT.depth / PLOT.grid) + 1 }, (_, index): IsoStroke => {
    const y = -PLOT.depth / 2 + index * PLOT.grid
    return { points: [[-PLOT.width / 2, y, 0], [PLOT.width / 2, y, 0]], dashed: true }
  }),
]

const CRANE: IsoStroke[] = [
  { points: [[0, 0, 0], [0, 0, 20]] },
  { points: [[-6, 0, 20.3], [12, 0, 20.3]] },
  { points: [[0, 0, 22.8], [12, 0, 20.3]] },
  { points: [[0, 0, 22.8], [-6, 0, 20.3]] },
  { points: [[10, 0, 20.3], [10, 0, 15]] },
]

const STROKES = [...GRID, ...VOLUMES.flatMap(boxStrokes), ...CRANE]
const GRID_COUNT = GRID.length
const PATHS = isoPaths(STROKES, 100, 4)

export function ServicesSitePoster() {
  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <svg
        viewBox="0 0 100 100"
        className="h-full max-h-[92%] w-full"
        fill="none"
        stroke="currentColor"
        strokeLinecap="square"
        aria-hidden="true"
        focusable="false"
      >
        {PATHS.map((path, index) => (
          <path
            key={index}
            d={path.d}
            vectorEffect="non-scaling-stroke"
            strokeWidth={index < GRID_COUNT ? 0.75 : 1.25}
            strokeDasharray={path.dashed ? '2 4' : undefined}
            className={index < GRID_COUNT ? 'text-white/20' : 'text-white/70'}
          />
        ))}
      </svg>
    </div>
  )
}
