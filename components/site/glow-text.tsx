import { Fragment } from 'react'
import { BRAND_HIGHLIGHTS, splitHighlights } from '@/lib/glow-highlight'
import { cn } from '@/lib/utils'

type GlowTextProps = {
  /** Plain copy. It stays a string in content; the highlight is applied here. */
  text: string
  /** Words to glow. Defaults to the company's legal name. */
  highlights?: readonly string[]
  /**
   * The background the text sits on. `dark` (navy) uses the brand gold.
   * `light` (white or stone) uses a deeper gold so the text stays readable
   * (plain gold on white is only about 2.3:1 contrast).
   */
  surface?: 'light' | 'dark'
  /** Extra classes for the glowing words only. */
  className?: string
}

/**
 * Renders `text` with the chosen words as a gold, glowing highlight, two
 * steps larger than the text around it (`.glow-text` in app/globals.css).
 * A server component: no hooks or client JS, the same output on server and
 * client, and no motion (so nothing to switch off for reduced motion). Plain
 * parts are bare text nodes, so wrapping, selection and screen readers are
 * unchanged.
 */
export function GlowText({ text, highlights = BRAND_HIGHLIGHTS, surface = 'light', className }: GlowTextProps) {
  return (
    <>
      {splitHighlights(text, highlights).map((part, index) =>
        part.highlighted ? (
          <span key={index} className={cn('glow-text', className)} data-surface={surface}>
            {part.text}
          </span>
        ) : (
          <Fragment key={index}>{part.text}</Fragment>
        ),
      )}
    </>
  )
}
