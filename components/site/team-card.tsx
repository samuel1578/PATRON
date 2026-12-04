import Image from 'next/image'
import { brand } from '@/lib/content/site'
import type { TeamMember } from '@/lib/content/team'
import { cn } from '@/lib/utils'

type TeamCardProps = {
  member: TeamMember
  /**
   * Desktop layout. `feature`: the CEO card, two columns wide and two rows
   * tall. `wide`: two columns, portrait beside the text, so the 4-column grid
   * closes with no empty cells. Below lg every card is the plain vertical card.
   */
  layout?: 'card' | 'feature' | 'wide'
}

/**
 * Reserved 4:5 portrait frame. The wrapper carries the aspect ratio, so the
 * space is held before anything loads and a real photo drops in with no
 * layout shift. Motion (TeamGrid): the card clip-reveals, the gold frame
 * line draws round (SVG rect, stroke-dashoffset) and the logo mark drifts;
 * all transforms or paint only, so nothing moves the layout.
 */
function Portrait({ member, feature }: { member: TeamMember; feature: boolean }) {
  const sizes = feature ? '(min-width: 1024px) 600px, (min-width: 768px) 50vw, 100vw' : '(min-width: 1024px) 300px, (min-width: 768px) 50vw, 100vw'

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-navy">
      {member.photo ? (
        <div className="absolute inset-0 bg-navy">
          <Image src={member.photo.src} alt={`Portrait of ${member.name}, ${member.title}`} fill sizes={sizes} className="object-cover" />
        </div>
      ) : (
        // Placeholder: decorative only; the name is readable as text below.
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-navy">
          <div data-team-mark="" className="absolute inset-[14%] opacity-[0.08]">
            <Image src={brand.logos.markReverse} alt="" fill sizes={sizes} className="object-contain" />
          </div>
          <span
            className={cn(
              'font-expanded absolute inset-0 flex items-center justify-center font-extrabold tracking-tight text-gold',
              feature ? 'text-7xl md:text-8xl lg:text-9xl' : 'text-6xl md:text-7xl',
            )}
          >
            {member.initials}
          </span>
        </div>
      )}
      {/* Gold frame line. Static (drawn) without JS or with reduced motion. */}
      <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-3 size-[calc(100%-1.5rem)] overflow-visible md:inset-4 md:size-[calc(100%-2rem)]">
        <rect data-team-frame="" x="0.5" y="0.5" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth={1} className="text-gold/60" style={{ width: 'calc(100% - 1px)', height: 'calc(100% - 1px)' }} />
      </svg>
    </div>
  )
}

export function TeamCard({ member, layout = 'card' }: TeamCardProps) {
  const feature = layout === 'feature'

  return (
    <li
      data-team-card=""
      className={cn(
        'flex flex-col gap-5',
        feature && 'lg:col-span-2 lg:row-span-2',
        layout === 'wide' && 'lg:col-span-2 lg:grid lg:grid-cols-2 lg:content-start lg:gap-6',
      )}
    >
      <Portrait member={member} feature={feature} />
      <div className="flex flex-col gap-2 border-t border-navy/15 pt-4">
        <h3 className={cn('font-heading font-bold leading-snug text-navy', feature ? 'text-2xl md:text-3xl' : 'text-xl')}>{member.name}</h3>
        <p className="text-sm font-semibold uppercase tracking-[0.08em] text-navy/75">{member.title}</p>
        <p className={cn('leading-relaxed text-muted-foreground', feature ? 'text-base md:text-lg' : 'text-sm')}>{member.responsibilities}</p>
      </div>
    </li>
  )
}
