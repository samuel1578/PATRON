'use client'

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { CLOSE_TOTAL_MS } from '@/components/site/menu/menu-timeline'
import { prefersReducedMotion } from '@/lib/motion/use-reduced-motion'

/**
 * Menu lifecycle:
 *   closed → enter (mounted, every element in its start state)
 *          → open (next frames: the CSS cues run the opening sequence)
 *          → closing (cues run in reverse) → closed (unmounted).
 * Re-opening during `closing` jumps straight back to `open`.
 */
export type MenuState = 'closed' | 'enter' | 'open' | 'closing'

type Options = {
  /** The hamburger; focus returns here and the reveal grows from its centre. */
  trigger: RefObject<HTMLButtonElement | null>
  /** The dialog element, for the focus trap. */
  dialog: RefObject<HTMLDivElement | null>
  /** Focused when the menu opens. */
  initialFocus: RefObject<HTMLButtonElement | null>
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

function lockScroll(): () => void {
  const root = document.documentElement
  const previous = { overflow: root.style.overflow, paddingRight: root.style.paddingRight }
  const scrollbar = window.innerWidth - root.clientWidth
  root.style.overflow = 'hidden'
  if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`
  return () => {
    root.style.overflow = previous.overflow
    root.style.paddingRight = previous.paddingRight
  }
}

export function useMenuState({ trigger, dialog, initialFocus }: Options) {
  const [state, setState] = useState<MenuState>('closed')
  const [origin, setOrigin] = useState({ x: '100%', y: '0px' })
  const stateRef = useRef<MenuState>('closed')
  const closeTimer = useRef<number | undefined>(undefined)
  const unlock = useRef<(() => void) | null>(null)

  const commit = useCallback((next: MenuState) => {
    stateRef.current = next
    setState(next)
  }, [])

  const open = useCallback(() => {
    window.clearTimeout(closeTimer.current)
    if (stateRef.current === 'open' || stateRef.current === 'enter') return
    const rect = trigger.current?.getBoundingClientRect()
    if (rect) setOrigin({ x: `${rect.left + rect.width / 2}px`, y: `${rect.top + rect.height / 2}px` })
    unlock.current ??= lockScroll()
    if (stateRef.current === 'closing') {
      commit('open')
      return
    }
    commit('enter')
    // Two frames: the first paints the start states, the second starts the cues.
    requestAnimationFrame(() => requestAnimationFrame(() => commit('open')))
  }, [commit, trigger])

  const finishClose = useCallback(() => {
    commit('closed')
    unlock.current?.()
    unlock.current = null
    trigger.current?.focus({ preventScroll: true })
  }, [commit, trigger])

  const close = useCallback(() => {
    if (stateRef.current === 'closed' || stateRef.current === 'closing') return
    commit('closing')
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(finishClose, prefersReducedMotion() ? 0 : CLOSE_TOTAL_MS)
  }, [commit, finishClose])

  const toggle = useCallback(() => (stateRef.current === 'open' || stateRef.current === 'enter' ? close() : open()), [close, open])

  // Focus the close button once the menu is up.
  useEffect(() => {
    if (state === 'open') initialFocus.current?.focus({ preventScroll: true })
  }, [state, initialFocus])

  // Escape closes; Tab cycles inside the dialog.
  useEffect(() => {
    if (state === 'closed') return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        return
      }
      if (event.key !== 'Tab' || !dialog.current) return
      const focusable = [...dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      } else if (!dialog.current.contains(document.activeElement)) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [state, close, dialog])

  // The menu can sit open across a resize to desktop, where the trigger is hidden.
  useEffect(() => {
    if (state === 'closed') return
    const desktop = window.matchMedia('(min-width: 768px)')
    const onChange = () => desktop.matches && finishClose()
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [state, finishClose])

  // Never leave the page locked if the component unmounts mid-sequence.
  useEffect(
    () => () => {
      window.clearTimeout(closeTimer.current)
      unlock.current?.()
    },
    [],
  )

  return { state, origin, open, close, toggle }
}
