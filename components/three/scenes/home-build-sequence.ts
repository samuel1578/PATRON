import { MathUtils, Vector3 } from 'three'
import { BUILD_BEATS } from '@/components/three/primitives/beats'
import { createBuilding } from '@/components/three/primitives/building'
import { buildingExtent } from '@/components/three/primitives/building-geometry'
import { defineScene } from '@/components/three/runtime'

/*
 * Home "Foundation to Future" (plan §4.1 #3). Scroll progress 0→1 drives the
 * four beats on an apartment block; the camera starts as an overhead
 * blueprint view and eases into a ¾ hero angle as the gold roof lands.
 * At progress 1 the frame is a complete still image.
 */

const TYPOLOGY = 'apartment'
const target = new Vector3()

export const mount = defineScene(({ scene, camera, quality }) => {
  const building = createBuilding({ typology: TYPOLOGY, quality, tone: 'dark' })
  scene.add(building.group)

  const extent = buildingExtent(TYPOLOGY)
  // Radii to frame: the plan (set-out, seen from above) and the whole block
  // with its parapet (finish). Distances are fitted to the live fov/aspect so
  // the tall, narrow desktop panel and the short mobile one both hold the
  // full building.
  const planRadius = Math.hypot(extent.width, extent.depth) * 0.5 * 1.6
  const blockRadius = Math.hypot(extent.width, extent.depth, extent.height) * 0.5 * 1.1
  let shown = Number.NaN

  function placeCamera(progress: number): void {
    // Overhead during set-out, swinging round through foundation/structure,
    // settling into the hero angle (from the sunlit west side) at the finish.
    const swing = MathUtils.smoothstep(progress, BUILD_BEATS.setOut[1] * 0.6, 1)
    const elevation = MathUtils.lerp(80, 24, swing) * MathUtils.DEG2RAD
    const azimuth = MathUtils.lerp(-10, -50, swing) * MathUtils.DEG2RAD
    const halfV = (camera.fov * MathUtils.DEG2RAD) / 2
    const halfH = Math.atan(Math.tan(halfV) * camera.aspect)
    const radius = MathUtils.lerp(planRadius, blockRadius, swing)
    const distance = radius / Math.sin(Math.min(halfV, halfH))
    camera.position.set(
      Math.sin(azimuth) * Math.cos(elevation) * distance,
      Math.sin(elevation) * distance,
      Math.cos(azimuth) * Math.cos(elevation) * distance,
    )
    target.set(0, extent.height * 0.5 * swing, 0)
    camera.lookAt(target)
  }

  return {
    update(progress, delta) {
      // Damp toward the scroll position so scrubbing stays smooth.
      shown = Number.isNaN(shown) ? progress : shown + (progress - shown) * (1 - Math.exp(-delta * 8))
      if (Math.abs(progress - shown) < 0.0005) shown = progress
      building.update(shown)
      placeCamera(shown)
      return shown !== progress
    },
    dispose() {
      scene.remove(building.group)
      building.dispose()
    },
  }
})
