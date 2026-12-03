import { CircleGeometry, Group, Mesh } from 'three'
import { materials } from '@/components/three/materials'
import { BUILD_BEATS, type LineTone, type Quality, type Typology } from '@/components/three/primitives/beats'
import { createBuildInstances } from '@/components/three/primitives/build-instances'
import { GROUND_SEGMENTS, generateBuilding } from '@/components/three/primitives/building-geometry'
import { createLineSet } from '@/components/three/primitives/line-set'
import { createRoofGold } from '@/components/three/primitives/roof-gold'

/**
 * A parametric building that builds itself from the ground up as progress
 * goes 0 → 1 (geometry in building-geometry.ts).
 *
 * Draw calls: ground 1 + setting-out lines 1 + concrete 1 + steel 1 +
 * blocks 1 + gold roof 1 (+ ghost wireframe 1) = 6–7.
 */

export type BuildingOptions = {
  typology: Typology
  quality?: Quality
  /** Blueprint line colour: navy on light backgrounds, white on navy. */
  tone?: LineTone
  /** Draw the full massing as a blueprint wireframe behind the built parts. */
  ghost?: boolean
  /** Show the laterite site plot under the building. */
  ground?: boolean
}

export type Building = {
  group: Group
  update: (progress: number) => void
  dispose: () => void
}

export function createBuilding({ typology, quality = 'high', tone = 'light', ghost = false, ground = true }: BuildingOptions): Building {
  const geometry = generateBuilding(typology, quality)
  const lineMaterial = tone === 'light' ? materials.blueprintOnLight : materials.blueprintOnDark
  const group = new Group()
  const disposers: Array<() => void> = []

  if (ground) {
    const plot = new CircleGeometry(geometry.groundRadius, GROUND_SEGMENTS)
    const mesh = new Mesh(plot, materials.ground)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = -0.01
    group.add(mesh)
    disposers.push(() => plot.dispose())
  }

  const settingOut = createLineSet(geometry.settingOut, lineMaterial, BUILD_BEATS.setOut)
  const parts = [
    settingOut,
    ...(ghost ? [createLineSet(geometry.ghost, lineMaterial)] : []),
  ]
  const solids = [
    createBuildInstances(geometry.concrete, materials.concrete),
    createBuildInstances(geometry.steel, materials.steel),
    createBuildInstances(geometry.blocks, materials.block),
  ]
  const roof = createRoofGold({ ...geometry.roof, window: BUILD_BEATS.finish })

  parts.forEach((part) => group.add(part.object))
  solids.forEach((solid) => group.add(solid.mesh))
  group.add(roof.object)

  return {
    group,
    update(progress: number) {
      settingOut.update(progress)
      solids.forEach((solid) => solid.update(progress))
      roof.update(progress)
    },
    dispose() {
      parts.forEach((part) => part.dispose())
      solids.forEach((solid) => solid.dispose())
      roof.dispose()
      disposers.forEach((dispose) => dispose())
    },
  }
}
