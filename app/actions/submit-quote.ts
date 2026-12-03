'use server'

import { quoteSchema } from '@/lib/contact-schema'

export type QuoteResult = { ok: true } | { ok: false }

const SIMULATED_DELAY_MS = 1200

function hasFilledHoneypot(input: unknown): boolean {
  return (
    typeof input === 'object' &&
    input !== null &&
    'website' in input &&
    typeof input.website === 'string' &&
    input.website.length > 0
  )
}

export async function submitQuote(input: unknown, forceFail = false): Promise<QuoteResult> {
  await new Promise((resolve) => setTimeout(resolve, SIMULATED_DELAY_MS))

  if (hasFilledHoneypot(input)) return { ok: true }
  if (forceFail) return { ok: false }

  const parsed = quoteSchema.safeParse(input)
  return parsed.success ? { ok: true } : { ok: false }
}
