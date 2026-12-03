import { MathUtils, Vector3 } from 'three'
import type { Typology } from '@/components/three/primitives/beats'
import { createBuilding } from '@/components/three/primitives/building'
import { buildingExtent } from '@/components/three/primitives/building-geometry'
import { defineScene } from '@/components/three/runtime'
import type { MountScene } from '@/components/three/types'
import { STAGE_PROGRESS, type ProjectStage } from '@/components/three/scenes/project-progress-data'

/*
 * Project detail "Build status" (plan §4.4 #2). The project's typology,
 * built up to its real stage when it comes into view (progress → 1 plays the
 * build in ~3 s), then turning slowly on a turntable. Ongoing projects show
 * the unbuilt remainder as a blueprint wireframe (ghost).
 */

const BUILD_SECONDS = 3
const TURN_SPEED = 0.12 // rad/s
const target = new Vector3()

export function mountProject(typology: Typology, stage: ProjectStage): MountScene {
  return defineScene(({ scene, camera, quality }) => {
    const building = createBuilding({ typology, quality, tone: 'dark', ghost: stage !== 'complete' })
    scene.add(building.group)

    const extent = buildingExtent(typology)
    const radius = Math.hypot(extent.width, extent.depth, extent.height) * 0.5 * 1.08
    const stop = STAGE_PROGRESS[stage]
    let shown = 0
    let angle = -0.6

    function placeCamera(): void {
      const halfV = (camera.fov * MathUtils.DEG2RAD) / 2
      const halfH = Math.atan(Math.tan(halfV) * camera.aspect)
      const distance = radius / Math.sin(Math.min(halfV, halfH))
      const elevation = 26 * MathUtils.DEG2RAD
      target.set(0, extent.height * 0.42, 0)
      camera.position.set(0, target.y + Math.sin(elevation) * distance, Math.cos(elevation) * distance)
      camera.lookAt(target)
    }

    return {
      update(progress, delta) {
        const goal = MathUtils.clamp(progress, 0, 1) * stop
        shown = goal > shown ? Math.min(goal, shown + (delta / BUILD_SECONDS) * stop) : goal
        building.update(shown)
        angle += delta * TURN_SPEED
        building.group.rotation.y = angle
        placeCamera()
        // Turntable: keep rendering while visible (the loop pauses off-screen).
        return true
      },
      dispose() {
        scene.remove(building.group)
        building.dispose()
      },
    }
  })
}
