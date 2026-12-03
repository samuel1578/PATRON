import Image from 'next/image'
import Link from 'next/link'
import { ClockIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from '@/components/icons'
import { brand, contact, footerContent, navItems } from '@/lib/content/site'
import { GlowText } from '@/components/site/glow-text'

const socialHrefs = { Facebook: '#', Instagram: '#', LinkedIn: '#' } as const

export function SiteFooter() {
  return (
    <footer className="bg-navy text-white">
      <div className="h-px bg-gold" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 md:grid-cols-2 md:px-8 lg:grid-cols-4">
        <div className="flex flex-col gap-5">
          <Image
            src={brand.logos.fullReverse}
            alt={brand.logoAlt}
            width={1230}
            height={716}
            className="h-16 w-auto self-start object-contain"
          />
          <p className="font-heading text-lg font-semibold text-gold">{brand.tagline}</p>
          <p className="max-w-xs text-sm leading-relaxed text-white/80">{footerContent.description}</p>
        </div>

        <nav aria-label="Footer pages">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            {footerContent.pagesHeading}
          </h2>
          <ul className="flex flex-col gap-3 text-sm">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/85 underline-offset-4 hover:text-white hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            {footerContent.contactHeading}
          </h2>
          <ul className="flex flex-col gap-3 text-sm text-white/85">
            <li>
              <a href={contact.phoneHref} className="inline-flex items-center gap-2 hover:text-white">
                <PhoneIcon className="size-4 text-gold" aria-hidden="true" />
                Phone: {contact.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={contact.whatsappHref} className="inline-flex items-center gap-2 hover:text-white">
                <WhatsAppIcon className="size-4 text-gold" aria-hidden="true" />
                WhatsApp: {contact.phoneDisplay}
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <MapPinIcon className="size-4 text-gold" aria-hidden="true" />
              Location: {contact.location}
            </li>
            <li className="inline-flex items-center gap-2">
              <ClockIcon className="size-4 text-gold" aria-hidden="true" />
              Hours: {contact.hours}
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            {footerContent.followHeading}
          </h2>
          <ul className="flex flex-col gap-3 text-sm">
            {footerContent.socialLinks.map((label) => (
              <li key={label}>
                <a
                  href={socialHrefs[label]}
                  className="text-white/85 underline-offset-4 hover:text-white hover:underline"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 pb-24 md:pb-0">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-white/70 md:flex-row md:items-center md:justify-between md:px-8">
          <p><GlowText text={footerContent.copyright} surface="dark" /></p>
          <p>{footerContent.credit}</p>
        </div>
      </div>
    </footer>
  )
}
