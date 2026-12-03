import { GHANA_OUTLINE } from '@/lib/geo/ghana-outline'
import { PLACES, type LonLat } from '@/lib/geo/ghana'
import { contactPageContent } from '@/lib/content/site'

/*
 * Plan §4.5 #4: a static, styled SVG map of Accra–Dodowa (no third-party
 * embed). Blueprint styling: navy sea, a gridded land mass cut by the
 * Natural Earth coastline, a schematic road to Dodowa, a gold pin on Accra
 * and a hollow marker for the new Dodowa office.
 */

const VIEW = { west: -0.62, east: 0.38, south: 5.3, north: 5.98 } as const
const WIDTH = 160
const SCALE = WIDTH / (VIEW.east - VIEW.west)
const HEIGHT = Math.round((VIEW.north - VIEW.south) * SCALE)

function xy([lon, lat]: LonLat): readonly [number, number] {
  return [Math.round((lon - VIEW.west) * SCALE * 10) / 10, Math.round((VIEW.north - lat) * SCALE * 10) / 10]
}

// Coast between the Volta estuary and west of Accra (outline indices run east → west here).
const COAST = GHANA_OUTLINE.slice(85, 93).map(xy)
const LAND = `M${COAST.map(([x, y]) => `${x} ${y}`).join('L')}L-20 -20L${WIDTH + 20} -20Z`

const ACCRA = xy(PLACES.accra)
const DODOWA = xy(PLACES.dodowa)
// Schematic road (not to survey): Accra north-east to Dodowa.
const ROAD = `M${ACCRA[0]} ${ACCRA[1]}C${ACCRA[0] + 14} ${ACCRA[1] - 6} ${DODOWA[0] - 10} ${DODOWA[1] + 14} ${DODOWA[0]} ${DODOWA[1]}`

export function ContactMap() {
  return (
    <figure className="relative overflow-hidden bg-navy">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={contactPageContent.mapLabel}
        className="block h-auto w-full"
        fill="none"
      >
        <defs>
          <pattern id="contact-map-grid" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M8 0H0V8" stroke="var(--gold)" strokeOpacity={0.12} strokeWidth={0.4} />
          </pattern>
        </defs>
        <path d={LAND} fill="#1f3a66" />
        <path d={LAND} fill="url(#contact-map-grid)" />
        <path d={`M${COAST.map(([x, y]) => `${x} ${y}`).join('L')}`} stroke="white" strokeOpacity={0.6} strokeWidth={0.6} />
        <path d={ROAD} stroke="white" strokeOpacity={0.5} strokeWidth={0.8} strokeDasharray="2 1.5" />
        {/* Dodowa: new office (hollow marker). */}
        <rect x={DODOWA[0] - 2} y={DODOWA[1] - 2} width={4} height={4} stroke="var(--gold)" strokeWidth={0.8} />
        <text x={DODOWA[0] + 4.5} y={DODOWA[1] + 1.8} fill="white" fontSize={5} fontWeight={700}>
          Dodowa
        </text>
        {/* Accra: gold pin. */}
        <path
          d={`M${ACCRA[0]} ${ACCRA[1]}l-3.2 -5.2a3.8 3.8 0 1 1 6.4 0Z`}
          fill="var(--gold)"
          stroke="white"
          strokeWidth={0.5}
        />
        <circle cx={ACCRA[0]} cy={ACCRA[1] - 7.4} r={1.2} fill="var(--navy)" />
        <text x={ACCRA[0] - 5} y={ACCRA[1] + 1.8} textAnchor="end" fill="white" fontSize={5} fontWeight={700}>
          Accra
        </text>
      </svg>
    </figure>
  )
}
