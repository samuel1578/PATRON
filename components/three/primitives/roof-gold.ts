import { Mesh } from 'three'
import { materials } from '@/components/three/materials'
import { easeOutCubic, windowProgress, type BuildWindow } from '@/components/three/primitives/build-instances'
import { roofGeometry, type RoofKind } from '@/components/three/primitives/roof-geometry'

export type RoofGold = {
  object: Mesh
  update: (progress: number) => void
  dispose: () => void
}

type RoofOptions = { kind: RoofKind; width: number; depth: number; y: number; window: BuildWindow }

/** The finishing element: the roof always lands last, in gold (plan §1). */
export function createRoofGold({ kind, width, depth, y, window }: RoofOptions): RoofGold {
  const geometry = roofGeometry(kind, width, depth)
  const object = new Mesh(geometry, materials.gold)
  object.visible = false
  let last = Number.NaN

  return {
    object,
    update(progress: number) {
      if (progress === last) return
      last = progress
      const local = windowProgress(progress, window)
      object.visible = local > 0
      object.position.y = y + (1 - easeOutCubic(local)) * 2.5
    },
    dispose: () => geometry.dispose(),
  }
}
