export type Segment = { label: string; start: number; end: number; open: boolean }

const W = 960
const ROW = 30
const LEFT = 22
const RIGHT = 22

/** Fig. 5. Each row is an entry in the parcours. Hover links a bar and its entry, in CSS alone. */
export function Timeline({
  alt,
  segments,
  currentYear,
}: {
  alt: string
  segments: Segment[]
  currentYear: number
}) {
  if (segments.length === 0) return null
  const first = Math.min(...segments.map((segment) => segment.start))
  const last = currentYear + 1
  const x = (year: number) => LEFT + ((year - first) / (last - first)) * (W - LEFT - RIGHT)
  const height = segments.length * ROW + 34
  const years = Array.from({ length: last - first + 1 }, (_, index) => first + index)
  const links = segments
    .map(
      (_, index) =>
        `.parcours-page:has([data-entry="${index}"]:hover) .seg-${index} .bar{stroke-width:3}.parcours-page:has(.seg-${index}:hover) [data-entry="${index}"] h3{color:var(--ink)}`
    )
    .join("")

  return (
    <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={alt} className="plot timeline-plot">
      <style dangerouslySetInnerHTML={{ __html: links }} />
      {years.map((year) => (
        <g key={year}>
          <line x1={x(year)} y1={0} x2={x(year)} y2={height - 24} className="gridline" />
          {(last - first < 12 || (year - first) % 2 === 0) && (
            <text x={x(year)} y={height - 6} textAnchor="middle" className="plot-label">
              {year}
            </text>
          )}
        </g>
      ))}
      {segments.map((segment, index) => {
        const y = index * ROW + 22
        const endX = x(segment.end)
        return (
          <g key={index} className={`seg seg-${index}`}>
            <rect x={x(segment.start)} y={y - 18} width={Math.max(endX - x(segment.start), 8)} height={ROW} className="datum-target" />
            <line
              x1={x(segment.start)}
              y1={y}
              x2={endX}
              y2={y}
              pathLength={segment.open ? undefined : 1}
              className={segment.open ? "bar bar-open" : "bar"}
            />
            <circle cx={x(segment.start)} cy={y} r={3.5} className="datum-dot" />
            <text x={x(segment.start) + 8} y={y - 6} className="plot-label plot-label-strong">
              {segment.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
