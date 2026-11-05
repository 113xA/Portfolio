const NODES = [
  { x: 60, y: 130 },
  { x: 210, y: 130 },
  { x: 370, y: 130 },
  { x: 560, y: 40 },
  { x: 560, y: 130 },
  { x: 560, y: 220 },
]
const EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [2, 4],
  [2, 5],
]

/**
 * Fig. 4. A schematic of a small organization's network. Hovering a node lights its links
 * using CSS alone. Labels come from the CMS, in the order of NODES.
 */
export function Network({ alt, labels }: { alt: string; labels: string[] }) {
  const highlight = NODES.map(
    (_, node) =>
      `.network:has(.n${node}:hover) .e${node}{stroke:var(--ink);stroke-width:1.5}.network:has(.n${node}:hover) .n${node} text{fill:var(--foreground)}`
  ).join("")
  return (
    <svg viewBox="0 0 640 270" role="img" aria-label={alt} className="plot network">
      <style dangerouslySetInnerHTML={{ __html: highlight }} />
      {EDGES.map(([a, b]) => {
        const middle = (NODES[a].x + NODES[b].x) / 2
        return (
          <path
            key={`${a}-${b}`}
            d={`M${NODES[a].x} ${NODES[a].y}H${middle}V${NODES[b].y}H${NODES[b].x}`}
            pathLength={1}
            className={`link e${a} e${b}`}
          />
        )
      })}
      {NODES.map((node, index) => (
        <g key={index} className={`node n${index}`}>
          <circle cx={node.x} cy={node.y} r={16} className="datum-target" />
          <circle cx={node.x} cy={node.y} r={4} className="datum-dot" />
          <text x={node.x} y={node.y - 14} textAnchor="middle" className="plot-label">
            {labels[index] ?? ""}
          </text>
        </g>
      ))}
    </svg>
  )
}
