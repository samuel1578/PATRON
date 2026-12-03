import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  EdgesGeometry,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Vector3,
} from 'three'
import type { Segment } from '@/components/three/primitives/line-set'

/*
 * Finished-building models for the services site model. Each building is a
 * list of coloured parts (boxes, roofs, cylinders) in plot units, merged
 * into ONE mesh with per-vertex colour and a per-vertex building id, so all
 * buildings together cost a single draw call. The scene grows each building
 * on its own through a uniform indexed by that id.
 *
 * Footprints match the massing used by the SVG poster, so the poster and the
 * scene still line up.
 *
 * Palette (one distinct identity per building):
 * - house: cream walls, terracotta hip roof, black polytank on a stand;
 * - hotel: warm stone podium with a glazed ground floor, white tower with
 *   blue glass ribbons, gold parapet and crown;
 * - school: ochre walls with a maroon dado, blue louvre windows, green
 *   gable roofs, a veranda and the kitchen chimney;
 * - factory: light steel cladding with a blue brand band, roller doors,
 *   blue water tanks, a white office block and a delivery truck.
 */

/** Building ids (vertex attribute `buildingId`, index into the rise uniform). */
export const BUILDING_ID = { house: 0, hotel: 1, school: 2, factory: 3, extension: 4, landscape: 5 } as const
export const BUILDING_COUNT = 6

type Part = { geometry: BufferGeometry; color: string; outline?: boolean }

const COLORS = {
  plinth: '#8f8a82',
  paving: '#6f7682',
  window: '#24364d',
  white: '#f4f2ec',
  houseWall: '#efe2c6',
  terracotta: '#b4553a',
  door: '#6b4329',
  polytank: '#262626',
  stand: '#7c8189',
  podium: '#d6c9b1',
  glass: '#3e6a8e',
  towerWall: '#ffffff',
  roofDeck: '#8e949b',
  gold: '#c9a13b',
  plant: '#9aa0a6',
  ochre: '#e3c77c',
  maroon: '#7a3328',
  louvre: '#4f82ad',
  roofGreen: '#3d7866',
  chimney: '#857a70',
  cladding: '#c3cbd3',
  brandBlue: '#2c6db0',
  roofSteel: '#e1e5e9',
  roller: '#87909a',
  tank: '#2f78c4',
  tyre: '#1f1f1f',
  trunk: '#6a4a30',
  leaf: '#4c7a3b',
  leafDark: '#3c6531',
} as const

/** Box resting on `y` (base), centred on x/z. */
function box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, outline = false): Part {
  const geometry = new BoxGeometry(w, h, d).translate(x, y + h / 2, z)
  return { geometry, color, outline }
}

/** Parapet: a ring of four low walls around a w × d roof (the roof itself shows inside). */
function parapet(x: number, y: number, z: number, w: number, d: number, h: number, color: string, t = 0.22): Part[] {
  return [
    box(x, y, z - d / 2 + t / 2, w, h, t, color),
    box(x, y, z + d / 2 - t / 2, w, h, t, color),
    box(x - w / 2 + t / 2, y, z, t, h, d - 2 * t, color),
    box(x + w / 2 - t / 2, y, z, t, h, d - 2 * t, color),
  ]
}

function cylinder(x: number, y: number, z: number, radius: number, h: number, color: string): Part {
  return { geometry: new CylinderGeometry(radius, radius, h, 14).translate(x, y + h / 2, z), color }
}

/**
 * Pitched roof over a w × d rectangle, base at `y`, ridge `h` above it.
 * `ridgeHalf` = w / 2 gives a gable, less gives a hip. `alongZ` turns the
 * ridge to run along z (then w is the z length).
 */
function roof(x: number, y: number, z: number, w: number, d: number, h: number, color: string, ridgeHalf: number, alongZ = false): Part {
  const hw = w / 2
  const hd = d / 2
  const A = new Vector3(-hw, 0, hd)
  const B = new Vector3(hw, 0, hd)
  const C = new Vector3(hw, 0, -hd)
  const D = new Vector3(-hw, 0, -hd)
  const R0 = new Vector3(-ridgeHalf, h, 0)
  const R1 = new Vector3(ridgeHalf, h, 0)
  const faces: Vector3[][] = [
    [A, B, R1, R0],
    [D, C, R1, R0],
    [A, D, R0],
    [B, C, R1],
    [A, B, C, D],
  ]
  const geometry = polyhedron(faces, new Vector3(0, h / 3, 0))
  if (alongZ) geometry.rotateY(Math.PI / 2)
  geometry.translate(x, y, z)
  return { geometry, color, outline: true }
}

