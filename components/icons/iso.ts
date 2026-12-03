/**
 * Isometric line-drawing helper for the service pictograms.
 *
 * Shapes are described as polylines in 3D site units (x to the right-back,
 * y to the left-back, z up), projected with a true isometric projection and
 * fitted into a square grid. Only edges a viewer can see are listed by hand,
 * so the output is a clean line drawing with no hidden-line clutter.
 */

export type Point3 = readonly [x: number, y: number, z: number]

export type IsoStroke = {
  points: readonly Point3[]
  closed?: boolean
  /** Dashed: proposed / new work, as on a drawing. */
  dashed?: boolean
}

export type IsoPath = {
  d: string
  dashed: boolean
}

const COS_30 = Math.cos(Math.PI / 6)

function project([x, y, z]: Point3): readonly [number, number] {
  return [(x - y) * COS_30, (x + y) * 0.5 - z]
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}

/**
 * Project and fit strokes into a `grid` × `grid` box with `padding` on every
 * side. Pass `frame` points to fit several drawings at one shared scale.
 */
export function isoPaths(strokes: readonly IsoStroke[], grid = 48, padding = 4, frame: readonly Point3[] = []): IsoPath[] {
  const projected = strokes.map((stroke) => stroke.points.map(project))
  const all = [...projected.flat(), ...frame.map(project)]

  const xs = all.map(([x]) => x)
  const ys = all.map(([, y]) => y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)

  const inner = grid - padding * 2
  const scale = Math.min(inner / (maxX - minX), inner / (maxY - minY))
  const offsetX = (grid - (maxX - minX) * scale) / 2 - minX * scale
  const offsetY = (grid - (maxY - minY) * scale) / 2 - minY * scale

  return projected.map((points, index) => {
    const stroke = strokes[index]
    const segments = points.map(([x, y], pointIndex) => {
      const command = pointIndex === 0 ? 'M' : 'L'
      return `${command}${round(x * scale + offsetX)} ${round(y * scale + offsetY)}`
    })
    return {
      d: segments.join('') + (stroke?.closed ? 'Z' : ''),
      dashed: stroke?.dashed ?? false,
    }
  })
}
