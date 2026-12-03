import { brand } from '@/lib/content/site'

/**
 * Words that <GlowText> highlights by default. Pilot: the company's legal
 * name, with and without the final full stop. Matching is case-insensitive.
 */
export const BRAND_HIGHLIGHTS: readonly string[] = [
  brand.legalName, // 'PATRON Construction Company Ltd.'
  'PATRON Construction Company Ltd',
]

/**
 * One regex that matches any of the words. Longest first, so a longer form
 * wins over a shorter one it starts with. Every word is regex-escaped. The
 * capture group makes `String.split` keep the matches as their own parts.
 */
export function createHighlightPattern(highlights: readonly string[]): RegExp {
  const escaped = [...new Set(highlights)]
    .filter((item) => item.length > 0)
    .sort((a, b) => b.length - a.length)
    .map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  return new RegExp(`(${escaped.join('|')})`, 'gi')
}

export type TextPart = { text: string; highlighted: boolean }

/** Splits text into plain and highlighted parts (exact, case-insensitive match). */
export function splitHighlights(text: string, highlights: readonly string[]): TextPart[] {
  if (!text || highlights.length === 0) return [{ text, highlighted: false }]
  const members = new Set(highlights.map((item) => item.toLowerCase()))
  return text
    .split(createHighlightPattern(highlights))
    .filter((part) => part.length > 0)
    .map((part) => ({ text: part, highlighted: members.has(part.toLowerCase()) }))
}
