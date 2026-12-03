import type { BuildPiece, BuildWindow } from '@/components/three/primitives/build-instances'

type RebarCageOptions = {
  x: number
  z: number
  /** Base level. */
  y?: number
  height: number
  /** Cage width (square), centre-line to centre-line of the bars. */
  width?: number
  barSize?: number
  stirrupSpacing?: number
  window: BuildWindow
  /** Skip stirrups (low quality). */
  barsOnly?: boolean
}

/**
 * A column starter cage: four vertical bars that grow upwards, then square
 * stirrups (four thin bars each) that pop on bottom to top. All steel pieces,
 * meant for one shared instanced mesh.
 */
export function rebarCage({
  x,
  z,
  y = 0,
  height,
  width = 0.32,
  barSize = 0.045,
  stirrupSpacing = 0.35,
  window: [start, end],
  barsOnly = false,
}: RebarCageOptions): BuildPiece[] {
  const half = width / 2
  const span = end - start
  const barsWindow: BuildWindow = [start, start + span * 0.55]
  const pieces: BuildPiece[] = []

  for (const [dx, dz] of [[-half, -half], [half, -half], [half, half], [-half, half]] as const) {
    pieces.push({ position: [x + dx, y, z + dz], size: [barSize, height, barSize], window: barsWindow, mode: 'grow' })
  }

  if (barsOnly) return pieces

  const count = Math.max(1, Math.floor((height - 0.15) / stirrupSpacing))
  const stirrupSize = barSize * 0.6
  for (let index = 0; index < count; index += 1) {
    const level = y + 0.15 + index * stirrupSpacing
    const t0 = start + span * (0.45 + (0.5 * index) / count)
    const stirrupWindow: BuildWindow = [t0, t0 + span * 0.12]
    const length = width + barSize
    pieces.push(
      { position: [x, level, z - half], size: [length, stirrupSize, stirrupSize], window: stirrupWindow, mode: 'pop' },
      { position: [x, level, z + half], size: [length, stirrupSize, stirrupSize], window: stirrupWindow, mode: 'pop' },
      { position: [x - half, level, z], size: [stirrupSize, stirrupSize, length], window: stirrupWindow, mode: 'pop' },
      { position: [x + half, level, z], size: [stirrupSize, stirrupSize, length], window: stirrupWindow, mode: 'pop' },
    )
  }
  return pieces
}
