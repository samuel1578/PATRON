import {
  BoxGeometry,
  Color,
  LineBasicMaterial,
  MeshStandardMaterial,
  type Material,
} from 'three'

/**
 * Shared materials and geometry for every PATRON scene, created once per
 * page load (this module only loads inside the lazy, client-only 3D chunk).
 * Procedural only: no textures, HDRs or GLTF (plan §2).
 *
 * Meshes that use these set `dispose={null}` so unmounting one scene does not
 * dispose objects another scene still uses.
 */

export const PALETTE = {
  navy: new Color('#172b4d'),
  gold: new Color('#c9a13b'),
  stone: new Color('#f5f3ef'),
  concrete: new Color('#b9b3a9'),
  block: new Color('#d3ccc0'),
  steel: new Color('#5f6b7a'),
  laterite: new Color('#a4532c'),
  white: new Color('#ffffff'),
} as const

/** Late-afternoon Accra sun: warm, low, from the west (plan §1). */
export const LIGHTING = {
  key: { color: '#ffd8a3', intensity: 2.4, position: [-9, 5, 4] as const },
  ambient: { sky: '#dfe6f0', ground: '#172b4d', intensity: 1.4 },
} as const

export const materials = {
  /** Blueprint line on a light (stone/white) background. */
  blueprintOnLight: new LineBasicMaterial({ color: PALETTE.navy, transparent: true, opacity: 0.55 }),
  /** Blueprint line on a navy background. */
  blueprintOnDark: new LineBasicMaterial({ color: PALETTE.white, transparent: true, opacity: 0.6 }),
  /** Gold setting-out / survey line. */
  surveyGold: new LineBasicMaterial({ color: PALETTE.gold }),
  concrete: new MeshStandardMaterial({ color: PALETTE.concrete, roughness: 0.95, metalness: 0 }),
  block: new MeshStandardMaterial({ color: PALETTE.block, roughness: 0.9, metalness: 0 }),
  steel: new MeshStandardMaterial({ color: PALETTE.steel, roughness: 0.45, metalness: 0.65 }),
  gold: new MeshStandardMaterial({ color: PALETTE.gold, roughness: 0.4, metalness: 0.35 }),
  glass: new MeshStandardMaterial({ color: '#9fb3c8', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.55 }),
  ground: new MeshStandardMaterial({ color: PALETTE.laterite, roughness: 1, metalness: 0 }),
} satisfies Record<string, Material>

/** Unit cube with its origin at the bottom centre, so scaling Y grows upwards. */
export const unitBox = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
