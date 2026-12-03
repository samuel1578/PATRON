import { BUILD_BEATS, type LineTone, type Quality, type Typology } from '@/components/three/primitives/beats'
import type { BuildPiece, BuildWindow } from '@/components/three/primitives/build-instances'
import { blockWall } from '@/components/three/primitives/block-wall'
import { column, padFooting } from '@/components/three/primitives/column'
import type { Segment } from '@/components/three/primitives/line-set'
import { rebarCage } from '@/components/three/primitives/rebar-cage'
import { ROOF_RISE, roofGeometry, type RoofKind } from '@/components/three/primitives/roof-geometry'
import { slab } from '@/components/three/primitives/slab'

export { BUILD_BEATS, type BeatName, type LineTone, type Quality, type Typology } from '@/components/three/primitives/beats'

/**
 * Typology generator (pure data, server-safe): one parametric building in the
 * four beats of the signature motif (plan §1, §4.1):
 * set out → foundation → structure → finish.
 */

type TypologySpec = {
  baysX: number
  baysZ: number
  spanX: number
  spanZ: number
  floors: number
  floorHeight: number
  roof: RoofKind
}

const SPECS: Record<Typology, TypologySpec> = {
  house: { baysX: 3, baysZ: 2, spanX: 3.5, spanZ: 3.5, floors: 2, floorHeight: 3, roof: 'gable' },
  apartment: { baysX: 4, baysZ: 2, spanX: 4, spanZ: 4, floors: 4, floorHeight: 3, roof: 'flat' },
  hotel: { baysX: 3, baysZ: 3, spanX: 4, spanZ: 4, floors: 6, floorHeight: 3.2, roof: 'flat' },
  school: { baysX: 6, baysZ: 2, spanX: 4, spanZ: 4, floors: 1, floorHeight: 3.6, roof: 'gable' },
  factory: { baysX: 4, baysZ: 3, spanX: 6, spanZ: 6, floors: 1, floorHeight: 6, roof: 'low-gable' },
}

/** Typology dimensions, e.g. for SVG posters drawn to match the 3D model. */
export function typologySpec(typology: Typology): Readonly<TypologySpec> {
  return SPECS[typology]
}

const SLAB = 0.25
const GROUND_SLAB_TOP = 0.25
const COLUMN = 0.4

export type BuildingExtent = { width: number; depth: number; height: number }

/** Overall size, for camera framing. */
export function buildingExtent(typology: Typology): BuildingExtent {
  const spec = SPECS[typology]
  const width = spec.baysX * spec.spanX
  const depth = spec.baysZ * spec.spanZ
  const roofRise = spec.roof === 'flat' ? 0.7 : depth * ROOF_RISE[spec.roof]
  return { width, depth, height: GROUND_SLAB_TOP + spec.floors * spec.floorHeight + roofRise }
}

export type BuildingGeometry = {
  concrete: BuildPiece[]
  steel: BuildPiece[]
  blocks: BuildPiece[]
  settingOut: Segment[]
  ghost: Segment[]
  roof: { kind: RoofKind; width: number; depth: number; y: number }
  groundRadius: number
}

function lerpWindow([start, end]: BuildWindow, a: number, b: number): BuildWindow {
  return [start + (end - start) * a, start + (end - start) * b]
}

