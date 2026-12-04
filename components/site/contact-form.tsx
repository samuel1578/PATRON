'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch, type Control } from 'react-hook-form'
import { submitQuote } from '@/app/actions/submit-quote'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  normalizeGhanaPhone,
  quoteSchema,
  serviceOptions,
  type QuoteFormValues,
} from '@/lib/contact-schema'
import { contact, contactPageContent } from '@/lib/content/site'

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error'

const defaultValues: QuoteFormValues = {
  name: '',
  phone: '',
  email: '',
  service: '',
  location: '',
  message: '',
  consent: false,
  website: '',
}

type ContactFormProps = {
  forceFail?: boolean
  /** Number of valid required fields (0…4) changed: drives the blueprint model. */
  onStage?: (stage: number) => void
  /** The request was sent (true) or a new one started (false). */
  onSuccess?: (success: boolean) => void
}

/** Required fields in build order: name → foundation, phone → walls, message → slab, consent → roof. */
const REQUIRED = ['name', 'phone', 'message', 'consent'] as const

/** How many required fields currently pass their own schema rule. */
function useValidCount(control: Control<QuoteFormValues>): number {
  const values = useWatch({ control, name: REQUIRED })
  return REQUIRED.reduce((count, key, index) => (quoteSchema.shape[key].safeParse(values[index]).success ? count + 1 : count), 0)
}

export function ContactForm({ forceFail = false, onStage, onSuccess }: ContactFormProps) {
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues,
  })
  const { fields } = contactPageContent
  const validCount = useValidCount(control)

  useEffect(() => {
    onStage?.(validCount)
  }, [validCount, onStage])

  useEffect(() => {
    onSuccess?.(status === 'success')
  }, [status, onSuccess])

  async function onSubmit(values: QuoteFormValues) {
    setStatus('submitting')
    const payload = { ...values, phone: normalizeGhanaPhone(values.phone) }
    try {
      const result = await submitQuote(payload, forceFail)
      setStatus(result.ok ? 'success' : 'error')
    } catch {
      setStatus('error')
    }
  }

  function startAnotherRequest() {
    reset(defaultValues)
    setStatus('idle')
  }

  if (status === 'success') {
    return (
      <div role="status" className="flex flex-col items-start gap-5 border-t-4 border-gold bg-stone p-8 md:p-10">
        <h2 className="font-heading text-2xl font-semibold text-navy text-balance">
          {contactPageContent.successHeading}
        </h2>
        <p className="leading-relaxed text-muted-foreground">{contactPageContent.successText}</p>
        <Button variant="outline" onClick={startAnotherRequest} className="btn-art-secondary border-navy font-semibold text-navy hover:bg-navy hover:text-white">
          {contactPageContent.sendAnotherLabel}
        </Button>
      </div>
    )
  }

  const isSubmitting = status === 'submitting'

  return (
    <form id="quote-form" onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      {status === 'error' ? (
        <div role="alert" className="flex flex-col gap-2 border-l-4 border-destructive bg-background p-5 ring-1 ring-border">
          <p className="font-semibold text-navy">{contactPageContent.errorHeading}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{contactPageContent.errorText}</p>
        </div>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="name" label={fields.name.label} error={errors.name?.message}>
          <Input
            id="name"
            autoComplete="name"
            placeholder={fields.name.placeholder}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined}
            {...register('name')}
          />
        </Field>

        <Field id="phone" label={fields.phone.label} error={errors.phone?.message}>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder={fields.phone.placeholder}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            {...register('phone')}
          />
        </Field>

        <Field id="email" label={fields.email.label} error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder={fields.email.placeholder}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
        </Field>

        <Field id="service" label={fields.service.label}>
          <Controller
            control={control}
            name="service"
            render={({ field }) => (
              <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? '')}>
                <SelectTrigger id="service" className="w-full">
                  <SelectValue placeholder={fields.service.placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {serviceOptions.map((option) => (
                    <SelectItem key={option} value={option === fields.service.otherLabel ? 'Other' : option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>

        <Field id="location" label={fields.location.label}>
          <Input id="location" placeholder={fields.location.placeholder} {...register('location')} />
        </Field>
      </div>

      <Field id="message" label={fields.message.label} error={errors.message?.message}>
        <Textarea
          id="message"
          rows={6}
          placeholder={fields.message.placeholder}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? 'message-error' : undefined}
          {...register('message')}
        />
      </Field>

      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] size-px opacity-0"
        {...register('website')}
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-start gap-3">
          <Controller
            control={control}
            name="consent"
            render={({ field }) => (
              <Checkbox
                id="consent"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                aria-invalid={!!errors.consent}
                aria-describedby={errors.consent ? 'consent-error' : undefined}
                className="mt-0.5"
              />
            )}
          />
          <Label htmlFor="consent" className="text-sm font-normal leading-relaxed text-navy">
            {contactPageContent.consentLabel}
          </Label>
        </div>
        {errors.consent ? (
          <p id="consent-error" className="text-sm text-destructive">
            {errors.consent.message}
          </p>
        ) : null}
      </div>

      <BuildBand stage={validCount} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="btn-art-primary h-12 bg-navy px-8 text-base font-semibold text-white hover:bg-navy/90"
        >
          {isSubmitting ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
              {contactPageContent.submittingLabel}
            </>
          ) : (
            contactPageContent.submitLabel
          )}
        </Button>
        <p className="text-sm text-muted-foreground">
          Prefer to talk?{' '}
          <Link href={contact.phoneHref} className="font-semibold text-navy underline underline-offset-4">
            {contact.phoneDisplay}
          </Link>
        </p>
      </div>
    </form>
  )
}

/**
 * Mobile/tablet stand-in for the 3D panel (plan §4.5 #2): a slim SVG band
 * whose four segments fill as the required fields become valid. Decorative;
 * the fields' own errors carry the information.
 */
function BuildBand({ stage }: { stage: number }) {
  const labels = contactPageContent.buildStages
  return (
    <div data-stage={stage} aria-hidden="true" className="flex flex-col gap-2 lg:hidden">
      <svg viewBox="0 0 400 12" preserveAspectRatio="none" className="h-3 w-full" fill="none">
        <path d="M0 6H400" stroke="currentColor" strokeOpacity={0.2} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" className="text-navy" />
        {labels.map((_, index) => (
          <rect
            key={index}
            x={index * 100 + 2}
            y={1}
            width={96}
            height={10}
            className={`bp-part bp-${index + 1} ${index === labels.length - 1 ? 'fill-gold' : 'fill-navy'}`}
          />
        ))}
      </svg>
      <div className="grid grid-cols-4 gap-x-1 text-[0.625rem] font-semibold uppercase tracking-[0.04em] text-muted-foreground sm:text-[0.6875rem] sm:tracking-[0.12em]">
        {labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  )
}

type FieldProps = {
  id: string
  label: string
  error?: string
  children: React.ReactNode
}

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-sm font-semibold text-navy">
        {label}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
