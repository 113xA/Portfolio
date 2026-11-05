/**
 * A numbered figure, as in a paper. A figure keeps its number everywhere on the site,
 * so "Fig. 1" always means the orbital.
 */
export const FIGURE_NUMBERS = {
  zero: 0,
  orbital: 1,
  regression: 2,
  packet: 3,
  network: 4,
  timeline: 5,
  kick: 6,
} as const

export type FigureName = keyof typeof FIGURE_NUMBERS

export function Figure({
  name,
  caption,
  className,
  children,
}: {
  name: FigureName
  caption: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <figure className={className}>
      {children}
      {caption && (
        <figcaption className="caption">
          <span className="caption-number">Fig. {FIGURE_NUMBERS[name]}.</span> {caption}
        </figcaption>
      )}
    </figure>
  )
}
