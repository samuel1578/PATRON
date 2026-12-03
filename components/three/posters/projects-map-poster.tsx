import { GHANA_OUTLINE } from '@/lib/geo/ghana-outline'
import { GHANA_BOUNDS, MAP_FRAME, projectLonLat, type LonLat } from '@/lib/geo/ghana'

/*
 * Poster for the projects map: Ghana drawn flat, north up, on a blueprint
 * graticule, in the same frame the DOM pins use (lib/geo/ghana MAP_FRAME).
 * Server-rendered; first paint, reduced-motion view and low-end fallback.
 */

function toView(lonLat: LonLat): string {
  const [x, y] = projectLonLat(lonLat)
  return `${Math.round((x + MAP_FRAME.width / 2) * 1000) / 1000} ${Math.round((MAP_FRAME.height / 2 - y) * 1000) / 1000}`
}

const LAND = `M${GHANA_OUTLINE.map(toView).join('L')}Z`

const GRATICULE: string[] = [
  ...Array.from({ length: Math.ceil(GHANA_BOUNDS.east) - Math.floor(GHANA_BOUNDS.west) + 1 }, (_, index) => {
    const lon = Math.floor(GHANA_BOUNDS.west) + index
    return `M${toView([lon, GHANA_BOUNDS.south - 1])}L${toView([lon, GHANA_BOUNDS.north + 1])}`
  }),
  ...Array.from({ length: Math.ceil(GHANA_BOUNDS.north) - Math.floor(GHANA_BOUNDS.south) + 1 }, (_, index) => {
    const lat = Math.floor(GHANA_BOUNDS.south) + index
    return `M${toView([GHANA_BOUNDS.west - 1, lat])}L${toView([GHANA_BOUNDS.east + 1, lat])}`
  }),
]

export function ProjectsMapPoster() {
  return (
    <svg
      viewBox={`0 0 ${MAP_FRAME.width} ${MAP_FRAME.height}`}
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {GRATICULE.map((d) => (
        <path key={d} d={d} stroke="currentColor" strokeOpacity={0.14} strokeWidth={1} vectorEffect="non-scaling-stroke" className="text-navy" />
      ))}
      <path d={LAND} className="fill-navy" stroke="white" strokeOpacity={0.55} strokeWidth={1} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