/** Flat-shaded solid from planar polygons; every face is wound to face away from `center`. */
function polyhedron(faces: readonly Vector3[][], center: Vector3): BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const edge1 = new Vector3()
  const edge2 = new Vector3()
  const normal = new Vector3()
  const centroid = new Vector3()
  for (const face of faces) {
    for (let index = 1; index < face.length - 1; index += 1) {
      let a = face[0]!
      let b = face[index]!
      const c = face[index + 1]!
      normal.crossVectors(edge1.subVectors(b, a), edge2.subVectors(c, a)).normalize()
      centroid.copy(a).add(b).add(c).divideScalar(3).sub(center)
      if (normal.dot(centroid) < 0) {
        ;[a, b] = [b, a]
        normal.negate()
      }
      for (const vertex of [a, b, c]) {
        positions.push(vertex.x, vertex.y, vertex.z)
        normals.push(normal.x, normal.y, normal.z)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  return geometry
}

function tree(x: number, z: number, scale: number, color: string): Part[] {
  return [
    box(x, 0, z, 0.25 * scale, 1.4 * scale, 0.25 * scale, COLORS.trunk),
    { geometry: new IcosahedronGeometry(1.05 * scale, 0).translate(x, 2.05 * scale, z), color },
  ]
}

/** Residential: Ghanaian bungalow on a plinth with a front veranda. Centre [-11, 6]. */
function house(): Part[] {
  const cx = -11
  const cz = 6
  const front = cz + 2.5
  const parts: Part[] = [
    box(cx, 0, cz + 0.6, 6.4, 0.3, 6.6, COLORS.plinth),
    box(cx, 0.3, cz, 6, 2.7, 5, COLORS.houseWall, true),
    roof(cx, 3, cz + 0.55, 7.2, 6.9, 1.7, COLORS.terracotta, 0.2),
    // Front: door between two windows; veranda columns.
    box(cx, 0.3, front + 0.02, 0.9, 2.1, 0.06, COLORS.door),
    box(cx - 1.9, 1.2, front + 0.02, 1.1, 1.2, 0.06, COLORS.window),
    box(cx + 1.9, 1.2, front + 0.02, 1.1, 1.2, 0.06, COLORS.window),
    // Sides and back.
    box(cx - 3.02, 1.2, cz - 0.6, 0.06, 1.2, 1.2, COLORS.window),
    box(cx + 3.02, 1.2, cz - 0.6, 0.06, 1.2, 1.2, COLORS.window),
    box(cx - 1.5, 1.2, cz - 2.52, 1.1, 1.2, 0.06, COLORS.window),
    box(cx + 1.5, 1.2, cz - 2.52, 1.1, 1.2, 0.06, COLORS.window),
    // Black polytank on a steel stand behind the house.
    box(cx - 2.2, 0, cz - 3.4, 1.1, 2.9, 1.1, COLORS.stand),
    cylinder(cx - 2.2, 2.9, cz - 3.4, 0.6, 1.3, COLORS.polytank),
    // Paved drive.
    box(cx, 0, cz + 5.1, 3, 0.04, 2.4, COLORS.paving),
  ]
  for (const offset of [-2.85, -0.95, 0.95, 2.85]) parts.push(box(cx + offset, 0.3, front + 1.05, 0.22, 2.7, 0.22, COLORS.white))
  return parts
}

/** Renovation extension, in local coordinates (the scene slides it onto the house). */
function extension(): Part[] {
  return [
    box(0, 0, 0, 3.2, 0.3, 4.2, COLORS.plinth),
    box(0, 0.3, 0, 3, 2.7, 4, COLORS.houseWall, true),
    roof(0, 3, 0, 4.6, 3.6, 1.2, COLORS.terracotta, 0.5, true),
    box(0, 1.2, 2.02, 1.1, 1.2, 0.06, COLORS.window),
    box(1.52, 1.2, 0, 0.06, 1.2, 1.4, COLORS.window),
  ]
}

/** Commercial: hotel podium with a glazed lobby and a tower of glass ribbons. */
function hotel(): Part[] {
  const parts: Part[] = [
    box(8, 0, -6, 10, 3.2, 8, COLORS.podium, true),
    box(8, 0.25, -6, 10.06, 2.0, 8.06, COLORS.glass),
    box(8, 3.2, -6, 9.9, 0.04, 7.9, COLORS.roofDeck),
    ...parapet(8, 3.2, -6, 10.12, 8.12, 0.45, COLORS.gold),
    // Entrance canopy on two columns.
    box(8, 2.35, -1.25, 4.2, 0.22, 1.5, COLORS.white),
    box(6.2, 0, -0.65, 0.16, 2.35, 0.16, COLORS.white),
    box(9.8, 0, -0.65, 0.16, 2.35, 0.16, COLORS.white),
    // Tower.
    box(8.5, 3.48, -6.5, 5, 12.0, 5, COLORS.towerWall, true),
    box(8.5, 15.48, -6.5, 4.9, 0.04, 4.9, COLORS.roofDeck),
    ...parapet(8.5, 15.48, -6.5, 5.3, 5.3, 0.6, COLORS.gold),
    box(9.2, 16.03, -7, 1.8, 0.8, 1.5, COLORS.plant),
    // Forecourt.
    box(8, 0, 0.9, 6, 0.04, 2.6, COLORS.paving),
  ]
  for (let floor = 0; floor < 5; floor += 1) parts.push(box(8.5, 4.05 + floor * 2.35, -6.5, 5.06, 1.25, 5.06, COLORS.glass))
  // Vertical white fins break the ribbons into bays on the two visible faces.
  for (const offset of [-1.25, 0, 1.25]) {
    parts.push(box(8.5 + offset, 3.48, -6.5 + 2.55, 0.18, 12, 0.1, COLORS.towerWall))
    parts.push(box(8.5 + 2.55, 3.48, -6.5 + offset, 0.1, 12, 0.18, COLORS.towerWall))
  }
  return parts
}

/** Institutional: school dining hall with a veranda, and the kitchen with its chimney. */
function school(): Part[] {
  const hall = { x: -10, z: -7 }
  const kitchen = { x: -3.5, z: -7.5 }
  const parts: Part[] = [
    box(hall.x, 0, hall.z + 0.5, 10.4, 0.3, 7.2, COLORS.plinth),
    box(hall.x, 0.3, hall.z, 10, 3.2, 6, COLORS.ochre, true),
    box(hall.x, 0.3, hall.z, 10.04, 0.85, 6.04, COLORS.maroon),
    roof(hall.x, 3.5, hall.z + 0.6, 10.8, 7.6, 1.5, COLORS.roofGreen, 5.4),
    box(kitchen.x, 0, kitchen.z, 3.8, 0.3, 4.3, COLORS.plinth),
    box(kitchen.x, 0.3, kitchen.z, 3.5, 2.7, 4, COLORS.ochre, true),
    box(kitchen.x, 0.3, kitchen.z, 3.54, 0.85, 4.04, COLORS.maroon),
    roof(kitchen.x, 3, kitchen.z, 4.6, 4.1, 1.1, COLORS.roofGreen, 2.3, true),
    box(kitchen.x + 0.9, 3, kitchen.z - 1.1, 0.5, 2.0, 0.5, COLORS.chimney),
    box(kitchen.x + 1.77, 1.4, kitchen.z, 0.06, 1.1, 1.2, COLORS.louvre),
    box(kitchen.x, 0.3, kitchen.z + 2.02, 0.9, 2.1, 0.06, COLORS.door),
  ]
  // Blue louvre windows along the front and back of the hall.
  for (let bay = 0; bay < 5; bay += 1) {
    const x = hall.x - 4 + bay * 2
    parts.push(box(x, 1.5, hall.z + 3.02, 1.2, 1.4, 0.06, COLORS.louvre))
    parts.push(box(x, 1.5, hall.z - 3.02, 1.2, 1.4, 0.06, COLORS.louvre))
  }
  // Veranda columns under the roof overhang.
  for (let column = 0; column < 6; column += 1) {
    parts.push(box(hall.x - 4.8 + column * 1.92, 0.3, hall.z + 3.75, 0.24, 3.2, 0.24, COLORS.white))
  }
  return parts
}

/** Industrial: water-factory shed with roller doors, office block, tanks and a truck. */
function factory(): Part[] {
  const shed = { x: 10, z: 7 }
  const office = { x: 3, z: 8.5 }
  const parts: Part[] = [
    box(shed.x, 0, shed.z, 11.3, 0.2, 8.3, COLORS.plinth),
    box(shed.x, 0.2, shed.z, 11, 4.4, 8, COLORS.cladding, true),
    box(shed.x, 3.3, shed.z, 11.06, 0.7, 8.06, COLORS.brandBlue),
    roof(shed.x, 4.6, shed.z, 11.6, 8.6, 1.1, COLORS.roofSteel, 5.8),
    box(shed.x - 2.6, 0.2, shed.z + 4.02, 2.4, 3.0, 0.06, COLORS.roller),
    box(shed.x + 2.0, 0.2, shed.z + 4.02, 2.4, 3.0, 0.06, COLORS.roller),
    // Office block with a glazed band and a parapet.
    box(office.x, 0, office.z, 3.3, 0.2, 4.3, COLORS.plinth),
    box(office.x, 0.2, office.z, 3, 2.8, 4, COLORS.white, true),
    box(office.x, 1.1, office.z, 3.06, 1.1, 4.06, COLORS.glass),
    box(office.x, 3.0, office.z, 2.9, 0.04, 3.9, COLORS.roofDeck),
    ...parapet(office.x, 3.0, office.z, 3.15, 4.15, 0.35, COLORS.brandBlue, 0.18),
    // Water tanks behind the shed.
    cylinder(16.8, 0, 4.2, 0.85, 2.8, COLORS.tank),
    cylinder(16.8, 0, 6.3, 0.85, 2.8, COLORS.tank),
    // Delivery truck at the loading bay.
    box(7.9, 0.15, 13, 4.2, 0.35, 1.3, COLORS.tyre),
    box(7.4, 0.5, 13, 3, 1.7, 1.5, COLORS.white),
    box(9.55, 0.5, 13, 1.1, 1.35, 1.5, COLORS.brandBlue),
    box(10.12, 1.15, 13, 0.04, 0.5, 1.2, COLORS.window),
    // Yard.
    box(shed.x - 1, 0, 13, 9, 0.04, 3, COLORS.paving),
  ]
  return parts
}

/** Trees around the plot (always shown). */
function landscape(): Part[] {
  return [
    ...tree(-16.5, 11.5, 1, COLORS.leaf),
    ...tree(-17.5, 1.5, 0.8, COLORS.leafDark),
    ...tree(-5, 12.5, 0.9, COLORS.leafDark),
    ...tree(-16, -12, 1.1, COLORS.leaf),
    ...tree(1.5, -12.5, 0.85, COLORS.leaf),
    ...tree(17.5, -12, 1, COLORS.leafDark),
    ...tree(17.8, 11.8, 0.9, COLORS.leaf),
  ]
}

const BUILDERS: readonly (readonly [id: number, build: () => Part[]])[] = [
  [BUILDING_ID.house, house],
  [BUILDING_ID.hotel, hotel],
  [BUILDING_ID.school, school],
  [BUILDING_ID.factory, factory],
  [BUILDING_ID.extension, extension],
  [BUILDING_ID.landscape, landscape],
]

export type SiteBuildings = {
  /** All buildings in one geometry: position, normal, color, buildingId. */
  geometry: BufferGeometry
  /** Blueprint outlines of the main volumes, and which building each belongs to. */
  outlines: { id: number; segments: Segment[] }[]
}

export function createSiteBuildings(): SiteBuildings {
  const positions: number[] = []
  const normals: number[] = []
  const colors: number[] = []
  const ids: number[] = []
  const outlines: SiteBuildings['outlines'] = []
  const color = new Color()

  for (const [id, build] of BUILDERS) {
    const segments: Segment[] = []
    for (const part of build()) {
      const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry
      const position = geometry.getAttribute('position')
      const normal = geometry.getAttribute('normal')
      color.set(part.color)
      for (let vertex = 0; vertex < position.count; vertex += 1) {
        positions.push(position.getX(vertex), position.getY(vertex), position.getZ(vertex))
        normals.push(normal.getX(vertex), normal.getY(vertex), normal.getZ(vertex))
        colors.push(color.r, color.g, color.b)
        ids.push(id)
      }
      if (part.outline) {
        const edges = new EdgesGeometry(part.geometry, 20)
        const edge = edges.getAttribute('position')
        for (let vertex = 0; vertex < edge.count; vertex += 2) {
          segments.push([
            [edge.getX(vertex), edge.getY(vertex), edge.getZ(vertex)],
            [edge.getX(vertex + 1), edge.getY(vertex + 1), edge.getZ(vertex + 1)],
          ])
        }
        edges.dispose()
      }
      if (geometry !== part.geometry) geometry.dispose()
      part.geometry.dispose()
    }
    outlines.push({ id, segments })
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('buildingId', new Float32BufferAttribute(ids, 1))
  return { geometry, outlines }
}
