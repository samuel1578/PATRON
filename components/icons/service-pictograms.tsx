import { IconBase, type IconProps } from '@/components/icons/icon-base'
import { isoPaths, type IsoPath, type IsoStroke } from '@/components/icons/iso'

/*
 * Six bespoke isometric pictograms, one per service. Each is a line drawing
 * on a 48-unit grid. The stroke stays 1.5px at any rendered size
 * (non-scaling-stroke), matching the UI icon set. Dashed lines mean new or
 * proposed work, as on a construction drawing.
 *
 * Paths are separate elements so they can later be drawn in one by one
 * (stroke-dashoffset), per the motion plan.
 */

/* ----- Geometry (site units; x right-back, y left-back, z up) ----- */

/** Two-storey house: walls 12 × 10 × 7, 45° gable roof along x. */
const houseShell: IsoStroke[] = [
  { points: [[12, 0, 7], [12, 0, 0], [12, 10, 0], [0, 10, 0], [0, 10, 7]] },
  { points: [[12, 10, 0], [12, 10, 7]] },
  { points: [[0, 10, 7], [12, 10, 7]] },
  { points: [[12, 0, 7], [12, 5, 12], [12, 10, 7]] },
  { points: [[0, 10, 7], [0, 5, 12], [12, 5, 12]] },
  { points: [[3, 10, 0], [3, 10, 4.5], [5.5, 10, 4.5], [5.5, 10, 0]] },
  { points: [[8, 10, 3], [10, 10, 3], [10, 10, 5], [8, 10, 5]], closed: true },
]

const house: IsoStroke[] = [
  ...houseShell,
  { points: [[12, 3.5, 3], [12, 6.5, 3], [12, 6.5, 5], [12, 3.5, 5]], closed: true },
]

/** Slim hotel tower 8 × 8 × 22 with floor lines and a crown band. */
const towerFloors = [4, 8, 12, 16, 19].map(
  (z): IsoStroke => ({ points: [[8, 0, z], [8, 8, z], [0, 8, z]] }),
)

const hotelTower: IsoStroke[] = [
  { points: [[0, 0, 22], [8, 0, 22], [8, 0, 0], [8, 8, 0], [0, 8, 0], [0, 8, 22]], closed: true },
  { points: [[8, 0, 22], [8, 8, 22], [0, 8, 22]] },
  { points: [[8, 8, 22], [8, 8, 0]] },
  ...towerFloors,
  { points: [[3, 8, 0], [3, 8, 2.5], [5, 8, 2.5], [5, 8, 0]] },
]

/** Long single-storey school block 22 × 8 × 6 with a gable roof and a flagpole. */
const schoolWindows = [2, 6, 14, 18].map(
  (x): IsoStroke => ({
    points: [[x, 8, 2.5], [x + 2, 8, 2.5], [x + 2, 8, 4.5], [x, 8, 4.5]],
    closed: true,
  }),
)

const schoolBlock: IsoStroke[] = [
  { points: [[22, 0, 6], [22, 0, 0], [22, 8, 0], [0, 8, 0], [0, 8, 6]] },
  { points: [[22, 8, 0], [22, 8, 6]] },
  { points: [[0, 8, 6], [22, 8, 6]] },
  { points: [[22, 0, 6], [22, 4, 10], [22, 8, 6]] },
  { points: [[0, 8, 6], [0, 4, 10], [22, 4, 10]] },
  ...schoolWindows,
  { points: [[10, 8, 0], [10, 8, 4], [12, 8, 4], [12, 8, 0]] },
  { points: [[25, 11, 0], [25, 11, 14]] },
  { points: [[25, 11, 14], [25, 14.5, 13.25], [25, 11, 12.5]] },
]

