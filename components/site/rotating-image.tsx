'use client'

import { useEffect, useRef, useState } from 'react'
import { SafeImage } from '@/components/site/safe-image'
import { prefersReducedMotion } from '@/lib/motion/use-reduced-motion'
import { cn } from '@/lib/utils'

export type RotatingImageItem = { src: string; alt: string }

type RotatingImageProps = {
  images: readonly RotatingImageItem[]
  sizes: string
  /** Milliseconds each image stays before the next one fades in. */
  interval?: number
  className?: string
}

function randomOther(count: number, current: number): number {
  if (count < 2) return current
  const pick = Math.floor(Math.random() * (count - 1))
  return pick >= current ? pick + 1 : pick
}

/**
 * Cross-fades through `images` in random order, one every `interval` ms,
 * with a slow settle (scale 1.06 → 1) on the incoming photo. The first
 * image is always the first item, so server and client render the same.
 * Pauses while off-screen or when the tab is hidden; under reduced motion it
 * stays on the first image. Only the visible image is exposed to assistive
 * technology.
 */
export function RotatingImage({ images, sizes, interval = 3000, className }: RotatingImageProps) {
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const element = root.current
    if (!element || images.length < 2 || prefersReducedMotion()) return

    let visible = false
    let timer: number | undefined

    const stop = () => {
      window.clearInterval(timer)
      timer = undefined
    }
    const start = () => {
      if (timer !== undefined || !visible || document.hidden) return
      timer = window.setInterval(() => setActive((current) => randomOther(images.length, current)), interval)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false
      if (visible) start()
      else stop()
    })
    observer.observe(element)
    const onVisibility = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [images.length, interval])

  return (
    <div ref={root} className={cn('absolute inset-0', className)}>
      {images.map((image, index) => {
        const isActive = index === active
        return (
          <div
            key={image.src}
            aria-hidden={isActive ? undefined : true}
            className={cn(
              'absolute inset-0 transition-[opacity,scale] ease-standard [transition-duration:1000ms,3600ms]',
              isActive ? 'scale-100 opacity-100' : 'scale-[1.06] opacity-0',
            )}
          >
            <SafeImage src={image.src} alt={isActive ? image.alt : ''} sizes={sizes} />
          </div>
        )
      })}
    </div>
  )
}
