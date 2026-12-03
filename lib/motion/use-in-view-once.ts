'use client'

import { useEffect, useState, type RefObject } from 'react'

/**
 * True once the element has entered the viewport; never flips back.
 * Used to mount heavy content (3D scenes) and to start one-shot reveals.
 */
export function useInViewOnce(
  targetRef: RefObject<Element | null>,
  { rootMargin = '0px', threshold = 0 }: { rootMargin?: string; threshold?: number } = {},
): boolean {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const target = targetRef.current
    if (!target || inView) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin, threshold },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [targetRef, rootMargin, threshold, inView])

  return inView
}
