import {
  DirectionalLight,
  HemisphereLight,
  NoToneMapping,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three'
import { LIGHTING } from '@/components/three/materials'
import type { Quality } from '@/components/three/primitives/beats'
import type { MountScene, SceneHandle, SceneOptions, ScreenAnchor } from '@/components/three/types'

/*
 * Minimal three.js runtime shared by every scene (plan §2):
 * - one WebGLRenderer per page, antialias off, dpr [1, 1.5] with a governor;
 * - render loop only while active (on-screen, tab visible);
 * - renders only when progress changed or the scene asks for it;
 * - full disposal on unmount.
 *
 * (@react-three/fiber was dropped: its bundled reconciler and whole-namespace
 * registration put the lazy chunk at 192–241 KB gzip, over the 160 KB budget.)
 */

const DPR_MAX = 1.5
const DPR_MIN = 1

export type SceneContext = {
  scene: Scene
  camera: PerspectiveCamera
  renderer: WebGLRenderer
  quality: Quality
  /** Report overlay anchor positions (see SceneOptions.onAnchors). */
  emitAnchors: (anchors: readonly ScreenAnchor[]) => void
}

export type SceneController = {
  /**
   * Called every active frame with the shared progress.
   * Return true to keep rendering (e.g. a turntable); false when the frame
   * only needs re-rendering if progress changes.
   */
  update: (progress: number, delta: number, elapsed: number) => boolean
  /** Viewport changed (aspect is already applied to the camera). */
  resize?: (width: number, height: number) => void
  dispose: () => void
}

export type SceneFactory = (context: SceneContext) => SceneController

type DefineOptions = {
  camera?: { fov?: number; near?: number; far?: number }
}

/** Wrap a scene factory into a `mount` function for SceneShell. */
export function defineScene(factory: SceneFactory, { camera: cameraOptions = {} }: DefineOptions = {}): MountScene {
  return (canvas: HTMLCanvasElement, options: SceneOptions): SceneHandle => startScene(canvas, factory, options, cameraOptions)
}

function startScene(
  canvas: HTMLCanvasElement,
  factory: SceneFactory,
  { progress, quality, onReady, onContextLost, onStats, onAnchors }: SceneOptions,
  cameraOptions: NonNullable<DefineOptions['camera']>,
): SceneHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, stencil: false, powerPreference: 'default' })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NoToneMapping
  renderer.setClearColor(0x000000, 0)

  let disposed = false
  let failed = false
  /** Any failure after mount (shader compile, render error) hands back to the poster. */
  function fail(reason: string, detail?: unknown): void {
    if (failed || disposed) return
    failed = true
    active = false
    if (frame !== 0) cancelAnimationFrame(frame)
    frame = 0
    console.error(`[PATRON 3D] ${reason}`, detail ?? '')
    onContextLost()
  }
  // Some mobile GPUs reject a shader the desktop accepts; three only logs that and renders nothing.
  renderer.debug.onShaderError = (gl, program, vertexShader, fragmentShader) => {
    const log = [gl.getProgramInfoLog(program), gl.getShaderInfoLog(vertexShader), gl.getShaderInfoLog(fragmentShader)].filter(Boolean).join(' | ')
    fail('shader failed to compile', log)
  }

  const scene = new Scene()
  const camera = new PerspectiveCamera(cameraOptions.fov ?? 35, 1, cameraOptions.near ?? 0.5, cameraOptions.far ?? 300)
  const hemisphere = new HemisphereLight(LIGHTING.ambient.sky, LIGHTING.ambient.ground, LIGHTING.ambient.intensity)
  const key = new DirectionalLight(LIGHTING.key.color, LIGHTING.key.intensity)
  key.position.set(...LIGHTING.key.position)
  scene.add(hemisphere, key)

  const controller = factory({ scene, camera, renderer, quality, emitAnchors: onAnchors ?? (() => undefined) })

  let dpr = Math.min(window.devicePixelRatio || 1, DPR_MAX)
  let width = 0
  let height = 0
  let dirty = true
  let active = false
  let frame = 0
  let lastTime = 0
  let elapsed = 0
  let lastProgress = Number.NaN
  let readySent = false

  // DPR governor: drop to 1 when slow, back up when there is headroom; max 3 flips.
  const governor = { frames: 0, time: 0, slow: 0, fast: 0, flips: 0 }
  function govern(delta: number): void {
    if (governor.flips >= 3) return
    governor.frames += 1
    governor.time += delta
    if (governor.time < 1) return
    const fps = governor.frames / governor.time
    governor.frames = 0
    governor.time = 0
    if (fps < 45) {
      governor.slow += 1
      governor.fast = 0
    } else if (fps > 58) {
      governor.fast += 1
      governor.slow = 0
    }
    const high = Math.min(window.devicePixelRatio || 1, DPR_MAX)
    if (dpr > DPR_MIN && governor.slow >= 2) {
      dpr = DPR_MIN
      governor.flips += 1
      applySize()
    } else if (dpr < high && governor.fast >= 3) {
      dpr = high
      governor.flips += 1
      applySize()
    }
  }

  function applySize(): void {
    if (width === 0 || height === 0) return
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    controller.resize?.(width, height)
    dirty = true
  }

  const resizeObserver = new ResizeObserver(([entry]) => {
    if (!entry) return
    const { width: w, height: h } = entry.contentRect
    if (w === width && h === height) return
    width = w
    height = h
    applySize()
    if (active && frame === 0) frame = requestAnimationFrame(tick)
  })
  resizeObserver.observe(canvas)

  function tick(now: number): void {
    frame = 0
    if (!active || disposed) return
    const delta = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 1 / 60
    lastTime = now
    elapsed += delta

    try {
      const current = progress.current
      const progressChanged = current !== lastProgress
      lastProgress = current
      const keepGoing = controller.update(current, delta, elapsed)

      if ((dirty || progressChanged || keepGoing) && width > 0 && height > 0) {
        renderer.render(scene, camera)
        dirty = false
        govern(delta)
        if (!readySent && !failed) {
          readySent = true
          onReady()
        }
      }
    } catch (error) {
      fail('render failed', error)
      return
    }
    if (failed) return
    frame = requestAnimationFrame(tick)
  }

  const lost = (event: Event) => {
    event.preventDefault()
    onContextLost()
  }
  canvas.addEventListener('webglcontextlost', lost)

  const statsTimer = onStats
    ? window.setInterval(() => {
        onStats({ drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, dpr: renderer.getPixelRatio() })
      }, 500)
    : 0

  return {
    setActive(next: boolean) {
      if (disposed || failed || next === active) return
      active = next
      if (active) {
        lastTime = 0
        dirty = true
        if (frame === 0) frame = requestAnimationFrame(tick)
      } else if (frame !== 0) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    },
    dispose() {
      if (disposed) return
      disposed = true
      active = false
      if (frame !== 0) cancelAnimationFrame(frame)
      if (statsTimer) window.clearInterval(statsTimer)
      resizeObserver.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      controller.dispose()
      renderer.renderLists.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
