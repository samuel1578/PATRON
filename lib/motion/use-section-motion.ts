'use client'

import { useEffect, type RefObject } from 'react'
import { prefersReducedMotion } from '@/lib/motion/use-reduced-motion'

export type MotionModule = typeof import('@/lib/motion/gsap')
type Context = ReturnType<MotionModule['gsap']['context']>

/**
 * One GSAP context per section (plan §5). `setup` runs inside a
 * `gsap.context` scoped to the section, so every tween, ScrollTrigger and
 * SplitText it creates is reverted (inline styles removed, triggers killed)
 * on unmount. GSAP loads lazily.
 *
 * Under prefers-reduced-motion nothing is created: the markup's own styles
 * are the final states, so no start state is ever applied.
 *
 * Start states must be set by GSAP, never by CSS, except elements marked
 * `data-motion-hold` (see app/globals.css): those are hidden for at most
 * 1.5 s while scripts load, and `setup` must call `releaseHold` once their
 * GSAP start state is in place.
 */
export function useSectionMotion(
  scopeRef: RefObject<HTMLElement | null>,
  setup: (motion: MotionModule, scope: HTMLElement, context: Context) => void | (() => void),
): void {
  useEffect(() => {
    const scope = scopeRef.current
    if (!scope || prefersReducedMotion()) return

    let context: Context | null = null
    let cancelled = false

    void import('@/lib/motion/gsap').then((motion) => {
      if (cancelled) return
      context = motion.gsap.context((self) => setup(motion, scope, self), scope)
    })

    return () => {
      cancelled = true
      context?.revert()
    }
    // `setup` is defined inline by callers; the section mounts once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeRef])
}

/** Ends the CSS hold on `scope` and its `[data-motion-hold]` descendants. */
export function releaseHold(scope: HTMLElement): void {
  scope.removeAttribute('data-motion-hold')
  scope.querySelectorAll('[data-motion-hold]').forEach((element) => element.removeAttribute('data-motion-hold'))
}
