import { MathUtils, Vector3 } from 'three'
import { createBuilding } from '@/components/three/primitives/building'
import { buildingExtent } from '@/components/three/primitives/building-geometry'
import { defineScene } from '@/components/three/runtime'
import type { ContactSignal } from '@/components/three/scenes/contact-blueprint-data'
import type { MountScene } from '@/components/three/types'

/*
 * Contact "Blueprint to build" (plan §4.5 #2). A house drawn as a blueprint
 * wireframe that builds as the form's required fields become valid
 * (progress written by the form). On success the camera orbits once and the
 * model settles complete. Nothing moves backwards on an error.
 */

const TYPOLOGY = 'house'
const ORBIT_SECONDS = 3.2
const BASE_AZIMUTH = -38 * MathUtils.DEG2RAD
const target = new Vector3()

function easeInOut(value: number): number {
  return value < 0.5 ? 4 * value * value * value : 1 - (-2 * value + 2) ** 3 / 2
}

export function mountContact(signal: ContactSignal): MountScene {
  return defineScene(({ scene, camera, quality }) => {
    const building = createBuilding({ typology: TYPOLOGY, quality, tone: 'dark', ghost: true })
    scene.add(building.group)

    const extent = buildingExtent(TYPOLOGY)
    const radius = Math.hypot(extent.width, extent.depth, extent.height) * 0.5 * 1.15
    let shown = Number.NaN
    let orbit = -1 // -1: not started; 0…1 while orbiting; 2: done

    function placeCamera(azimuth: number): void {
      const halfV = (camera.fov * MathUtils.DEG2RAD) / 2
      const halfH = Math.atan(Math.tan(halfV) * camera.aspect)
      const distance = radius / Math.sin(Math.min(halfV, halfH))
      const elevation = 28 * MathUtils.DEG2RAD
      target.set(0, extent.height * 0.4, 0)
      camera.position.set(
        Math.sin(azimuth) * Math.cos(elevation) * distance,
        target.y + Math.sin(elevation) * distance,
        Math.cos(azimuth) * Math.cos(elevation) * distance,
      )
      camera.lookAt(target)
    }

    return {
      update(progress, delta) {
        const goal = signal.success ? 1 : MathUtils.clamp(progress, 0, 1)
        shown = Number.isNaN(shown) ? goal : shown + (goal - shown) * (1 - Math.exp(-delta * 4))
        if (Math.abs(goal - shown) < 0.001) shown = goal
        building.update(shown)

        if (signal.success && orbit === -1) orbit = 0
        if (!signal.success) orbit = -1
        if (orbit >= 0 && orbit < 1) orbit = Math.min(1, orbit + delta / ORBIT_SECONDS)
        const spin = orbit >= 0 && orbit <= 1 ? easeInOut(orbit) * Math.PI * 2 : 0
        if (orbit === 1) orbit = 2
        placeCamera(BASE_AZIMUTH + spin)

        return shown !== goal || (orbit >= 0 && orbit < 1)
      },
      dispose() {
        scene.remove(building.group)
        building.dispose()
      },
    }
  })
}