/** Wide portal-frame shed 18 × 12 × 7, low-pitch roof, roller door, high window band. */
const factoryShed: IsoStroke[] = [
  { points: [[18, 0, 7], [18, 0, 0], [18, 12, 0], [0, 12, 0], [0, 12, 7]] },
  { points: [[18, 12, 0], [18, 12, 7]] },
  { points: [[0, 12, 7], [18, 12, 7]] },
  { points: [[0, 0, 7], [18, 0, 7]] },
  { points: [[18, 0, 7], [18, 6, 9], [18, 12, 7]] },
  { points: [[0, 0, 7], [0, 6, 9], [0, 12, 7]] },
  { points: [[0, 6, 9], [18, 6, 9]] },
  { points: [[18, 3.5, 0], [18, 3.5, 5], [18, 8.5, 5], [18, 8.5, 0]] },
  { points: [[18, 3.5, 2], [18, 8.5, 2]] },
  { points: [[18, 3.5, 3.5], [18, 8.5, 3.5]] },
  { points: [[2, 12, 4.5], [16, 12, 4.5], [16, 12, 5.5], [2, 12, 5.5]], closed: true },
]

/** Upright clipboard 12 × 1 × 16 with a schedule grid; edges behind the clip are cut. */
const clipboardRows = [1.5, 4.5, 7.5, 10.5, 13.5].map(
  (z): IsoStroke => ({ points: [[1.5, 1, z], [10.5, 1, z]] }),
)

const clipboardGrid: IsoStroke[] = [
  { points: [[2.5, 0, 16], [0, 0, 16], [0, 1, 16], [0, 1, 0], [12, 1, 0], [12, 0, 0], [12, 0, 16], [8, 0, 16]] },
  { points: [[0, 1, 16], [3.5, 1, 16]] },
  { points: [[9, 1, 16], [12, 1, 16], [12, 0, 16]] },
  { points: [[12, 1, 16], [12, 1, 0]] },
  { points: [[4, 0, 18], [8, 0, 18], [8, 0, 15], [8, 1.5, 15], [4, 1.5, 15], [4, 1.5, 18]], closed: true },
  { points: [[8, 0, 18], [8, 1.5, 18], [4, 1.5, 18]] },
  { points: [[8, 1.5, 18], [8, 1.5, 15]] },
  ...clipboardRows,
  { points: [[1.5, 1, 1.5], [1.5, 1, 13.5]] },
  { points: [[4.5, 1, 1.5], [4.5, 1, 13.5]] },
  { points: [[10.5, 1, 1.5], [10.5, 1, 13.5]] },
]

/** The house with a dashed single-storey extension against its gable end. */
const extension: IsoStroke[] = [
  ...houseShell,
  {
    points: [[12, 4, 4.5], [18, 4, 4.5], [18, 4, 0], [18, 10, 0], [12, 10, 0], [12, 10, 4.5]],
    closed: true,
    dashed: true,
  },
  { points: [[18, 4, 4.5], [18, 10, 4.5], [12, 10, 4.5]], dashed: true },
  { points: [[18, 10, 4.5], [18, 10, 0]], dashed: true },
]

/* ----- Rendering ----- */

export type PictogramName =
  | 'house'
  | 'hotel-tower'
  | 'school-block'
  | 'factory-shed'
  | 'clipboard-grid'
  | 'extension'

const pictogramPaths: Record<PictogramName, IsoPath[]> = {
  house: isoPaths(house),
  'hotel-tower': isoPaths(hotelTower),
  'school-block': isoPaths(schoolBlock),
  'factory-shed': isoPaths(factoryShed),
  'clipboard-grid': isoPaths(clipboardGrid),
  extension: isoPaths(extension),
}

type ServicePictogramProps = IconProps & {
  name: PictogramName
  /**
   * Mark solid strokes as `.draw-path` (pathLength 1) so a `draw` Reveal or a
   * hover/focus rule can draw them in. Dashed (proposed) lines stay dashed.
   */
  draw?: boolean
}

export function ServicePictogram({ name, draw = false, ...props }: ServicePictogramProps) {
  return (
    <IconBase grid={48} {...props}>
      {pictogramPaths[name].map(({ d, dashed }) => {
        const drawn = draw && !dashed
        return (
          <path
            key={d}
            d={d}
            // Chromium dashes non-scaling strokes in screen space, which breaks
            // pathLength-normalised dashes (lines render as fragments). Drawn
            // paths therefore scale with the icon, at a thinner grid width.
            vectorEffect={drawn ? undefined : 'non-scaling-stroke'}
            strokeWidth={drawn ? 1 : undefined}
            strokeDasharray={dashed ? '2 2' : undefined}
            pathLength={drawn ? 1 : undefined}
            className={drawn ? 'draw-path' : undefined}
          />
        )
      })}
    </IconBase>
  )
}
