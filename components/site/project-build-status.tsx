'use client'

import { useCallback, useEffect, useRef } from 'react'
import { SceneShell } from '@/components/three/scene-shell'
import type { Typology } from '@/components/three/primitives/beats'
import type { ProjectStage } from '@/components/three/scenes/project-progress-data'
import type { MountScene } from '@/components/three/types'
import { cn } from '@/lib/utils'

type ProjectBuildStatusProps = {
  typology: Typology
  stage: ProjectStage
  /** Stage chip text, e.g. "Current stage: Foundation" or "Completed". */
  stageLabel: string
  sceneLabel: string
  poster: React.ReactNode
}

/**
 * Plan §4.4 #2: the project's model on a navy panel, built to its real stage
 * when it comes into view, then turning slowly. Poster under reduced motion
 * and on gated devices.
 */
export function ProjectBuildStatus({ typology, stage, stageLabel, sceneLabel, poster }: ProjectBuildStatusProps) {
  const panel = useRef<HTMLDivElement>(null)
  const progress = useRef(0)

  // Stable for this page (SceneShell contract): typology and stage never change here.
  const load = useCallback(
    (): Promise<MountScene> => import('@/components/three/scenes/project-progress').then((module) => module.mountProject(typology, stage)),
    [typology, stage],
  )

  useEffect(() => {
    const element = panel.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          progress.current = 1
          observer.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={panel} className="relative aspect-[4/3] w-full overflow-hidden bg-navy text-white">
      <div className="blueprint-grid absolute inset-0" aria-hidden="true" />
      <SceneShell className="absolute inset-0" label={sceneLabel} poster={poster} load={load} progress={progress} />
      <p
        className={cn(
          'absolute left-4 top-4 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] md:left-6 md:top-6',
          stage === 'complete' ? 'bg-white text-navy' : 'bg-gold text-navy',
        )}
      >
        {stageLabel}
      </p>
    </div>
  )
}
