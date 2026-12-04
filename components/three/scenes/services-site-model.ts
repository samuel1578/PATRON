import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Vector2,
  Vector3,
} from 'three'
import { PALETTE, materials, unitBox } from '@/components/three/materials'
import { createLineSet, type Segment } from '@/components/three/primitives/line-set'
import { defineScene } from '@/components/three/runtime'
import { BUILDING_COUNT, BUILDING_ID, createSiteBuildings } from '@/components/three/scenes/services-site-buildings'
import { SITE_STOPS, type SiteModelName } from '@/components/three/scenes/services-site-model-data'

/*
 * Services "site model" (plan §4.2 #2). One blueprint plot with four finished
 * buildings (house, hotel, school, factory; see services-site-buildings.ts),
 * a tower crane, trees and a survey grid. Progress encodes the active
 * service: progress × 5 is a position along the six services, damped here
 * so changes glide.
 *
 * - The active building rises out of its blueprint outline; the outline turns gold.
 * - Project Management (with supervision & QA) raises every building at
 *   once, sweeps a gold survey line, turns the crane, and on arrival gives
 *   one gold "inspection" pulse on the corners of every building.
 * - Renovation & Extensions slides an extension onto the house.
 * - The camera blends between per-service framings (partition of unity, so
 *   in-between positions are smooth).
 *
 * All buildings, the extension and the trees are ONE mesh: the vertex shader
 * scales each building's height by `uRise[buildingId]` and moves the
 * extension by `uExtension`, so no per-building meshes are needed.
 *
 * Draw calls: plot, survey grid, buildings, outlines, extension outline,
 * crane (instanced), sweep line, inspection brackets = 8.
 */

const MODEL_IDS: Record<SiteModelName, number> = {
  house: BUILDING_ID.house,
  hotel: BUILDING_ID.hotel,
  school: BUILDING_ID.school,
  factory: BUILDING_ID.factory,
}
const MODELS = Object.keys(MODEL_IDS) as SiteModelName[]
const PROJECT_MANAGEMENT = SITE_STOPS.findIndex((stop) => stop.serviceId === 'project-management')
const RENOVATION = SITE_STOPS.findIndex((stop) => stop.serviceId === 'renovation-extensions')

const EXTENSION = { from: [-2, 9] as const, to: [-6.5, 6] as const }
const SOLID_LIFT = 0.02
/** Framing radii are padded so neighbours and the crane give context. */
const FRAME_PAD = 1.45
const PLOT = { width: 40, depth: 30, grid: 4 }
/** Inspection pulse: seconds, and how far Project Management must settle to fire / re-arm it. */
const INSPECTION = { duration: 1.4, fire: 0.95, rearm: 0.5 }

/** Corner brackets (3 short legs per corner, top and bottom) around each outline's bounding box. */
function cornerBrackets(outlines: readonly { segments: readonly Segment[] }[]): Segment[] {
  const brackets: Segment[] = []
  for (const { segments } of outlines) {
    const min = [Infinity, Infinity, Infinity]
    const max = [-Infinity, -Infinity, -Infinity]
    for (const segment of segments) {
      for (const point of segment) {
        for (let axis = 0; axis < 3; axis += 1) {
          min[axis] = Math.min(min[axis] ?? Infinity, point[axis] ?? 0)
          max[axis] = Math.max(max[axis] ?? -Infinity, point[axis] ?? 0)
        }
      }
    }
    const [x0 = 0, y0 = 0, z0 = 0] = min
    const [x1 = 0, y1 = 0, z1 = 0] = max
    const pad = 0.2
    const leg = Math.min(1.2, (x1 - x0) * 0.25, (z1 - z0) * 0.25, (y1 - y0) * 0.25)
    for (const x of [x0 - pad, x1 + pad]) {
      for (const z of [z0 - pad, z1 + pad]) {
        const sx = x < x1 ? 1 : -1
        const sz = z < z1 ? 1 : -1
        for (const y of [y0, y1 + pad]) {
          const sy = y > y0 ? -1 : 1
          brackets.push([[x, y, z], [x + sx * leg, y, z]], [[x, y, z], [x, y, z + sz * leg]], [[x, y, z], [x, y + sy * leg, z]])
        }
      }
    }
  }
  return brackets
}

