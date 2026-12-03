import { Euler, InstancedMesh, Matrix4, Quaternion, Vector3, type Material } from 'three'
import { unitBox } from '@/components/three/materials'

export type Vec3 = readonly [x: number, y: number, z: number]

/** Progress sub-range [start, end] in which a piece builds in. */
export type BuildWindow = readonly [start: number, end: number]

/**
 * How a piece appears inside its window:
 * - `grow`: rises from its base (concrete pours, bars extend);
 * - `drop`: lowers into place from `dropHeight` above (slabs, blocks);
 * - `pop`: scales up from its centre (stirrups, small parts).
 */
export type BuildMode = 'grow' | 'drop' | 'pop'

export type BuildPiece = {
  /** Bottom-centre position. */
  position: Vec3
  /** Width (x), height (y), depth (z). */
  size: Vec3
  window: BuildWindow
  mode?: BuildMode
  rotationY?: number
  dropHeight?: number
}

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value
}

/** Local 0→1 progress of `progress` inside `window`. */
export function windowProgress(progress: number, [start, end]: BuildWindow): number {
  if (end <= start) return progress >= end ? 1 : 0
  return clamp01((progress - start) / (end - start))
}

/** Fast out, long settle: close to the standard ease. */
export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

const matrix = new Matrix4()
const position = new Vector3()
const scale = new Vector3()
const quaternion = new Quaternion()
const euler = new Euler()
const HIDDEN = new Matrix4().makeScale(0, 0, 0)

export type BuildInstances = {
  mesh: InstancedMesh
  /** Rewrites matrices only when progress changed. */
  update: (progress: number) => void
  dispose: () => void
}

/** One instanced mesh (one draw call) of unit boxes that build in by progress. */
export function createBuildInstances(pieces: readonly BuildPiece[], material: Material): BuildInstances {
  const mesh = new InstancedMesh(unitBox, material, Math.max(1, pieces.length))
  mesh.count = pieces.length
  mesh.frustumCulled = false
  let last = Number.NaN

  function update(progress: number): void {
    if (progress === last) return
    last = progress
    for (let index = 0; index < pieces.length; index += 1) {
      const piece = pieces[index]
      if (!piece) continue
      const local = windowProgress(progress, piece.window)
      if (local <= 0) {
        mesh.setMatrixAt(index, HIDDEN)
        continue
      }
      const t = easeOutCubic(local)
      const [x, y, z] = piece.position
      const [w, h, d] = piece.size
      position.set(x, y, z)
      scale.set(w, h, d)
      switch (piece.mode ?? 'grow') {
        case 'grow':
          scale.y = h * t
          break
        case 'drop':
          position.y = y + (1 - t) * (piece.dropHeight ?? 0.6)
          break
        case 'pop':
          scale.multiplyScalar(t)
          position.y = y + (h * (1 - t)) / 2
          break
      }
      quaternion.setFromEuler(euler.set(0, piece.rotationY ?? 0, 0))
      matrix.compose(position, quaternion, scale)
      mesh.setMatrixAt(index, matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }

  return {
    mesh,
    update,
    // Geometry and material are shared (materials.ts); only the instance buffer is ours.
    dispose: () => mesh.dispose(),
  }
}
