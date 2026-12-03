'use client'

import { useCallback, useEffect, useRef } from 'react'
import { BUILD_BEATS } from '@/components/three/primitives/beats'
import { SceneShell } from '@/components/three/scene-shell'
import type { MountScene } from '@/components/three/types'
import { homeContent } from '@/lib/content/site'
import { prefersReducedMotion } from '@/lib/motion/use-reduced-motion'
import { useScrollProgress } from '@/lib/motion/use-scroll-progress'

const BEAT_ENDS = [BUILD_BEATS.setOut[1], BUILD_BEATS.foundation[1], BUILD_BEATS.structure[1], 1] as const

function beatAt(progress: number): number {
  const index = BEAT_ENDS.findIndex((end) => progress < end)
  return index === -1 ? BEAT_ENDS.length - 1 : index
}

// Module-level so it is stable (SceneShell contract).
const loadScene = (): Promise<MountScene> => import('@/components/three/scenes/home-build-sequence').then((module) => module.mount)

type BuildSequenceProps = {
  /** Server-rendered SVG poster (fallback and first paint). */
  poster: React.ReactNode
  /** Id of the section after this one, for the Skip link. */
  nextId: string
}

/**
 * Plan §4.1 #3 "Foundation to Future": a sticky stage held for 150vh
 * (100vh on mobile) while scroll scrubs the shared progress through the
 * four beats. The text panel follows the active beat via DOM attributes, not
 * React state. A heads-up band just before it tells visitors the section
 * holds while they scroll (with a Skip link), and a "Keep scrolling" hint
 * shows until scrubbing starts. Reduced motion: no pinning, no cue, all
 * beats shown, poster only.
 */
export function BuildSequence({ poster, nextId }: BuildSequenceProps) {
  const { buildSequence: copy } = homeContent
  const section = useRef<HTMLElement>(null)
  const beatsList = useRef<HTMLOListElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const cue = useRef<HTMLSpanElement>(null)
  const lastBeat = useRef(-1)

  useEffect(() => {
    if (!prefersReducedMotion()) section.current?.setAttribute('data-scrubbing', '')
  }, [])

  const onProgress = useCallback((progress: number) => {
    if (bar.current) bar.current.style.scale = `${progress} 1`
    cue.current?.toggleAttribute('data-hidden', progress > 0.03)
    const beat = beatAt(progress)
    if (beat === lastBeat.current) return
    lastBeat.current = beat
    beatsList.current?.querySelectorAll<HTMLLIElement>('[data-beat]').forEach((item) => {
      item.toggleAttribute('data-active', Number(item.dataset.beat) === beat)
    })
  }, [])

  const progress = useScrollProgress(section, { start: 'top top', end: 'bottom bottom', onProgress })

  return (
    <>
      {/* Heads-up: the next section pins while you scroll. Hidden when it will not pin. */}
      <div className="bg-navy px-4 pt-14 text-white motion-reduce:hidden md:px-8 md:pt-20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-3 border-b border-white/15 pb-6">
          <span aria-hidden="true" className="relative h-10 w-6 shrink-0 rounded-full border-2 border-gold">
            <span className="scroll-cue-dot absolute left-1/2 top-1.5 h-2.5 w-0.5 -translate-x-1/2 bg-gold" />
          </span>
          <p className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
            <span className="font-heading text-lg font-bold">{copy.scrollCue.title}</span>
            <span className="text-sm leading-relaxed text-white/75">{copy.scrollCue.text}</span>
          </p>
          <a
            href={`#${nextId}`}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-white/80 underline decoration-gold underline-offset-4 hover:text-white"
          >
            {copy.scrollCue.skipLabel}
          </a>
        </div>
      </div>
      <section
        id="build-sequence"
        ref={section}
        aria-labelledby="build-heading"
        className="build-seq relative bg-navy text-white h-[200svh] md:h-[250svh] motion-reduce:h-auto"
      >
        <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden motion-reduce:static motion-reduce:h-auto md:grid md:grid-cols-12">
          <div className="relative z-10 flex flex-col justify-center gap-6 px-4 pb-4 pt-24 md:col-span-5 md:px-8 md:py-24 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <h2 id="build-heading" className="font-expanded text-4xl font-extrabold tracking-tight md:text-6xl">
              {copy.heading}
            </h2>
            <ol ref={beatsList} className="flex flex-col gap-4 md:gap-6">
              {copy.beats.map((beat, index) => (
                <li key={beat.title} data-beat={index} className="build-beat flex gap-4">
                  <span aria-hidden="true" className="font-expanded pt-0.5 text-sm font-bold tabular-nums text-gold">
                    0{index + 1}
                  </span>
                  <p className="flex flex-col gap-1">
                    <span className="font-heading text-xl font-bold">{beat.title}</span>
                    <span className="max-w-md text-sm leading-relaxed text-white/75 md:text-base">{beat.text}</span>
                  </p>
                </li>
              ))}
            </ol>
            {/* Scrub progress as a setting-out line. */}
            <span aria-hidden="true" className="relative mt-2 block h-px w-full max-w-md bg-white/20 motion-reduce:hidden">
              <span ref={bar} className="absolute inset-0 origin-left bg-gold" style={{ scale: '0 1' }} />
            </span>
            <div className="flex items-center gap-6 motion-reduce:hidden">
              <a
                href={`#${nextId}`}
                className="text-sm font-semibold text-white/80 underline decoration-gold underline-offset-4 hover:text-white"
              >
                {copy.skipLabel}
              </a>
              <span ref={cue} data-cue="" aria-hidden="true" className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                {copy.scrollCue.keepScrolling} ↓
              </span>
            </div>
          </div>
          <SceneShell
            className="min-h-0 flex-1 md:col-span-7 md:h-full motion-reduce:aspect-[2/1] motion-reduce:flex-none"
            label={copy.sceneLabel}
            poster={poster}
            load={loadScene}
            progress={progress}
          />
        </div>
      </section>
    </>
  )
}
