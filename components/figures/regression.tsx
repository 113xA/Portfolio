import { regression } from "@/lib/figures/math.mjs"

const W = 640
const H = 300
const px = (x: number) => 20 + x * (W - 40)
const py = (y: number) => H - 24 - y * (H - 44)

/** Fig. 2. Least squares on synthetic points. Residuals appear on hover, with no JavaScript. */
export function Regression({ alt }: { alt: string }) {
  const { points, slope, intercept, r2 } = regression()
  const fit = (x: number) => intercept + slope * x
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt} className="plot regression">
      <path d={`M0.5 8V${H - 24}H${W - 0.5}`} className="axis" />
      <line x1={px(0)} y1={py(fit(0))} x2={px(1)} y2={py(fit(1))} className="fit" pathLength={1} />
      {points.map((point, index) => (
        <g key={index} className="datum">
          <line x1={px(point.x)} y1={py(point.y)} x2={px(point.x)} y2={py(fit(point.x))} className="residual" />
          <circle cx={px(point.x)} cy={py(point.y)} r={14} className="datum-target" />
          <circle cx={px(point.x)} cy={py(point.y)} r={2.6} className="datum-dot" />
        </g>
      ))}
      <text x={W - 4} y={22} textAnchor="end" className="plot-label">
        R² = {r2.toFixed(2)}
      </text>
    </svg>
  )
}
