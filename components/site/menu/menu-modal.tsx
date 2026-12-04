'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, type CSSProperties, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { MapPinIcon, PhoneIcon } from '@/components/icons'
import { HardHat } from '@/components/site/menu/hard-hat'
import { MenuBlueprint, MenuElevation, MenuPhotoSweep, MenuTopSweep } from '@/components/site/menu/menu-art'
import { MenuIcon } from '@/components/site/menu/menu-icons'
import { CUES, cueStyle, lineCue, navIconCue, navItemCue } from '@/components/site/menu/menu-timeline'
import type { MenuState } from '@/components/site/menu/use-menu-state'
import { brand, contact, menuContent } from '@/lib/content/site'
import { cn } from '@/lib/utils'

/** Photograph for the lower part of the menu. Swap for a finished-building photo when one is available. */
const MENU_PHOTO = '/images/projects/atiavi-shs-03-column-reinforcement.jpg'

type MenuModalProps = {
  id: string
  state: MenuState
  origin: { x: string; y: string }
  pathname: string
  onClose: () => void
  dialogRef: RefObject<HTMLDivElement | null>
  closeRef: RefObject<HTMLButtonElement | null>
}

function activeIndex(pathname: string): number | null {
  const index = menuContent.items.findIndex((item) => {
    if (item.href === '/') return pathname === '/'
    if (item.href.startsWith('/#')) return false
    return pathname.startsWith(item.href)
  })
  return index === -1 ? null : index
}

/**
 * The full-screen menu (reference: "Blueprint Reveal"). Structure only: the
 * choreography lives in menu-timeline.ts (cues) and the `.pm` CSS, the
 * lifecycle in use-menu-state.ts, the artwork in menu-art.tsx / hard-hat.tsx.
 * Rendered into <body> while not closed.
 */
