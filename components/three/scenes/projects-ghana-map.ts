import {
  ExtrudeGeometry,
  InstancedMesh,
  LineBasicMaterial,
  LineLoop,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  BufferGeometry,
  Float32BufferAttribute,
  Shape,
  Vector2,
  Vector3,
} from 'three'
import { PALETTE, unitBox } from '@/components/three/materials'
import { createLineSet, type Segment } from '@/components/three/primitives/line-set'
import { defineScene } from '@/components/three/runtime'
import type { ScreenAnchor } from '@/components/three/types'
import { getPublishedProjects } from '@/lib/content/projects'
import { GHANA_OUTLINE } from '@/lib/geo/ghana-outline'
import { GHANA_BOUNDS, GHANA_SIZE, projectLonLat } from '@/lib/geo/ghana'
import { getProjectSites } from '@/lib/geo/project-sites'

/*
 * Projects "Where we've built" (plan §4.3 #2). An extruded outline of Ghana
 * on a blueprint graticule, with a gold column at each project town
 * (height = number of projects). An ongoing-only town gets a rebar cage in
 * place of a column. On enter (progress → 1) the map tilts from a flat
 * blueprint to 35° and the columns rise in sequence. The column tops are
 * reported as screen anchors so DOM pins (buttons + tooltips) follow them.
 *
 * Draw calls: graticule, land, coastline/border, columns (instanced), rebar
 * (instanced) = 5.
 */

const LAND_DEPTH = 0.16
const COLUMN_WIDTH = 0.2
const STOREY = 0.85
const ENTER_SECONDS = 2.6
const TILT = { from: 89.5, to: 55 } as const

const matrix = new Matrix4()
const target = new Vector3()
const point = new Vector3()

function smooth(value: number): number {
  const clamped = MathUtils.clamp(value, 0, 1)
  return clamped * clamped * (3 - 2 * clamped)
}

/** Map units → scene: x east, z south (north is away from the camera). */
function toScene(lonLat: readonly [number, number]): readonly [number, number] {
  const [x, y] = projectLonLat(lonLat)
  return [x, -y]
}

