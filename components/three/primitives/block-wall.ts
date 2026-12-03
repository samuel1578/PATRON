import type { BuildPiece, BuildWindow } from '@/components/three/primitives/build-instances'

type BlockWallOptions = {
  /** Start and end of the wall centre-line in plan (x, z). */
  from: readonly [x: number, z: number]
  to: readonly [x: number, z: number]
  /** Base level and wall height. */
  y: number
  height: number
  /** Target block length and course height; snapped to fit the wall exactly. */
  blockLength?: number
  courseHeight?: number
  thickness?: number
  window: BuildWindow
  /**
   * Opening (window/door) for a course, as a [from, to] fraction (0→1) of
   * the wall length, or null for a solid course. Blocks are cut at its edges
   * so openings stay rectangular across bonded courses.
   */
  opening?: (course: number, courses: number) => readonly [from: number, to: number] | null
}

/**
 * A sandcrete block wall laid course by course (bottom to top, left to right).
 * Alternate courses are offset by half a block, like real bonding.
 */
export function blockWall({
  from,
  to,
  y,
  height,
  blockLength = 0.9,
  courseHeight = 0.45,
  thickness = 0.22,
  window: [start, end],
  opening,
}: BlockWallOptions): BuildPiece[] {
  const dx = to[0] - from[0]
  const dz = to[1] - from[1]
  const length = Math.hypot(dx, dz)
  if (length <= 0.01 || height <= 0.01) return []

  const blocks = Math.max(1, Math.round(length / blockLength))
  const courses = Math.max(1, Math.round(height / courseHeight))
  const unit = length / blocks
  const course = height / courses
  const ux = dx / length
  const uz = dz / length
  const rotationY = -Math.atan2(dz, dx)
  const span = end - start
  const gap = 0.02

  const pieces: BuildPiece[] = []
  for (let c = 0; c < courses; c += 1) {
    const offset = c % 2 === 1 ? unit / 2 : 0
    const t0 = start + (span * c) / courses
    const courseWindow: BuildWindow = [t0, t0 + span / courses]

    for (let b = 0; b <= blocks; b += 1) {
      // Offset courses have a half block at each end.
      const a = Math.max(0, b * unit - offset)
      const bEnd = Math.min(length, (b + 1) * unit - offset)
      if (bEnd - a <= gap) continue
      const hole = opening?.(c, courses)
      const parts: Array<readonly [number, number]> = hole
        ? [
            [a, Math.min(bEnd, hole[0] * length)],
            [Math.max(a, hole[1] * length), bEnd],
          ]
        : [[a, bEnd]]

      for (const [pa, pb] of parts) {
        if (pb - pa <= gap) continue
        const mid = (pa + pb) / 2
        pieces.push({
          position: [from[0] + ux * mid, y + c * course, from[1] + uz * mid],
          size: [pb - pa - gap, course - gap, thickness],
          rotationY,
          window: courseWindow,
          mode: 'drop',
          dropHeight: 0.35,
        })
      }
    }
  }
  return pieces
}
