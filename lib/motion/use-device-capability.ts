'use client'

import { useSyncExternalStore } from 'react'
import { useReducedMotion } from '@/lib/motion/use-reduced-motion'

/**
 * Low-end gating for WebGL scenes (REDESIGN-PLAN §2 "Gating").
 * A scene renders only when the result is `capable`; otherwise the SVG
 * poster stays as the permanent fallback.
 */

export type LimitReason =
  | 'reduced-motion'
  | 'save-data'
  | 'low-memory'
  | 'low-cpu'
  | 'no-webgl2'

export type DeviceCapability =
  | { status: 'pending' }
  | { status: 'capable' }
  | { status: 'limited'; reason: LimitReason }

/** Non-standard Navigator fields (Network Information, Device Memory APIs). */
type NavigatorHints = Navigator & {
  connection?: { saveData?: boolean }
  deviceMemory?: number
}

type HardwareResult = { status: 'capable' } | { status: 'limited'; reason: Exclude<LimitReason, 'reduced-motion'> }

let cachedHardware: HardwareResult | null = null

function supportsWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2')
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

/** Hardware checks never change during a visit, so they run once. */
function checkHardware(): HardwareResult {
  if (cachedHardware) return cachedHardware
  const nav = navigator as NavigatorHints

  let result: HardwareResult = { status: 'capable' }
  if (nav.connection?.saveData === true) result = { status: 'limited', reason: 'save-data' }
  else if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) result = { status: 'limited', reason: 'low-memory' }
  else if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2) result = { status: 'limited', reason: 'low-cpu' }
  else if (!supportsWebGL2()) result = { status: 'limited', reason: 'no-webgl2' }

  cachedHardware = result
  return result
}

function subscribeNever(): () => void {
  return () => undefined
}

const PENDING: DeviceCapability = { status: 'pending' }

/** `pending` during SSR and hydration, then `capable` or `limited`. */
export function useDeviceCapability(): DeviceCapability {
  const reducedMotion = useReducedMotion()
  const hardware = useSyncExternalStore<HardwareResult | null>(subscribeNever, checkHardware, () => null)

  if (hardware === null) return PENDING
  if (reducedMotion) return { status: 'limited', reason: 'reduced-motion' }
  return hardware
}
