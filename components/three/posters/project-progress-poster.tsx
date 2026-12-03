import { isoPaths, type IsoStroke, type Point3 } from '@/components/icons/iso'
import type { Typology } from '@/components/three/primitives/beats'
import { typologySpec } from '@/components/three/primitives/building-geometry'
import type { ProjectStage } from '@/components/three/scenes/project-progress-data'

/*
 * Poster for the project build-status model: the typology drawn as an
 * isometric blueprint at the project's stage. Complete → the finished block
 * with its roof in gold. Foundation → column grid, pads and rebar starters in
 * solid line, the rest of the building dashed. Server-rendered.
 */

type ProjectProgressPosterProps = {
  typology: Typology
  stage: ProjectStage
}

function ring(width: number, depth: number, z: number, inset = 0): Point3[] {
  return [
    [-inset, -inset, z],
    [width + inset, -inset, z],
    [width + inset, depth + inset, z],
    [-inset, depth + inset, z],
  ]
}

export function ProjectProgressPoster({ typology, stage }: ProjectProgressPosterProps) {
  const spec = typologySpec(typology)
  const width = spec.baysX * spec.spanX
  const depth = spec.baysZ * spec.spanZ
  const top = spec.floors * spec.floorHeight + 0.25
  const rise = spec.roof === 'flat' ? 0 : depth * (spec.roof === 'gable' ? 0.38 : 0.12)
  const grid = Array.from({ length: spec.baysX + 1 }, (_, i) => i * spec.spanX).flatMap((x) =>
    Array.from({ length: spec.baysZ + 1 }, (_, j): readonly [number, number] => [x, j * spec.spanZ]),
  )

  const body: IsoStroke[] = [
    { points: ring(width, depth, 0), closed: true },
    { points: ring(width, depth, top), closed: true },
    ...ring(width, depth, 0).map(([x, y]): IsoStroke => ({ points: [[x, y, 0], [x, y, top]] })),
    // Floor lines on the two visible faces.
    ...Array.from({ length: spec.floors - 1 }, (_, floor): IsoStroke => {
      const z = (floor + 1) * spec.floorHeight
      return { points: [[width, 0, z], [width, depth, z], [0, depth, z]] }
    }),
  ]

  const roof: IsoStroke[] =
    spec.roof === 'flat'
      ? [
          { points: ring(width, depth, top + 0.9, 0.3), closed: true },
          { points: [[width + 0.3, depth + 0.3, top], [width + 0.3, depth + 0.3, top + 0.9]] },
          { points: [[-0.3, depth + 0.3, top], [-0.3, depth + 0.3, top + 0.9]] },
          { points: [[width + 0.3, -0.3, top], [width + 0.3, -0.3, top + 0.9]] },
        ]
      : [
          // Ridge along the width, gable triangles at both ends.
          { points: [[0, depth / 2, top + rise], [width, depth / 2, top + rise]] },
          { points: [[0, 0, top], [0, depth / 2, top + rise], [0, depth, top]] },
          { points: [[width, 0, top], [width, depth / 2, top + rise], [width, depth, top]] },
        ]

  const foundation: IsoStroke[] = [
    ...Array.from({ length: spec.baysX + 1 }, (_, i): IsoStroke => ({ points: [[i * spec.spanX, -2, 0], [i * spec.spanX, depth + 2, 0]] })),
    ...Array.from({ length: spec.baysZ + 1 }, (_, j): IsoStroke => ({ points: [[-2, j * spec.spanZ, 0], [width + 2, j * spec.spanZ, 0]] })),
    ...grid.flatMap(([x, y]): IsoStroke[] => [
      { points: ring(1.2, 1.2, 0.4).map(([px, py, pz]): Point3 => [px + x - 0.6, py + y - 0.6, pz]), closed: true },
      { points: [[x, y, 0.4], [x, y, 2.8]] },
    ]),
  ]

  const complete = stage === 'complete'
  const solid = complete ? body : foundation
  const gold = complete ? roof : []
  const dashed = complete ? [] : [...body, ...roof]

  const frame: Point3[] = [
    [-2, -2, 0],
    [width + 2, depth + 2, 0],
    [-2, depth + 2, 0],
    [width + 2, -2, 0],
    [0, 0, top + Math.max(rise, 0.9)],
    [width, depth, top + Math.max(rise, 0.9)],
  ]
  const all = [...solid, ...gold, ...dashed]
  const paths = isoPaths(all, 100, 8, frame)
  const goldStart = solid.length
  const dashedStart = solid.length + gold.length

  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <svg viewBox="0 0 100 100" className="h-full w-full" fill="none" strokeLinecap="square" aria-hidden="true" focusable="false">
        {paths.map((path, index) => (
          <path
            key={index}
            d={path.d}
            vectorEffect="non-scaling-stroke"
            stroke={index >= goldStart && index < dashedStart ? 'var(--gold)' : 'currentColor'}
            strokeOpacity={index >= dashedStart ? 0.35 : 0.8}
            strokeWidth={index >= goldStart && index < dashedStart ? 1.75 : 1.25}
            strokeDasharray={index >= dashedStart ? '3 4' : undefined}
          />
        ))}
      </svg>
    </div>
  )
}
