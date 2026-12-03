'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { prefersReducedMotion } from '@/lib/motion/use-reduced-motion'

export type ScrollProgressOptions = {
  /** ScrollTrigger start, e.g. 'top top'. */
  start?: string
  /** ScrollTrigger end, e.g. 'bottom bottom'. */
  end?: string
  /** Pin the trigger element while scrubbing. Never applied under reduced motion. */
  pin?: boolean
  /** Called on every progress change (0→1). Write to refs/uniforms/DOM here, never React state. */
  onProgress?: (progress: number) => void
  /** Skip creating the trigger. */
  disabled?: boolean
}

/**
 * GSAP ScrollTrigger → a ref holding progress 0→1. No React state per frame.
 * One ScrollTrigger per call, killed on unmount (plan §5). GSAP is loaded
 * lazily, so pages pay for it only when a scrubbed section mounts. Under
 * prefers-reduced-motion the value is 1 (final state) and nothing pins.
 */
export function useScrollProgress(
  targetRef: RefObject<HTMLElement | null>,
  { start = 'top bottom', end = 'bottom top', pin = false, onProgress, disabled = false }: ScrollProgressOptions = {},
): RefObject<number> {
  const progress = useRef(0)
  const callback = useRef(onProgress)

  useEffect(() => {
    callback.current = onProgress
  }, [onProgress])

  useEffect(() => {
    const target = targetRef.current
    if (!target || disabled) return

    if (prefersReducedMotion()) {
      progress.current = 1
      callback.current?.(1)
      return
    }

    let kill: (() => void) | null = null
    let cancelled = false

    void import('@/lib/motion/gsap').then(({ ScrollTrigger }) => {
      if (cancelled) return
      const trigger = ScrollTrigger.create({
        trigger: target,
        start,
        end,
        pin,
        scrub: true,
        onUpdate: (self) => {
          progress.current = self.progress
          callback.current?.(self.progress)
        },
      })
      progress.current = trigger.progress
      callback.current?.(trigger.progress)
      kill = () => trigger.kill()
    })

    return () => {
      cancelled = true
      kill?.()
    }
  }, [targetRef, start, end, pin, disabled])

  return progress
}
