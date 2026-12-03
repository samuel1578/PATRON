import type { ReactNode, SVGProps } from 'react'

/**
 * Shared props for every PATRON icon.
 *
 * Icons are decorative by default (`aria-hidden`). Pass `title` when an icon
 * carries meaning on its own; it then renders as `role="img"` with an
 * accessible name.
 */
export type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  title?: string
}

type IconBaseProps = IconProps & {
  children: ReactNode
  /** Square viewBox edge length. UI icons use 24; pictograms use 48. */
  grid?: number
}

/**
 * Construction-drawing line style: 1.5px stroke, square caps, mitred joins,
 * no fills. Colour comes from `currentColor`.
 */
export function IconBase({
  title,
  children,
  grid = 24,
  width = 24,
  height = 24,
  ...props
}: IconBaseProps) {
  const labelled = typeof title === 'string' && title.length > 0

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${grid} ${grid}`}
      width={width}
      height={height}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      focusable="false"
      role={labelled ? 'img' : undefined}
      aria-hidden={labelled ? undefined : true}
      {...props}
    >
      {labelled ? <title>{title}</title> : null}
      {children}
    </svg>
  )
}