export function MenuModal({ id, state, origin, pathname, onClose, dialogRef, closeRef }: MenuModalProps) {
  const [preview, setPreview] = useState<number | null>(null)
  if (state === 'closed') return null

  const items = menuContent.items
  const active = activeIndex(pathname)
  const highlight = preview ?? active

  return createPortal(
    <div className="pm fixed inset-0 z-[60]" data-state={state} style={{ '--ox': origin.x, '--oy': origin.y } as CSSProperties}>
      {/* The page behind dims as the menu grows out of the hamburger. */}
      <div className="pm-backdrop absolute inset-0" data-anim="fade" style={cueStyle(CUES.backdrop)} onClick={onClose} aria-hidden="true" />

      <div
        ref={dialogRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label={menuContent.dialogLabel}
        className="pm-shell absolute inset-0 overflow-y-auto overflow-x-hidden overscroll-contain"
        data-anim="shell"
        style={cueStyle(CUES.shell)}
      >
        <MenuBlueprint />

        <div className="relative mx-auto flex min-h-full max-w-md flex-col">
          {/* Photograph: lower part, revealed upwards through a clip, fading into the navy. */}
          <div
            aria-hidden="true"
            className="pm-photo pointer-events-none absolute inset-x-0 bottom-0 h-[52%] min-h-72"
            data-anim="photo"
            style={cueStyle(CUES.photo)}
          >
            <div className="absolute inset-0" data-anim="zoom" style={cueStyle(CUES.photoZoom)}>
              <Image src={MENU_PHOTO} alt="" fill sizes="(min-width: 640px) 448px, 100vw" className="object-cover object-[50%_30%] saturate-[0.75] contrast-[1.08] brightness-[0.72]" />
            </div>
            <div className="absolute inset-0 bg-[#071F42]/45 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071F42] via-[#071F42]/55 to-transparent" />
            <MenuElevation />
            <MenuPhotoSweep />
          </div>

          {/* Header: logo left, close right (over the hamburger's position). */}
          <div className="relative z-10 flex h-16 shrink-0 items-center justify-between px-4">
            <Link href="/" onClick={onClose} className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[#F4BD42]">
              <span className="block" data-anim="logo" style={cueStyle(CUES.logo)}>
                <Image src={brand.logos.fullReverse} alt={brand.logoAlt} width={1230} height={716} className="h-14 w-auto" />
              </span>
            </Link>
            <button
              ref={closeRef}
              type="button"
              aria-label={menuContent.closeLabel}
              aria-controls={id}
              onClick={onClose}
              className="relative flex size-11 items-center justify-center rounded-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-[#F4BD42]"
            >
              <span aria-hidden="true" className="relative block size-6" data-anim="spin" style={cueStyle(CUES.closeButton)}>
                <span className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 rotate-45 rounded-full bg-current" />
                <span className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 -rotate-45 rounded-full bg-current" />
              </span>
            </button>
          </div>

          {/* Brand band: the gold curve with the hard hat resting at its high point. */}
          <div className="relative z-10 h-24 shrink-0 [@media(max-height:700px)]:h-16">
            <MenuTopSweep />
            <div className="absolute -top-9 right-1 w-[128px] [@media(max-height:700px)]:-top-8 [@media(max-height:700px)]:w-[96px]" data-anim="hat" style={cueStyle(CUES.hat)}>
              <div className="pm-float">
                <HardHat className="w-full" />
              </div>
            </div>
          </div>

          {/* Navigation. */}
          <nav aria-label={menuContent.dialogLabel} className="relative z-10 px-4">
            <ul className="relative" onPointerLeave={() => setPreview(null)}>
              {/* Active pill: slides to the item being touched, hovered or focused. */}
              <span
                aria-hidden="true"
                className="pm-pill-track pointer-events-none absolute inset-x-0 top-0 h-14"
                style={{ translate: `0 ${(highlight ?? 0) * 100}%`, opacity: highlight === null ? 0 : 1 }}
              >
                <span className="pm-pill block h-full rounded-full" data-anim="pill" style={cueStyle(CUES.pill)} />
              </span>
              {items.map((item, index) => {
                const isLit = index === highlight
                return (
                  <li key={item.href} className={cn('relative h-14', index < items.length - 1 && 'pm-divider')}>
                    <Link
                      href={item.href}
                      aria-current={index === active ? 'page' : undefined}
                      onClick={onClose}
                      onPointerEnter={(event) => event.pointerType === 'mouse' && setPreview(index)}
                      onPointerDown={() => setPreview(index)}
                      onFocus={() => setPreview(index)}
                      onBlur={() => setPreview(null)}
                      data-lit={isLit ? '' : undefined}
                      className="pm-link group flex h-full items-center rounded-full px-5 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                    >
                      <span className="flex w-full items-center gap-4" data-anim="item" style={cueStyle(navItemCue(index, items.length))}>
                        <MenuIcon
                          name={item.icon}
                          cue={navIconCue(index, items.length)}
                          className={cn('pm-link-icon size-7', isLit ? 'text-[#071F42]' : 'text-[#F4BD42]')}
                        />
                        <span className={cn('pm-link-label font-heading text-[1.3125rem] font-semibold', isLit ? 'text-[#071F42]' : 'text-white')}>
                          {item.label}
                        </span>
                        <MenuIcon name="chevron" strokeWidth={2} className={cn('ml-auto size-5', isLit ? 'text-[#071F42]' : 'text-white/55')} />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Space for the photograph to show through. */}
          <div className="min-h-40 flex-1 [@media(max-height:700px)]:min-h-20" />

          {/* Slogan, contact, quote. */}
          <div className="relative z-10 flex flex-col gap-4 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <p className="font-expanded text-[1.625rem] font-extrabold uppercase leading-[1.05] tracking-tight text-white">
              {menuContent.sloganLines.map((line, index) => (
                <span key={line} className="block overflow-hidden pb-[0.06em]">
                  <span className={cn('block', index === 1 && 'text-[#F4BD42]')} data-anim="line" style={cueStyle(lineCue(index))}>
                    {line}
                  </span>
                </span>
              ))}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-medium text-[#D9DEE7]" data-anim="lift" style={cueStyle(CUES.contact)}>
              <a href={contact.phoneHref} className="inline-flex min-h-11 items-center gap-2 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[#F4BD42]">
                <PhoneIcon className="size-4 text-[#F4BD42]" />
                {contact.phoneDisplay}
              </a>
              <span className="inline-flex min-h-11 items-center gap-2">
                <MapPinIcon className="size-4 text-[#F4BD42]" />
                {contact.location}
              </span>
            </div>
            <div data-anim="cta" style={cueStyle(CUES.cta)}>
              <Link
                href={menuContent.ctaHref}
                onClick={onClose}
                className="pm-cta btn-art-primary group flex h-14 items-center justify-center gap-3 rounded-full px-6 font-heading text-lg font-bold text-[#071F42] outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#071F42]"
              >
                <MenuIcon name="quote" strokeWidth={1.9} className="size-6" />
                {menuContent.ctaLabel}
                <MenuIcon name="arrow" strokeWidth={2} className="pm-cta-arrow size-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