function tri(value: number): number {
  return Math.max(0, 1 - Math.abs(value))
}

function easeInOut(value: number): number {
  return value * value * (3 - 2 * value)
}

const matrix = new Matrix4()
const blueprint = new Color('#9db8de')
const scratch = new Color()
const target = new Vector3()

/** Vertex shader patch: per-building rise and the extension's slide. */
const RISE_DECLARATIONS = /* glsl */ `
attribute float buildingId;
uniform float uRise[${BUILDING_COUNT}];
uniform vec2 uExtension;
`
const RISE_TRANSFORM = /* glsl */ `
#include <begin_vertex>
int siteBuilding = int(buildingId + 0.5);
float siteRise = uRise[siteBuilding];
if (siteBuilding == ${BUILDING_ID.extension}) transformed.xz += uExtension;
transformed.y *= siteRise;
// Hidden buildings collapse to a point (a flat footprint would z-fight the plot).
if (siteRise < 0.01) transformed = vec3(0.0, -1.0, 0.0);
`

export const mount = defineScene(({ scene, camera }) => {
  const owned: { dispose: () => void }[] = []

  // Plot: a blueprint sheet slightly lighter than the navy panel.
  const plotMaterial = new MeshBasicMaterial({ color: '#1f3a66' })
  const plotGeometry = new PlaneGeometry(PLOT.width, PLOT.depth).rotateX(-Math.PI / 2)
  const plot = new Mesh(plotGeometry, plotMaterial)
  scene.add(plot)
  owned.push(plotMaterial, plotGeometry)

  // Survey grid.
  const gridSegments: Segment[] = []
  for (let x = -PLOT.width / 2; x <= PLOT.width / 2; x += PLOT.grid) gridSegments.push([[x, 0.01, -PLOT.depth / 2], [x, 0.01, PLOT.depth / 2]])
  for (let z = -PLOT.depth / 2; z <= PLOT.depth / 2; z += PLOT.grid) gridSegments.push([[-PLOT.width / 2, 0.01, z], [PLOT.width / 2, 0.01, z]])
  const gridMaterial = new LineBasicMaterial({ color: PALETTE.white, transparent: true, opacity: 0.12 })
  const grid = createLineSet(gridSegments, gridMaterial)
  scene.add(grid.object)
  owned.push(grid, gridMaterial)

  // Buildings: one mesh, coloured per vertex, raised per building in the shader.
  const { geometry: buildingGeometry, outlines } = createSiteBuildings()
  const rise = new Float32Array(BUILDING_COUNT)
  rise[BUILDING_ID.landscape] = 1
  const riseUniform = { value: rise }
  const extensionUniform = { value: new Vector2() }
  const buildingMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 })
  buildingMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uRise = riseUniform
    shader.uniforms.uExtension = extensionUniform
    shader.vertexShader = RISE_DECLARATIONS + shader.vertexShader.replace('#include <begin_vertex>', RISE_TRANSFORM)
  }
  buildingMaterial.customProgramCacheKey = () => 'patron-site-buildings'
  const buildings = new Mesh(buildingGeometry, buildingMaterial)
  buildings.position.y = SOLID_LIFT
  // The shader moves vertices, so the CPU bounding sphere is not reliable.
  buildings.frustumCulled = false
  scene.add(buildings)
  owned.push(buildingGeometry, buildingMaterial)

  // Blueprint outlines of the four buildings: one line set, per-vertex colour (blueprint → gold).
  const outlineRanges: { id: number; start: number; end: number }[] = []
  const outlineSegments: Segment[] = []
  for (const { id, segments } of outlines) {
    if (id === BUILDING_ID.extension || id === BUILDING_ID.landscape) continue
    outlineRanges.push({ id, start: outlineSegments.length * 2, end: (outlineSegments.length + segments.length) * 2 })
    outlineSegments.push(...segments)
  }
  const edgeGeometry = new BufferGeometry()
  edgeGeometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(outlineSegments.flatMap(([a, b]) => [...a, ...b])), 3))
  const edgeColors = new Float32Array(outlineSegments.length * 6)
  const colorAttribute = new BufferAttribute(edgeColors, 3)
  edgeGeometry.setAttribute('color', colorAttribute)
  const edgeMaterial = new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 })
  const edges = new LineSegments(edgeGeometry, edgeMaterial)
  edges.position.y = SOLID_LIFT
  edges.frustumCulled = false
  scene.add(edges)
  owned.push(edgeGeometry, edgeMaterial)

  // Extension outline (gold) travels with the extension.
  const extensionOutline = createLineSet(outlines.find((outline) => outline.id === BUILDING_ID.extension)?.segments ?? [], materials.surveyGold)
  scene.add(extensionOutline.object)
  owned.push(extensionOutline)

  // Tower crane, site yellow: mast, jib, counter-jib, counterweight, apex, cab, hoist line.
  const crane = new Group()
  const craneParts: [x: number, y: number, z: number, w: number, h: number, d: number, color: string][] = [
    [0, 0, 0, 0.7, 20, 0.7, '#e3b32c'],
    [4.5, 20, 0, 15, 0.6, 0.6, '#e3b32c'],
    [-3.5, 20, 0, 5, 0.5, 0.5, '#e3b32c'],
    [-5.2, 18.8, 0, 1.6, 1.4, 1.2, '#9a958c'],
    [0, 20.6, 0, 0.5, 2.2, 0.5, '#e3b32c'],
    [0.75, 18.9, 0.55, 1.0, 1.0, 1.0, '#eef0f2'],
    [10, 15, 0, 0.08, 5, 0.08, '#2a2f36'],
    [10, 14.6, 0, 0.5, 0.4, 0.5, '#2a2f36'],
  ]
  const craneMaterial = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, metalness: 0.15 })
  owned.push(craneMaterial)
  const craneMesh = new InstancedMesh(unitBox, craneMaterial, craneParts.length)
  craneParts.forEach(([x, y, z, w, h, d, color], index) => {
    matrix.makeScale(w, h, d).setPosition(x, y, z)
    craneMesh.setMatrixAt(index, matrix)
    craneMesh.setColorAt(index, scratch.set(color))
  })
  crane.add(craneMesh)
  scene.add(crane)

  // Gold survey sweep (Project Management).
  const sweep = createLineSet([[[0, 0.05, -PLOT.depth / 2], [0, 0.05, PLOT.depth / 2]]], materials.surveyGold)
  scene.add(sweep.object)
  owned.push(sweep)

  // Inspection brackets (Project Management, Supervision & QA): hidden until the pulse.
  const inspectionMaterial = new LineBasicMaterial({ color: PALETTE.gold, transparent: true, opacity: 0, depthTest: false })
  const inspection = createLineSet(
    cornerBrackets(outlines.filter(({ id }) => id !== BUILDING_ID.extension && id !== BUILDING_ID.landscape)),
    inspectionMaterial,
  )
  inspection.object.position.y = SOLID_LIFT
  inspection.object.renderOrder = 1
  inspection.object.visible = false
  scene.add(inspection.object)
  owned.push(inspection, inspectionMaterial)

  let shown = Number.NaN
  let pulseStart = Number.NaN
  let pulseArmed = true

  /** One brief pulse each time Project Management settles in; returns true while a frame is needed. */
  function pulse(elapsed: number): boolean {
    const management = tri(shown - PROJECT_MANAGEMENT)
    if (management < INSPECTION.rearm) pulseArmed = true
    if (pulseArmed && management >= INSPECTION.fire) {
      pulseArmed = false
      pulseStart = elapsed
    }
    const t = (elapsed - pulseStart) / INSPECTION.duration
    const running = t >= 0 && t < 1
    const changed = running || inspection.object.visible // one more frame to hide it
    inspection.object.visible = running
    inspectionMaterial.opacity = running ? Math.sin(Math.PI * t) : 0
    return changed
  }

  function apply(position: number): void {
    const weights = SITE_STOPS.map((_, index) => tri(position - index))
    const management = weights[PROJECT_MANAGEMENT] ?? 0

    // Building activation: the strongest service that features it; Project Management shows the whole site.
    for (const model of MODELS) {
      const featured = SITE_STOPS.reduce((best, stop, index) => (stop.models.includes(model) ? Math.max(best, weights[index] ?? 0) : best), 0)
      const amount = easeInOut(Math.max(featured, management))
      const id = MODEL_IDS[model]
      rise[id] = amount
      scratch.copy(blueprint).lerp(PALETTE.gold, amount)
      const range = outlineRanges.find((item) => item.id === id)
      if (!range) continue
      for (let vertex = range.start; vertex < range.end; vertex += 1) edgeColors.set([scratch.r, scratch.g, scratch.b], vertex * 3)
    }
    colorAttribute.needsUpdate = true

    // Extension slides in from the plot edge.
    const slide = easeInOut(weights[RENOVATION] ?? 0)
    rise[BUILDING_ID.extension] = slide > 0.01 ? 1 : 0
    const ex = MathUtils.lerp(EXTENSION.from[0], EXTENSION.to[0], slide)
    const ez = MathUtils.lerp(EXTENSION.from[1], EXTENSION.to[1], slide)
    extensionUniform.value.set(ex, ez)
    extensionOutline.object.visible = slide > 0.01
    extensionOutline.object.position.set(ex, SOLID_LIFT, ez)

    // Crane jib points at the active model; Project Management turns it a full sweep.
    const jibAngle = SITE_STOPS.reduce((sum, stop, index) => sum + stop.craneAngle * (weights[index] ?? 0), 0)
    crane.rotation.y = jibAngle * MathUtils.DEG2RAD

    // Survey sweep crosses the plot as Project Management becomes active.
    sweep.object.visible = management > 0.05
    sweep.object.position.x = MathUtils.lerp(-PLOT.width / 2, PLOT.width / 2, easeInOut(management))

    // Camera: weighted blend of per-service framings.
    let elevation = 0
    let azimuth = 0
    let radius = 0
    target.set(0, 0, 0)
    SITE_STOPS.forEach((stop, index) => {
      const weight = weights[index] ?? 0
      if (weight === 0) return
      target.x += stop.focus[0] * weight
      target.y += stop.focus[1] * weight
      target.z += stop.focus[2] * weight
      elevation += stop.elevation * weight
      azimuth += stop.azimuth * weight
      radius += stop.radius * weight
    })
    const halfV = (camera.fov * MathUtils.DEG2RAD) / 2
    const halfH = Math.atan(Math.tan(halfV) * camera.aspect)
    const distance = (radius * FRAME_PAD) / Math.sin(Math.min(halfV, halfH))
    const el = elevation * MathUtils.DEG2RAD
    const az = azimuth * MathUtils.DEG2RAD
    camera.position.set(
      target.x + Math.sin(az) * Math.cos(el) * distance,
      target.y + Math.sin(el) * distance,
      target.z + Math.cos(az) * Math.cos(el) * distance,
    )
    camera.lookAt(target)
  }

  return {
    update(progress, delta, elapsed) {
      const goal = MathUtils.clamp(progress, 0, 1) * (SITE_STOPS.length - 1)
      shown = Number.isNaN(shown) ? goal : shown + (goal - shown) * (1 - Math.exp(-delta * 3.5))
      if (Math.abs(goal - shown) < 0.002) shown = goal
      apply(shown)
      const pulsing = pulse(elapsed)
      return shown !== goal || pulsing
    },
    dispose() {
      scene.remove(plot, grid.object, buildings, edges, extensionOutline.object, crane, sweep.object, inspection.object)
      craneMesh.dispose()
      owned.forEach((item) => item.dispose())
    },
  }
})
