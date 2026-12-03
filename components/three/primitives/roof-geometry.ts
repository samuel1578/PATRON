import { ExtrudeGeometry, Path, Shape } from 'three'

export type RoofKind = 'gable' | 'low-gable' | 'flat'

/** Rise of a pitched roof as a fraction of its depth. */
export const ROOF_RISE: Record<RoofKind, number> = { gable: 0.38, 'low-gable': 0.12, flat: 0 }

export function roofGeometry(kind: RoofKind, width: number, depth: number): ExtrudeGeometry {
  if (kind === 'flat') {
    // Parapet ring: a gold band around a flat roof.
    const band = 0.25
    const outline = new Shape()
    outline.moveTo(-width / 2, -depth / 2)
    outline.lineTo(width / 2, -depth / 2)
    outline.lineTo(width / 2, depth / 2)
    outline.lineTo(-width / 2, depth / 2)
    outline.closePath()
    const hole = new Path()
    hole.moveTo(-width / 2 + band, -depth / 2 + band)
    hole.lineTo(-width / 2 + band, depth / 2 - band)
    hole.lineTo(width / 2 - band, depth / 2 - band)
    hole.lineTo(width / 2 - band, -depth / 2 + band)
    hole.closePath()
    outline.holes.push(hole)
    const geometry = new ExtrudeGeometry(outline, { depth: 0.7, bevelEnabled: false })
    // Extrusion runs along +z; lay it flat so it rises along +y.
    geometry.rotateX(-Math.PI / 2)
    return geometry
  }

  // Gable prism: triangle across the depth, extruded along the width (x).
  const rise = depth * ROOF_RISE[kind]
  const profile = new Shape()
  profile.moveTo(-depth / 2, 0)
  profile.lineTo(depth / 2, 0)
  profile.lineTo(0, rise)
  profile.closePath()
  const geometry = new ExtrudeGeometry(profile, { depth: width, bevelEnabled: false })
  geometry.translate(0, 0, -width / 2)
  geometry.rotateY(Math.PI / 2)
  return geometry
}
