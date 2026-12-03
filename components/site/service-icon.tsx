import { ServicePictogram, type PictogramName } from '@/components/icons/service-pictograms'
import type { ServiceIconName } from '@/lib/content/types'

/** Content keys (lib/content/services.ts) → bespoke isometric pictograms. */
const pictograms: Record<ServiceIconName, PictogramName> = {
  Home: 'house',
  Building2: 'hotel-tower',
  School: 'school-block',
  Factory: 'factory-shed',
  ClipboardCheck: 'clipboard-grid',
  Hammer: 'extension',
}

type ServiceIconProps = {
  name: ServiceIconName
  className?: string
  /** Strokes can be drawn in (see ServicePictogram). */
  draw?: boolean
}

export function ServiceIcon({ name, className, draw }: ServiceIconProps) {
  return <ServicePictogram name={pictograms[name]} className={className} draw={draw} />
}
