import type { ComponentType } from 'react'
import { ClockIcon, MapPinIcon, PhoneIcon, WhatsAppIcon, type IconProps } from '@/components/icons'
import { ContactMap } from '@/components/site/contact-map'
import { contact, contactPageContent } from '@/lib/content/site'

type Row = {
  icon: ComponentType<IconProps>
  label: string
  value: string
  href?: string
  external?: boolean
}

const ROWS: Row[] = [
  { icon: PhoneIcon, label: 'Phone', value: contact.phoneDisplay, href: contact.phoneHref },
  { icon: WhatsAppIcon, label: 'WhatsApp', value: contact.phoneDisplay, href: contact.whatsappHref, external: true },
  { icon: MapPinIcon, label: 'Location', value: contact.location },
  { icon: ClockIcon, label: 'Hours', value: contact.hours },
]

/**
 * Plan §4.5 #3–4: contact rows with the PATRON icons and tap targets of at
 * least 44px, the Dodowa office note as a small site-hoarding badge, and the
 * static SVG map.
 */
export function ContactDetails() {
  return (
    <div className="flex flex-col gap-8">
      <h2 className="font-expanded text-2xl font-extrabold tracking-tight text-navy">{contactPageContent.detailsHeading}</h2>

      <ul className="flex flex-col border-t border-border text-navy">
        {ROWS.map(({ icon: Icon, label, value, href, external }) => {
          const body = (
            <>
              <span className="flex size-11 shrink-0 items-center justify-center bg-navy text-gold">
                <Icon className="size-5" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</span>
                <span className="font-semibold underline-offset-4 group-hover:underline">{value}</span>
              </span>
            </>
          )
          return (
            <li key={label} className="border-b border-border">
              {href ? (
                <a
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group flex min-h-16 items-center gap-4 py-2.5 outline-none transition-colors duration-[var(--duration-ui)] hover:bg-stone focus-visible:ring-2 focus-visible:ring-gold"
                >
                  {body}
                </a>
              ) : (
                <div className="flex min-h-16 items-center gap-4 py-2.5">{body}</div>
              )}
            </li>
          )
        })}
      </ul>

      {/* Site-hoarding badge: hazard-striped head rail over a plain board. */}
      <p className="self-start border border-navy bg-white text-sm font-semibold text-navy">
        <span
          aria-hidden="true"
          className="block h-2 bg-[repeating-linear-gradient(-45deg,var(--gold)_0_6px,var(--navy)_6px_12px)]"
        />
        <span className="block px-4 py-2.5">{contact.officeNote}</span>
      </p>

      <ContactMap />
    </div>
  )
}
