'use client'

import Image from 'next/image'
import { useState } from 'react'
import { brand } from '@/lib/content/site'

type SafeImageProps = {
  src: string
  alt: string
  sizes: string
  priority?: boolean
  className?: string
}

// Next never optimises SVG; v0 demo placeholders are `/placeholder.svg?…`.
function isSvg(src: string): boolean {
  return src.split('?')[0].toLowerCase().endsWith('.svg')
}

export function SafeImage({ src, alt, sizes, priority = false, className }: SafeImageProps) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-primary p-6 text-center"
      >
        <Image
          src={brand.logos.markReverse}
          alt=""
          width={787}
          height={414}
          className="h-12 w-auto"
        />
        <span className="text-sm text-primary-foreground/80">{alt}</span>
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={isSvg(src)}
      onError={() => setFailed(true)}
      className={className ?? 'object-cover'}
    />
  )
}
