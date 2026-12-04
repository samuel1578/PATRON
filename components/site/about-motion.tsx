'use client'

import { useRef, type ReactNode } from 'react'
import { DURATION, MAX_DISTANCE } from '@/lib/motion/tokens'
import { releaseHold, useSectionMotion } from '@/lib/motion/use-section-motion'

/**
 * Wraps every word in the text nodes under `root` in an inline span, leaving
 * the whitespace as plain text. Inline spans add no boxes, so the paragraph
 * wraps exactly as it did (no layout shift) and stays one paragraph of plain
 * text for assistive tech. Returns a function that restores the original
 * text nodes.
 */
function splitWords(root: HTMLElement): { words: HTMLSpanElement[]; revert: () => void } {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text)

  const words: HTMLSpanElement[] = []
  const replaced: { original: Text; parts: Node[] }[] = []

  for (const node of textNodes) {
    const parts: Node[] = []
    for (const token of (node.data.match(/\s+|\S+/g) ?? [])) {
      if (/^\s+$/.test(token)) {
        parts.push(document.createTextNode(token))
      } else {
        const span = document.createElement('span')
        span.textContent = token
        words.push(span)
        parts.push(span)
      }
    }
    node.replaceWith(...parts)
    replaced.push({ original: node, parts })
  }

  return {
    words,
    revert: () => {
      for (const { original, parts } of replaced) {
        parts[0]?.parentNode?.insertBefore(original, parts[0])
        parts.forEach((part) => part.parentNode?.removeChild(part))
      }
    },
  }
}

/**
 * About introduction:
 * - the lead paragraph (`[data-word-scrub]`) brightens word by word with
 *   scroll, opacity 0.25 → 1, from "top 75%" to "bottom 45%";
 * - the crew photo (`[data-intro-photo]`) wipes in from the left once, then
 *   its image (`[data-intro-photo-image]`) drifts up 6% while in view.
 */
export function IntroMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useSectionMotion(ref, ({ gsap, EASE_STANDARD }, scope) => {
    const paragraph = scope.querySelector<HTMLElement>('[data-word-scrub]')
    let revertWords: (() => void) | undefined

    if (paragraph) {
      const { words, revert } = splitWords(paragraph)
      revertWords = revert
      gsap.fromTo(
        words,
        { opacity: 0.25 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: paragraph, start: 'top 75%', end: 'bottom 45%', scrub: true },
        },
      )
    }

    const photo = scope.querySelector<HTMLElement>('[data-intro-photo]')
    const image = scope.querySelector<HTMLElement>('[data-intro-photo-image]')
    if (photo) {
      gsap.fromTo(
        photo,
        { clipPath: 'inset(0% 100% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: DURATION.heroMin / 1000,
          ease: EASE_STANDARD,
          clearProps: 'clipPath',
          scrollTrigger: { trigger: photo, start: 'top 85%', once: true },
        },
      )
    }
    if (photo && image) {
      gsap.fromTo(
        image,
        { yPercent: 0 },
        { yPercent: -6, ease: 'none', scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    }

    releaseHold(scope)
    return () => revertWords?.()
  })

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

/**
 * Vision & Mission band: the ghost words slide into place as the band
 * scrolls through (Vision from the left, Mission from the right); each
 * heading rises 16px and fades in once, its statement 120 ms after.
 */
export function StatementsMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useSectionMotion(ref, ({ gsap, EASE_STANDARD }, scope) => {
    const band = scope.closest('section') ?? scope

    gsap.utils.toArray<HTMLElement>('[data-ghost]', scope).forEach((ghost) => {
      const from = ghost.dataset.ghost === 'right' ? 8 : -8
      gsap.fromTo(
        ghost,
        { xPercent: from },
        { xPercent: 0, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    })

    gsap.utils.toArray<HTMLElement>('[data-statement]', scope).forEach((column) => {
      const heading = column.querySelector('h2')
      const text = column.querySelector('p')
      const timeline = gsap.timeline({
        defaults: { ease: EASE_STANDARD, duration: DURATION.reveal / 1000 },
        scrollTrigger: { trigger: column, start: 'top 80%', once: true },
      })
      if (heading) timeline.from(heading, { y: MAX_DISTANCE, opacity: 0 }, 0)
      if (text) timeline.from(text, { y: MAX_DISTANCE, opacity: 0 }, 0.12)
    })
  })

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
