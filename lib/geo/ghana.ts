/*
 * Ghana geography for the projects map (plan §4.3 #2). Three-free: used by
 * the eager page (pins, poster) and the lazy 3D scene.
 *
 * The outline itself lives in ./ghana-outline (server poster + lazy scene
 * only), so client bundles do not carry it.
 */

export type LonLat = readonly [lon: number, lat: number]

export const GHANA_BOUNDS = { west: -3.244, east: 1.187, south: 4.762, north: 11.167 } as const

/** Mid-latitude scale so a degree of longitude is drawn at its true width. */
const LON_SCALE = Math.cos((7.96 * Math.PI) / 180)

/**
 * Equirectangular projection into map units (1 unit = 1° of latitude),
 * origin at the bounds centre, x east, y north.
 */
export function projectLonLat([lon, lat]: LonLat): readonly [x: number, y: number] {
  const lonMid = (GHANA_BOUNDS.west + GHANA_BOUNDS.east) / 2
  const latMid = (GHANA_BOUNDS.south + GHANA_BOUNDS.north) / 2
  return [(lon - lonMid) * LON_SCALE, lat - latMid]
}

/** Map size in map units. */
export const GHANA_SIZE = {
  width: (GHANA_BOUNDS.east - GHANA_BOUNDS.west) * LON_SCALE,
  height: GHANA_BOUNDS.north - GHANA_BOUNDS.south,
} as const

export type PlaceId = 'accra' | 'kumasi' | 'dodowa' | 'atiavi'

/**
 * Project towns. Keys match the first part of `Project.location` in
 * lib/content/projects.ts ("Accra, Greater Accra Region" → accra).
 */
export const PLACES: Record<PlaceId, LonLat> = {
  accra: [-0.187, 5.604],
  kumasi: [-1.624, 6.688],
  dodowa: [-0.098, 5.882],
  // CONFIRM: Atiavi (Anloga District, Volta), best estimate on the Keta lagoon coast west of Anloga.
  atiavi: [0.84, 5.79],
}

export function placeIdOf(location: string): PlaceId | null {
  const key = location.split(',')[0]?.trim().toLowerCase() ?? ''
  return key in PLACES ? (key as PlaceId) : null
}

/** Frame around the map (poster viewBox and the map panel's aspect ratio). */
const FRAME_PAD = 0.45
export const MAP_FRAME = {
  width: GHANA_SIZE.width + FRAME_PAD * 2,
  height: GHANA_SIZE.height + FRAME_PAD * 2,
} as const

/** Position inside MAP_FRAME as percentages from the top-left (flat, north up). */
export function framePercent(lonLat: LonLat): readonly [left: number, top: number] {
  const [x, y] = projectLonLat(lonLat)
  return [((x + MAP_FRAME.width / 2) / MAP_FRAME.width) * 100, ((MAP_FRAME.height / 2 - y) / MAP_FRAME.height) * 100]
}