export function generateBuilding(typology: Typology, quality: Quality): BuildingGeometry {
  const spec = SPECS[typology]
  const width = spec.baysX * spec.spanX
  const depth = spec.baysZ * spec.spanZ
  const x0 = -width / 2
  const z0 = -depth / 2
  const xs = Array.from({ length: spec.baysX + 1 }, (_, i) => x0 + i * spec.spanX)
  const zs = Array.from({ length: spec.baysZ + 1 }, (_, i) => z0 + i * spec.spanZ)
  const grid = xs.flatMap((x) => zs.map((z) => [x, z] as const))
  const low = quality === 'low'

  // Beat 1: setting-out lines, axis by axis, extended past the footprint.
  const reach = 1.6
  const settingOut: Segment[] = [
    ...xs.map((x): Segment => [[x, 0.02, z0 - reach], [x, 0.02, -z0 + reach]]),
    ...zs.map((z): Segment => [[x0 - reach, 0.02, z], [-x0 + reach, 0.02, z]]),
  ]

  // Beat 2: pads, then starter cages, then the ground slab.
  const concrete: BuildPiece[] = []
  const steel: BuildPiece[] = []
  const foundation = BUILD_BEATS.foundation
  grid.forEach(([x, z], index) => {
    const t = index / grid.length
    concrete.push(padFooting({ x, z, window: lerpWindow(foundation, t * 0.3, t * 0.3 + 0.12) }))
    steel.push(
      ...rebarCage({
        x,
        z,
        y: 0.15,
        height: Math.min(1.8, spec.floorHeight * 0.6),
        window: lerpWindow(foundation, 0.25 + t * 0.4, 0.25 + t * 0.4 + 0.3),
        barsOnly: low,
      }),
    )
  })
  concrete.push(slab({ width: width + COLUMN, depth: depth + COLUMN, y: 0, window: lerpWindow(foundation, 0.88, 1) }))

  // Beat 3: per floor, columns → walls course by course → slab above.
  const blocks: BuildPiece[] = []
  const structure = BUILD_BEATS.structure
  const perimeter: Array<readonly [readonly [number, number], readonly [number, number]]> = []
  for (let i = 0; i < spec.baysX; i += 1) {
    perimeter.push([[xs[i] ?? 0, z0], [xs[i + 1] ?? 0, z0]], [[xs[i] ?? 0, -z0], [xs[i + 1] ?? 0, -z0]])
  }
  for (let j = 0; j < spec.baysZ; j += 1) {
    perimeter.push([[x0, zs[j] ?? 0], [x0, zs[j + 1] ?? 0]], [[-x0, zs[j] ?? 0], [-x0, zs[j + 1] ?? 0]])
  }

  for (let floor = 0; floor < spec.floors; floor += 1) {
    const floorWindow = lerpWindow(structure, floor / spec.floors, (floor + 1) / spec.floors)
    const base = GROUND_SLAB_TOP + floor * spec.floorHeight
    const clear = spec.floorHeight - SLAB

    grid.forEach(([x, z], index) => {
      const t = index / grid.length
      concrete.push(column({ x, z, y: base, height: clear, size: COLUMN, window: lerpWindow(floorWindow, t * 0.15, t * 0.15 + 0.15) }))
    })

    for (const [from, to] of perimeter) {
      const along = from[0] === to[0] ? 1 : 0
      const inset = COLUMN / 2
      const a: readonly [number, number] = along ? [from[0], from[1] + inset] : [from[0] + inset, from[1]]
      const b: readonly [number, number] = along ? [to[0], to[1] - inset] : [to[0] - inset, to[1]]
      blocks.push(
        ...blockWall({
          from: a,
          to: b,
          y: base,
          height: clear,
          blockLength: low ? 1.6 : 0.9,
          courseHeight: low ? 0.8 : 0.45,
          window: lerpWindow(floorWindow, 0.3, 0.85),
          // One window per bay: middle of the wall, middle courses.
          opening: (course, courses) =>
            course >= Math.floor(courses * 0.35) && course < Math.ceil(courses * 0.8) ? [0.3, 0.7] : null,
        }),
      )
    }

    concrete.push(
      slab({
        width: width + COLUMN,
        depth: depth + COLUMN,
        y: base + clear,
        thickness: SLAB,
        window: lerpWindow(floorWindow, 0.85, 1),
      }),
    )
  }

  const top = GROUND_SLAB_TOP + spec.floors * spec.floorHeight

  // Ghost: the full massing as blueprint lines (used for "current stage" views).
  const ghost: Segment[] = []
  const corners = [[x0, z0], [-x0, z0], [-x0, -z0], [x0, -z0]] as const
  for (let floor = 0; floor <= spec.floors; floor += 1) {
    const y = GROUND_SLAB_TOP + floor * spec.floorHeight
    corners.forEach((corner, index) => {
      const next = corners[(index + 1) % corners.length] ?? corner
      ghost.push([[corner[0], y, corner[1]], [next[0], y, next[1]]])
    })
  }
  grid
    .filter(([x, z]) => x === x0 || x === -x0 || z === z0 || z === -z0)
    .forEach(([x, z]) => ghost.push([[x, 0, z], [x, top, z]]))

  return {
    concrete,
    steel,
    blocks,
    settingOut,
    ghost,
    roof: { kind: spec.roof, width: width + COLUMN + 0.6, depth: depth + COLUMN + 0.6, y: top },
    groundRadius: Math.hypot(width, depth) * 0.55 + reach,
  }
}

export const GROUND_SEGMENTS = 48
