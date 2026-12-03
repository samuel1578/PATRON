import type { BuildPiece, BuildWindow } from '@/components/three/primitives/build-instances'

type ColumnOptions = {
  x: number
  z: number
  y: number
  height: number
  size?: number
  window: BuildWindow
}

/** A concrete column that fills from its base upwards. */
export function column({ x, z, y, height, size = 0.4, window }: ColumnOptions): BuildPiece {
  return { position: [x, y, z], size: [size, height, size], window, mode: 'grow' }
}

type PadOptions = {
  x: number
  z: number
  size?: number
  depth?: number
  window: BuildWindow
}

/** A pad footing: sits mostly below ground, its top just above it. */
export function padFooting({ x, z, size = 1.2, depth = 0.5, window }: PadOptions): BuildPiece {
  return { position: [x, 0.15 - depth, z], size: [size, depth, size], window, mode: 'grow' }
}
