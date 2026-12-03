import { z } from 'zod'
import { contactPageContent } from '@/lib/content/site'
import { serviceNames } from '@/lib/content/services'

const GHANA_PHONE_PATTERN = /^(0\d{9}|\+233\d{9})$/

export function normalizeGhanaPhone(value: string): string {
  const digits = value.replace(/[\s\-()]/g, '')
  return digits.startsWith('0') ? `+233${digits.slice(1)}` : digits
}

export const quoteSchema = z.object({
  name: z.string().trim().min(1, contactPageContent.validation.name),
  phone: z
    .string()
    .refine(
      (value) => GHANA_PHONE_PATTERN.test(value.replace(/[\s\-()]/g, '')),
      contactPageContent.validation.phone,
    ),
  email: z.union([
    z.literal(''),
    z.email(contactPageContent.validation.email),
  ]),
  service: z.string(),
  location: z.string().trim(),
  message: z.string().trim().min(10, contactPageContent.validation.message),
  consent: z.boolean().refine((value) => value, contactPageContent.validation.consent),
  website: z.string().max(0),
})

export type QuoteFormValues = z.input<typeof quoteSchema>
export type QuoteSubmission = z.output<typeof quoteSchema>

export const serviceOptions = [...serviceNames, contactPageContent.fields.service.otherLabel]
