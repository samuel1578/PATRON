import Image from 'next/image'
import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'

const HARD_HAT_SRC = '/icons/hard-hat.png'

/** The sheen is masked by the photo's own alpha, so the light only crosses the helmet. */
const SHEEN_MASK: CSSProperties = {
  WebkitMaskImage: `url(${HARD_HAT_SRC})`,
  maskImage: `url(${HARD_HAT_SRC})`,
  WebkitMaskSize: 'contain',
  maskSize: 'contain',
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
  WebkitMaskPosition: 'center',
  maskPosition: 'center',
}

/**
 * Safety helmet for the menu: the transparent photo in public/icons, with a
 * soft contact shadow beneath and a band of warm light (`.pm-sheen`) that the
 * CSS sweeps across it once when the menu opens. Decorative.
 */
export function HardHat({ className }: { className?: string }) {
  return (
    <div className={cn('relative aspect-square', className)} aria-hidden="true">
      <span className="absolute inset-x-[10%] bottom-[6%] h-[12%] rounded-[50%] bg-black/50 blur-md" />
      <Image src={HARD_HAT_SRC} alt="" fill sizes="140px" className="object-contain drop-shadow-[0_6px_10px_rgb(0_0_0/0.35)]" />
      <span className="absolute inset-0 overflow-hidden" style={SHEEN_MASK}>
        <span className="pm-sheen absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFF6D6]/70 to-transparent" />
      </span>
    </div>
  )
}
