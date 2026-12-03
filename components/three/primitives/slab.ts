import type { BuildPiece, BuildWindow } from '@/components/three/primitives/build-instances'

type SlabOptions = {
  width: number
  depth: number
  /** Underside level. */
  y: number
  thickness?: number
  x?: number
  z?: number
  window: BuildWindow
}

/** A floor slab that lowers onto the columns. */
export function slab({ width, depth, y, thickness = 0.25, x = 0, z = 0, window }: SlabOptions): BuildPiece {
  return { position: [x, y, z], size: [width, thickness, depth], window, mode: 'drop', dropHeight: 0.8 }
}