export const mount = defineScene(({ scene, camera, emitAnchors }) => {
  const sites = getProjectSites(getPublishedProjects())
  const owned: { dispose: () => void }[] = []

  // Graticule: one line per degree, slightly beyond the bounds.
  const graticule: Segment[] = []
  const pad = 1
  for (let lon = Math.floor(GHANA_BOUNDS.west) - pad; lon <= Math.ceil(GHANA_BOUNDS.east) + pad; lon += 1) {
    const [x0, z0] = toScene([lon, GHANA_BOUNDS.south - pad])
    const [x1, z1] = toScene([lon, GHANA_BOUNDS.north + pad])
    graticule.push([[x0, 0, z0], [x1, 0, z1]])
  }
  for (let lat = Math.floor(GHANA_BOUNDS.south) - pad; lat <= Math.ceil(GHANA_BOUNDS.north) + pad; lat += 1) {
    const [x0, z0] = toScene([GHANA_BOUNDS.west - pad, lat])
    const [x1, z1] = toScene([GHANA_BOUNDS.east + pad, lat])
    graticule.push([[x0, 0, z0], [x1, 0, z1]])
  }
  const gridMaterial = new LineBasicMaterial({ color: PALETTE.navy, transparent: true, opacity: 0.14 })
  const grid = createLineSet(graticule, gridMaterial)
  scene.add(grid.object)
  owned.push(grid, gridMaterial)

  // Land: the outline extruded upwards.
  const shape = new Shape(
    GHANA_OUTLINE.map((lonLat) => {
      const [x, y] = projectLonLat(lonLat)
      return new Vector2(x, y)
    }),
  )
  const landGeometry = new ExtrudeGeometry(shape, { depth: LAND_DEPTH, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2)
  const landMaterial = new MeshStandardMaterial({ color: PALETTE.navy, roughness: 0.9, metalness: 0 })
  const land = new Mesh(landGeometry, landMaterial)
  scene.add(land)
  owned.push(landGeometry, landMaterial)

  // Coastline / border hairline on the top face.
  const outlinePositions = GHANA_OUTLINE.flatMap((lonLat) => {
    const [x, z] = toScene(lonLat)
    return [x, LAND_DEPTH + 0.002, z]
  })
  const outlineGeometry = new BufferGeometry()
  outlineGeometry.setAttribute('position', new Float32BufferAttribute(outlinePositions, 3))
  const outlineMaterial = new LineBasicMaterial({ color: PALETTE.white, transparent: true, opacity: 0.55 })
  const outline = new LineLoop(outlineGeometry, outlineMaterial)
  scene.add(outline)
  owned.push(outlineGeometry, outlineMaterial)

  // Columns (completed work) and rebar cages (ongoing-only towns).
  const built = sites.filter((site) => !site.ongoing)
  const building = sites.filter((site) => site.ongoing)
  // Own materials: the shared gold reads muddy in this low side light; rebar
  // must stay light against the navy land.
  const columnMaterial = new MeshStandardMaterial({ color: PALETTE.gold, emissive: PALETTE.gold, emissiveIntensity: 0.35, roughness: 0.5 })
  const rebarMaterial = new MeshStandardMaterial({ color: '#c3ccd8', roughness: 0.6, metalness: 0.2 })
  owned.push(columnMaterial, rebarMaterial)
  const columns = new InstancedMesh(unitBox, columnMaterial, Math.max(built.length, 1))
  columns.count = built.length
  scene.add(columns)

  const BARS = 4
  const STIRRUPS = 3
  const rebarPer = BARS + STIRRUPS
  const rebar = new InstancedMesh(unitBox, rebarMaterial, Math.max(building.length * rebarPer, 1))
  rebar.count = building.length * rebarPer
  scene.add(rebar)

  const heights = sites.map((site) => site.projects.length * STOREY)
  const anchors: ScreenAnchor[] = sites.map(() => ({ x: 0, y: 0 }))
  let width = 1
  let height = 1
  let shown = Number.NaN

  function rise(index: number, t: number): number {
    // Columns start once the tilt is half done, one after another.
    const start = 0.4 + index * 0.12
    return smooth((t - start) / 0.32)
  }

  function apply(t: number): void {
    const tilt = smooth(t / 0.55)
    const elevation = MathUtils.lerp(TILT.from, TILT.to, tilt) * MathUtils.DEG2RAD

    built.forEach((site, index) => {
      const order = sites.indexOf(site)
      const [x, z] = toScene(site.lonLat)
      const h = Math.max((heights[order] ?? 0) * rise(order, t), 0.0001)
      matrix.makeScale(COLUMN_WIDTH, h, COLUMN_WIDTH).setPosition(x, LAND_DEPTH, z)
      columns.setMatrixAt(index, matrix)
    })
    columns.instanceMatrix.needsUpdate = true

    building.forEach((site, index) => {
      const order = sites.indexOf(site)
      const [x, z] = toScene(site.lonLat)
      const full = heights[order] ?? 0
      const grown = rise(order, t)
      const h = Math.max(full * grown, 0.0001)
      const half = COLUMN_WIDTH / 2
      for (let bar = 0; bar < BARS; bar += 1) {
        const dx = bar % 2 === 0 ? -half : half
        const dz = bar < 2 ? -half : half
        matrix.makeScale(0.025, h, 0.025).setPosition(x + dx, LAND_DEPTH, z + dz)
        rebar.setMatrixAt(index * rebarPer + bar, matrix)
      }
      for (let ring = 0; ring < STIRRUPS; ring += 1) {
        const y = ((ring + 0.5) / STIRRUPS) * full
        const visible = y <= h
        matrix.makeScale(visible ? COLUMN_WIDTH + 0.02 : 0, visible ? 0.015 : 0, visible ? COLUMN_WIDTH + 0.02 : 0).setPosition(x, LAND_DEPTH + y, z)
        rebar.setMatrixAt(index * rebarPer + BARS + ring, matrix)
      }
    })
    rebar.instanceMatrix.needsUpdate = true

    // Camera: straight down at first, then tilted to look north across the map.
    const halfV = (camera.fov * MathUtils.DEG2RAD) / 2
    const halfH = Math.atan(Math.tan(halfV) * camera.aspect)
    const along = GHANA_SIZE.height * Math.sin(elevation) + 2.2 * Math.cos(elevation)
    const across = GHANA_SIZE.width
    const distance = 1.12 * Math.max(along / 2 / Math.tan(halfV), across / 2 / Math.tan(halfH))
    target.set(0, 0.5 * (1 - Math.sin(elevation)), 0)
    camera.position.set(target.x, target.y + Math.sin(elevation) * distance, target.z + Math.cos(elevation) * distance)
    camera.lookAt(target)
    camera.updateMatrixWorld()

    // Pins follow the column tops.
    let moved = false
    sites.forEach((site, index) => {
      const [x, z] = toScene(site.lonLat)
      point.set(x, LAND_DEPTH + (heights[index] ?? 0) * rise(index, t), z).project(camera)
      const anchor = anchors[index]
      if (!anchor) return
      const ax = Math.round(((point.x + 1) / 2) * width * 10) / 10
      const ay = Math.round(((1 - point.y) / 2) * height * 10) / 10
      if (ax !== anchor.x || ay !== anchor.y) {
        anchor.x = ax
        anchor.y = ay
        moved = true
      }
    })
    if (moved) emitAnchors(anchors)
  }

  return {
    update(progress, delta) {
      const goal = MathUtils.clamp(progress, 0, 1)
      if (Number.isNaN(shown)) shown = 0
      shown = goal > shown ? Math.min(goal, shown + delta / ENTER_SECONDS) : goal
      apply(shown)
      return shown !== goal
    },
    resize(nextWidth, nextHeight) {
      width = nextWidth
      height = nextHeight
      // Anchors depend on size: force a re-emit.
      anchors.forEach((anchor) => {
        anchor.x = Number.NaN
      })
    },
    dispose() {
      scene.remove(grid.object, land, outline, columns, rebar)
      columns.dispose()
      rebar.dispose()
      owned.forEach((item) => item.dispose())
    },
  }
})
