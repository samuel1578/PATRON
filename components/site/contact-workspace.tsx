'use client'

import { useCallback, useRef } from 'react'
import { ContactForm } from '@/components/site/contact-form'
import { SceneShell } from '@/components/three/scene-shell'
import { CONTACT_STAGE_PROGRESS, type ContactSignal } from '@/components/three/scenes/contact-blueprint-data'
import type { MountScene } from '@/components/three/types'
import { contactPageContent } from '@/lib/content/site'

type ContactWorkspaceProps = {
  forceFail: boolean
  /** Server-rendered staged SVG poster. */
  poster: React.ReactNode
  /** Contact details and map (server-rendered), under the panel. */
  children: React.ReactNode
}

/**
 * Plan §4.5 #2: the quote form beside the "Blueprint to build" panel
 * (desktop). Field validity → `onStage` → a progress ref (3D) and a
 * `data-stage` attribute (SVG poster); success → a signal the scene reads.
 * No React state is involved in driving the model.
 */
export function ContactWorkspace({ forceFail, poster, children }: ContactWorkspaceProps) {
  const progress = useRef(CONTACT_STAGE_PROGRESS[0] ?? 0)
  const signal = useRef<ContactSignal>({ success: false })
  const panel = useRef<HTMLDivElement>(null)

  const load = useCallback(
    (): Promise<MountScene> => import('@/components/three/scenes/contact-blueprint').then((module) => module.mountContact(signal.current)),
    [],
  )

  const onStage = useCallback((stage: number) => {
    if (!signal.current.success) progress.current = CONTACT_STAGE_PROGRESS[stage] ?? 1
    panel.current?.setAttribute('data-stage', String(signal.current.success ? 4 : stage))
  }, [])

  const onSuccess = useCallback((success: boolean) => {
    signal.current.success = success
    if (success) {
      progress.current = 1
      panel.current?.setAttribute('data-stage', '4')
    }
  }, [])

  return (
    <div className="mx-auto grid max-w-7xl gap-14 px-4 md:px-8 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-7">
        <ContactForm forceFail={forceFail} onStage={onStage} onSuccess={onSuccess} />
      </div>
      <aside className="flex flex-col gap-10 lg:col-span-5">
        <div ref={panel} data-stage="0" className="relative hidden aspect-[4/3] overflow-hidden bg-navy text-white lg:block">
          <div className="blueprint-grid absolute inset-0" aria-hidden="true" />
          <SceneShell className="absolute inset-0" label={contactPageContent.blueprintLabel} poster={poster} load={load} progress={progress} />
        </div>
        {children}
      </aside>
    </div>
  )
}
