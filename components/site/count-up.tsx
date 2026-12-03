'use client'

import { useEffect, useRef } from 'react'

const COUNT_DURATION_MS = 1200

type CountUpProps = {
  target: number
  suffix?: string
}

export function CountUp({ target, suffix = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Writes the number straight to the DOM each frame (no React state per frame, plan §5).
    // Update React's own text node in place, so React's tree stays intact.
    const text = element.firstChild
    if (!(text instanceof Text)) return
    const show = (value: number) => {
      text.nodeValue = `${value}${suffix}`
    }
    let frame = 0
    const animate = () => {
      const startedAt = performance.now()
      show(0)
      const tick = (now: number) => {
        const progress = Math.min((now - startedAt) / COUNT_DURATION_MS, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        show(Math.round(target * eased))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect()
          animate()
        }
      },
      { threshold: 0.5 },
    )
    observer.observe(element)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [target, suffix])

  return (
    <span ref={ref} className="tabular-nums">
      {`${target}${suffix}`}
    </span>
  )
}
