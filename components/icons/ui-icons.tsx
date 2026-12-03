import { IconBase, type IconProps } from '@/components/icons/icon-base'

/*
 * PATRON UI icon set. 24px grid, 1.5px stroke, square caps, mitred joins.
 * Drawn like construction details: straight runs, hard corners, few curves.
 */

export function MenuIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 6.75h16M4 12h16M4 17.25h16" />
    </IconBase>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </IconBase>
  )
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M14.5 6 8.5 12l6 6" />
    </IconBase>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9.5 6l6 6-6 6" />
    </IconBase>
  )
}

export function ChevronUpIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 14.5l6-6 6 6" />
    </IconBase>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 9.5l6 6 6-6" />
    </IconBase>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </IconBase>
  )
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 19.5V5M6 11l6-6 6 6" />
    </IconBase>
  )
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 4.5V19M6 13l6 6 6-6" />
    </IconBase>
  )
}

export function PhoneIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 4h3.5l1.75 4.25-2.1 1.6a10 10 0 0 0 5 5l1.6-2.1L20 14.5V18a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z" />
    </IconBase>
  )
}

/** Speech bubble with a handset: the WhatsApp idea, drawn in the PATRON line style. */
export function WhatsAppIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 20l1.07-4.5A8 8 0 1 1 8.62 18.75Z" />
      <path d="M9.5 8.5H11l.75 1.75-.9.7a4.5 4.5 0 0 0 2.2 2.2l.7-.9 1.75.75v1.5a.75.75 0 0 1-.75.75A6 6 0 0 1 8.75 9.25a.75.75 0 0 1 .75-.75Z" />
    </IconBase>
  )
}

export function MapPinIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11Z" />
      <path d="M12 8v4M10 10h4" />
    </IconBase>
  )
}

export function ClockIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </IconBase>
  )
}

export function ExternalIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M14 4h6v6M20 4l-8.5 8.5M18 14v6H4V6h6" />
    </IconBase>
  )
}

export function LogoutIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M10 4H4v16h6M15 8l4 4-4 4M19 12H9" />
    </IconBase>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5 7 20h10l1-13.5M10 10.5v6M14 10.5v6" />
    </IconBase>
  )
}

export function StarIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3.6l2.23 5.93 6.33.29-4.95 3.95 1.68 6.11L12 16.4l-5.29 3.48 1.68-6.11-4.95-3.95 6.33-.29Z" />
    </IconBase>
  )
}

export function TagIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M3.5 3.5h8l9 9-8 8-9-9Z" />
      <path d="M7.5 7.5h1v1h-1Z" />
    </IconBase>
  )
}

export function FolderIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M3.5 5.5h6l2 2.5h9v11h-17Z" />
    </IconBase>
  )
}

/* Status icons (toasts). */

export function SuccessIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.25 12.25l2.5 2.5 5-5" />
    </IconBase>
  )
}

export function InfoIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.75v.5" />
    </IconBase>
  )
}

export function WarningIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3.75 21 19.5H3Z" />
      <path d="M12 9.75v4.5M12 16.75v.5" />
    </IconBase>
  )
}

export function ErrorIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M8.5 3.5h7l5 5v7l-5 5h-7l-5-5v-7Z" />
      <path d="M9.5 9.5l5 5M14.5 9.5l-5 5" />
    </IconBase>
  )
}

export function SpinnerIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3.5A8.5 8.5 0 1 0 20.5 12" />
    </IconBase>
  )
}

/* Value icons (home About section). */

/** Quality: a plumb line hanging true. */
export function PlumbLineIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5 3.5h14M12 3.5v10" />
      <path d="M12 13.5l3 3.25-3 3.75-3-3.75Z" />
    </IconBase>
  )
}

/** Safety: a site helmet. */
export function HelmetIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M3.5 17.5h17" />
      <path d="M5.5 17.5V15a6.5 6.5 0 0 1 13 0v2.5" />
      <path d="M10 9v4M14 9v4" />
    </IconBase>
  )
}

/** Reliability: handover key. */
export function KeyIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="7.5" cy="8.5" r="3.5" />
      <path d="M10 11l9.5 9.5M15.5 16.5l2-2M17.5 18.5l2-2" />
    </IconBase>
  )
}
