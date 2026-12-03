'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Quality } from '@/components/three/primitives/beats'
import type { FrameStats, MountScene, ProgressRef, SceneHandle, ScreenAnchor } from '@/components/three/types'
import { useDeviceCapability } from '@/lib/motion/use-device-capability'
import { useInViewOnce } from '@/lib/motion/use-in-view-once'
import { cn } from '@/lib/utils'

type SceneShellProps = {
  /** SVG poster: rendered first (SSR), stays as the permanent fallback. */
  poster: ReactNode
  /**
   * Lazy scene loader, e.g. `() => import('@/components/three/scenes/x').then((m) => m.mount)`.
   * Called only on capable devices, once the shell is near the viewport and
   * the browser is idle. Keep it a stable (module-level) function.
   */
  load: () => Promise<MountScene>
  /** External progress (scroll, form). Defaults to a ref fixed at 1 (finished still). */
  progress?: ProgressRef
  /** Accessible description of what the poster/scene shows. */
  label: string
  className?: string
  /** Dev only. */
  onStats?: (stats: FrameStats) => void
  /** Overlay anchors from the scene (see SceneOptions); `[]` when the poster is back. */
  onAnchors?: (anchors: readonly ScreenAnchor[]) => void
}

function scheduleIdle(callback: () => void): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(callback, { timeout: 1500 })
    return () => window.cancelIdleCallback(handle)
  }
  const handle = window.setTimeout(callback, 200)
  return () => window.clearTimeout(handle)
}

function pickQuality(): Quality {
  const narrow = window.matchMedia('(max-width: 767px)').matches
  const fewCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4
  return narrow || fewCores ? 'low' : 'high'
}

/**
 * Gating, lazy loading and lifecycle for a page's single WebGL scene (plan §2):
 * poster first → load on in-view + idle, only on capable devices (not under
 * reduced motion, Save-Data, ≤2 GB memory, ≤2 cores or without WebGL2) →
 * pause when off-screen or the tab is hidden → dispose on unmount.
 */
export function SceneShell({ poster, load, progress, label, className, onStats, onAnchors }: SceneShellProps) {
  const container = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const handle = useRef<SceneHandle | null>(null)
  const fallbackProgress = useRef(1)
  const progressRef = progress ?? fallbackProgress
  const statsRef = useRef(onStats)
  statsRef.current = onStats
  const anchorsRef = useRef(onAnchors)
  anchorsRef.current = onAnchors

  const onScreenRef = useRef(false)
  const capability = useDeviceCapability()
  const nearView = useInViewOnce(container, { rootMargin: '200px 0px' })
  const [wanted, setWanted] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const [tabVisible, setTabVisible] = useState(true)

  const canRender = capability.status === 'capable' && !failed

  // 1. Decide to load once near the viewport and idle.
  useEffect(() => {
    if (!canRender || !nearView || wanted) return
    return scheduleIdle(() => setWanted(true))
  }, [canRender, nearView, wanted])

  // 2. Load the scene chunk and mount it on our canvas; dispose on unmount.
  useEffect(() => {
    const element = canvas.current
    if (!wanted || !element) return
    let cancelled = false
    load()
      .then((mount) => {
        if (cancelled) return
        handle.current = mount(element, {
          progress: progressRef,
          quality: pickQuality(),
          onReady: () => setReady(true),
          onContextLost: () => {
            setFailed(true)
            anchorsRef.current?.([])
          },
          onStats: statsRef.current ? (stats) => statsRef.current?.(stats) : undefined,
          onAnchors: anchorsRef.current ? (anchors) => anchorsRef.current?.(anchors) : undefined,
        })
        handle.current.setActive(onScreenRef.current)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      handle.current?.dispose()
      handle.current = null
      anchorsRef.current?.([])
    }
    // progressRef is a stable ref object; `load` must be stable by contract.
  }, [wanted, load, progressRef])

  // 3. Pause when off-screen or the tab is hidden.
  useEffect(() => {
    const element = container.current
    if (!element || !wanted) return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? false))
    observer.observe(element)
    return () => observer.disconnect()
  }, [wanted])

  useEffect(() => {
    const update = () => setTabVisible(document.visibilityState === 'visible')
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    const active = onScreen && tabVisible
    onScreenRef.current = active
    handle.current?.setActive(active)
  }, [onScreen, tabVisible])

  const showScene = canRender && wanted
  const state =
    capability.status === 'limited'
      ? `limited:${capability.reason}`
      : failed
        ? 'failed'
        : ready
          ? onScreen && tabVisible
            ? 'running'
            : 'paused'
          : wanted
            ? 'loading'
            : capability.status === 'pending'
              ? 'pending'
              : 'waiting'

  return (
    <div
      ref={container}
      role="img"
      aria-label={label}
      data-scene-state={state}
      className={cn('relative overflow-hidden', className)}
    >
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 transition-opacity duration-[var(--duration-reveal)] ease-standard',
          showScene && ready ? 'opacity-0' : 'opacity-100',
        )}
      >
        {poster}
      </div>
      {showScene ? <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 block h-full w-full" /> : null}
    </div>
  )
}
