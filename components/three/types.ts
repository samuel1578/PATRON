import type { Quality } from '@/components/three/primitives/beats'

/*
 * Contract between the (eager) SceneShell and a (lazy) scene module.
 * Three-free, so the shell never pulls three.js into the initial bundle.
 */

/** Shared progress 0→1, written by scroll/form code, read every frame. */
export type ProgressRef = { current: number }

export type FrameStats = { drawCalls: number; triangles: number; dpr: number }

/** A point in CSS pixels from the canvas's top-left corner. */
export type ScreenAnchor = { x: number; y: number }

export type SceneOptions = {
  progress: ProgressRef
  quality: Quality
  /** First frame rendered: the poster can fade out. */
  onReady: () => void
  /** WebGL context lost: the poster comes back permanently. */
  onContextLost: () => void
  /** Dev only: receives renderer stats twice a second. */
  onStats?: (stats: FrameStats) => void
  /**
   * Screen positions of scene points that DOM overlays follow (e.g. map
   * pins). Called only when they move; write to the DOM, never React state.
   */
  onAnchors?: (anchors: readonly ScreenAnchor[]) => void
}

export type SceneHandle = {
  /** Visible and tab shown → render loop runs; otherwise it stops. */
  setActive: (active: boolean) => void
  /** Free GPU resources (called on unmount / route change). */
  dispose: () => void
}

/** What a lazy scene module's `mount` export looks like. */
export type MountScene = (canvas: HTMLCanvasElement, options: SceneOptions) => SceneHandle
