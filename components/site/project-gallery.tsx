'use client'

import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '@/components/icons'
import { useEffect, useRef, useState } from 'react'
import { SafeImage } from '@/components/site/safe-image'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { projectsPageContent } from '@/lib/content/site'
import { prefersReducedMotion } from '@/lib/motion/use-reduced-motion'
import type { ProjectImage } from '@/lib/content/types'
import { cn } from '@/lib/utils'

const SWIPE_THRESHOLD_PX = 50

type ProjectGalleryProps = {
  images: ProjectImage[]
  title: string
}

export function ProjectGallery({ images, title }: ProjectGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const touchStartX = useRef<number | null>(null)
  const strip = useRef<HTMLUListElement>(null)
  const { galleryLabel, openPhotoLabel, previousLabel, nextLabel, closeLabel } = projectsPageContent.detail
  const isOpen = openIndex !== null
  const total = images.length
  const activeImage = openIndex !== null ? images[openIndex] : null

  useEffect(() => {
    if (!isOpen) return
    const step = (delta: number) =>
      setOpenIndex((index) => (index === null ? null : (index + delta + total) % total))
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') step(-1)
      if (event.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, total])

  // Keep the active thumbnail centred in the strip.
  useEffect(() => {
    if (openIndex === null) return
    const thumb = strip.current?.querySelector<HTMLElement>(`[data-thumb="${openIndex}"]`)
    thumb?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', inline: 'center', block: 'nearest' })
  }, [openIndex])

  function handleTouchEnd(clientX: number) {
    if (touchStartX.current === null) return
    const distance = clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(distance) < SWIPE_THRESHOLD_PX) return
    setOpenIndex((index) => {
      if (index === null) return null
      const delta = distance < 0 ? 1 : -1
      return (index + delta + total) % total
    })
  }

  return (
    <div className="flex flex-col gap-4" role="region" aria-label={galleryLabel}>
      <button
        type="button"
        onClick={() => setOpenIndex(0)}
        aria-label={`${openPhotoLabel}: ${images[0].alt}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-secondary"
      >
        <SafeImage
          src={images[0].src}
          alt={images[0].alt}
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover transition-transform duration-[1200ms] ease-standard hover:scale-[1.02]"
        />
      </button>

      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5">
        {images.map((image, index) => (
          <li key={`${image.src}-${index}`}>
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`${openPhotoLabel} ${index + 1}: ${image.alt}`}
              className={cn('relative block aspect-[4/3] w-full overflow-hidden bg-secondary')}
            >
              <SafeImage src={image.src} alt="" sizes="20vw" />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={isOpen} onOpenChange={(open) => !open && setOpenIndex(null)}>
        <DialogContent
          showCloseButton={false}
          className="w-[calc(100vw-2rem)] max-w-5xl gap-4 border-0 bg-navy p-4 text-white ring-0 sm:max-w-5xl md:p-6"
        >
          {activeImage && openIndex !== null ? (
            <>
              <div className="flex items-center justify-between gap-4">
                <DialogTitle className="font-heading text-base font-semibold text-white">
                  {title} ({openIndex + 1} / {total})
                </DialogTitle>
                <DialogClose
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={closeLabel}
                      className="text-white hover:bg-white/10 hover:text-white"
                    />
                  }
                >
                  <CloseIcon className="size-5" aria-hidden="true" />
                </DialogClose>
              </div>
              <DialogDescription className="sr-only">{activeImage.alt}</DialogDescription>

              <div
                className="relative aspect-[4/3] w-full overflow-hidden bg-primary md:aspect-[16/10]"
                onTouchStart={(event) => {
                  touchStartX.current = event.touches[0]?.clientX ?? null
                }}
                onTouchEnd={(event) => handleTouchEnd(event.changedTouches[0]?.clientX ?? 0)}
              >
                {/* Keyed so each photo mounts fresh and cross-fades in over the last frame's navy. */}
                <div key={openIndex} className="lightbox-fade absolute inset-0">
                  <SafeImage src={activeImage.src} alt={activeImage.alt} sizes="(min-width: 1024px) 60vw, 100vw" />
                </div>
              </div>

              {/* Thumbnail strip: the active photo slides into the middle. */}
              <ul ref={strip} className="flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
                {images.map((image, index) => (
                  <li key={`${image.src}-${index}`} className="shrink-0 snap-center">
                    <button
                      type="button"
                      data-thumb={index}
                      aria-label={`${openPhotoLabel} ${index + 1}: ${image.alt}`}
                      aria-current={index === openIndex ? 'true' : undefined}
                      onClick={() => setOpenIndex(index)}
                      className={cn(
                        'relative block h-14 w-20 overflow-hidden bg-primary opacity-60 outline-none transition-opacity duration-[var(--duration-ui)] hover:opacity-100 focus-visible:ring-2 focus-visible:ring-gold md:h-16 md:w-24',
                        index === openIndex && 'opacity-100 ring-2 ring-gold',
                      )}
                    >
                      <SafeImage src={image.src} alt="" sizes="96px" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={previousLabel}
                  onClick={() => setOpenIndex((index) => (index === null ? null : (index - 1 + total) % total))}
                  className="btn-art-secondary border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  <ChevronLeftIcon className="size-5" aria-hidden="true" />
                </Button>
                <p className="text-sm text-white/75">{activeImage.alt}</p>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={nextLabel}
                  onClick={() => setOpenIndex((index) => (index === null ? null : (index + 1) % total))}
                  className="btn-art-secondary border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  <ChevronRightIcon className="size-5" aria-hidden="true" />
                </Button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
