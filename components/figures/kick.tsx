"use client"

import { useEffect, useMemo, useRef } from "react"
import { KICK_SECONDS, kickFrequency, kickWave, linePath } from "@/lib/figures/math.mjs"

const W = 1200
const H = 220

/** Fig. 6. A synthesized kick. The playhead reads the frequency at that instant. */
export function Kick({ alt, compact = false }: { alt: string; compact?: boolean }) {
  const d = useMemo(
    () =>
      linePath(kickWave(compact ? 420 : 900), (value: number, index: number) => [
        (index / ((compact ? 420 : 900) - 1)) * W,
        H / 2 - value * (H / 2 - 4),
      ]),
    [compact]
  )
  const root = useRef<SVGSVGElement>(null)
  const head = useRef<SVGLineElement>(null)
  const label = useRef<SVGTextElement>(null)

  useEffect(() => {
    const svg = root.current
    if (!svg || compact) return
    const onMove = (event: PointerEvent) => {
      const rect = svg.getBoundingClientRect()
      const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
      const x = ratio * W
      head.current?.setAttribute("x1", String(x))
      head.current?.setAttribute("x2", String(x))
      head.current?.setAttribute("opacity", "1")
      if (label.current) {
        const seconds = ratio * KICK_SECONDS
        label.current.textContent = `${Math.round(seconds * 1000)} ms · ${Math.round(kickFrequency(seconds))} Hz`
        label.current.setAttribute("x", String(Math.min(x + 10, W - 150)))
        label.current.setAttribute("opacity", "1")
      }
    }
    const onLeave = () => {
      head.current?.setAttribute("opacity", "0")
      label.current?.setAttribute("opacity", "0")
    }
    svg.addEventListener("pointermove", onMove)
    svg.addEventListener("pointerleave", onLeave)
    return () => {
      svg.removeEventListener("pointermove", onMove)
      svg.removeEventListener("pointerleave", onLeave)
    }
  }, [compact])

  return (
    <svg
      ref={root}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={alt}
      className={compact ? "plot kick kick-compact" : "plot kick plot-interactive"}
    >
      <path d={d} pathLength={1} className="trace" />
      {!compact && (
        <>
          <line ref={head} x1={0} x2={0} y1={0} y2={H} opacity={0} vectorEffect="non-scaling-stroke" className="playhead" />
          <text ref={label} x={0} y={18} opacity={0} className="plot-label kick-label" />
        </>
      )}
    </svg>
  )
}
