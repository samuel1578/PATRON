import { BufferGeometry, Float32BufferAttribute, LineSegments, type LineBasicMaterial } from 'three'
import { windowProgress, type BuildWindow, type Vec3 } from '@/components/three/primitives/build-instances'

export type Segment = readonly [from: Vec3, to: Vec3]

export type LineSet = {
  object: LineSegments
  update: (progress: number) => void
  dispose: () => void
}

/**
 * Many line segments in one draw call (blueprint grids, wireframes). With a
 * window, segments draw in one after another as progress crosses it.
 */
export function createLineSet(segments: readonly Segment[], material: LineBasicMaterial, window?: BuildWindow): LineSet {
  const positions = new Float32Array(segments.length * 6)
  segments.forEach(([a, b], index) => positions.set([...a, ...b], index * 6))
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  const object = new LineSegments(geometry, material)
  object.frustumCulled = false
  let lastCount = -1

  return {
    object,
    update(progress: number) {
      if (!window) return
      const count = Math.round(windowProgress(progress, window) * segments.length) * 2
      if (count === lastCount) return
      lastCount = count
      geometry.setDrawRange(0, count)
    },
    dispose: () => geometry.dispose(),
  }
}
