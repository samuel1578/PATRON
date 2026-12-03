'use client'

import { gsap } from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EASE_STANDARD_POINTS } from '@/lib/motion/tokens'

/**
 * Single place GSAP plugins are registered. Import `gsap` / `ScrollTrigger`
 * from here (client components only) so registration happens exactly once.
 *
 * Licence: GSAP Standard "No Charge" License (Webflow), effective 30 Apr 2025,
 * checked 3 Dec 2026. Free for commercial websites; prohibited only inside
 * no-code animation builders that compete with Webflow.
 */

let registered = false

export const EASE_STANDARD = 'patron-standard'

function register(): void {
  if (registered || typeof window === 'undefined') return
  gsap.registerPlugin(ScrollTrigger, CustomEase)
  CustomEase.create(EASE_STANDARD, EASE_STANDARD_POINTS.join(','))
  // No smooth-scroll hijacking (plan §2): ScrollTrigger reads native scroll.
  ScrollTrigger.config({ ignoreMobileResize: true })
  registered = true
}

register()

export { gsap, ScrollTrigger }
